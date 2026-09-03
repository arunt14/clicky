import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("renders the light companion panel with readable semantic colors", async ({
  page,
}) => {
  const companionPanel = page.getByRole("region", {
    name: "Clicky",
  });

  await expect(page.getByText("Web preview")).toBeVisible();
  await expect(companionPanel).toBeVisible();
  await expect(companionPanel).toHaveCSS("background-color", "rgb(248, 250, 252)");
  await expect(page.getByRole("heading", { name: "Clicky" })).toHaveCSS(
    "color",
    "rgb(15, 23, 42)",
  );
});

test("previews idle, listening, thinking, and response states", async ({
  page,
}) => {
  const pushToTalkButton = page.locator("#push-to-talk");

  await page.getByRole("button", { name: "Listening" }).click();
  await expect(page.getByText("Listening for your question…")).toBeVisible();
  await expect(pushToTalkButton).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Thinking" }).click();
  await expect(
    page.getByText("Looking at the current screen and preparing a helpful answer…"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Response" }).click();
  await expect(
    page.getByText(/highlighted control changes the panel appearance/i),
  ).toBeVisible();
});

test("submits a deterministic local response and restores input focus", async ({
  page,
}) => {
  const messageInput = page.getByLabel("Ask Clicky");

  await messageInput.fill("Why is this control highlighted?");
  await page.getByRole("button", { name: "Send" }).click();

  await expect(
    page.getByText(/You asked: “Why is this control highlighted\?”/),
  ).toBeVisible();
  await expect(messageInput).toHaveValue("");
  await expect(messageInput).toBeFocused();
});

test("supports keyboard submission", async ({ page }) => {
  const messageInput = page.getByLabel("Ask Clicky");

  await messageInput.fill("Explain this screen");
  await messageInput.press("Enter");

  await expect(page.getByText(/You asked: “Explain this screen”/)).toBeVisible();
});

test("toggles the push-to-talk interaction", async ({ page }) => {
  const pushToTalkButton = page.locator("#push-to-talk");
  const status = page.locator("#status-text");

  await pushToTalkButton.click();
  await expect(status).toHaveText("Listening");
  await expect(pushToTalkButton).toHaveAttribute("aria-pressed", "true");

  await pushToTalkButton.click();
  await expect(
    page.getByText(/highlighted control changes the panel appearance/i),
  ).toBeVisible();
  await expect(pushToTalkButton).toHaveAttribute("aria-pressed", "false");
});

test("keeps preview interactions on the local server", async ({ page }) => {
  const localServerOrigin = new URL(page.url()).origin;
  const nonLocalRequestUrls: string[] = [];

  page.on("request", (request) => {
    const requestUrl = new URL(request.url());
    if (requestUrl.origin !== localServerOrigin) {
      nonLocalRequestUrls.push(request.url());
    }
  });

  await page.reload();
  await page.getByRole("button", { name: "Listening" }).click();
  await page.getByRole("button", { name: "Response" }).click();
  await page.getByLabel("Ask Clicky").fill("Explain this screen");
  await page.getByRole("button", { name: "Send" }).click();

  await expect(
    page.getByText(/does not contact an external service/i),
  ).toBeVisible();
  expect(nonLocalRequestUrls).toEqual([]);
});

test("fits the narrow companion viewport without clipping", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const companionPanel = page.getByRole("region", { name: "Clicky" });
  await expect(companionPanel).toBeInViewport();
  await expect(page.getByRole("button", { name: "Send" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Response" })).toBeInViewport();
});
