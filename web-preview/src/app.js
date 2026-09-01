const statusText = document.querySelector("#status-text");
const responseText = document.querySelector("#response-text");
const pushToTalkButton = document.querySelector("#push-to-talk");
const talkButtonLabel = document.querySelector("#talk-button-label");
const messageForm = document.querySelector("#message-form");
const messageInput = document.querySelector("#message-input");
const stateButtons = Array.from(document.querySelectorAll("[data-state]"));

const stateContent = {
  idle: {
    status: "Ready",
    response: "Ask about anything on your screen. This preview keeps every response local.",
    talkButtonLabel: "Push to talk",
  },
  listening: {
    status: "Listening",
    response: "Listening for your question…",
    talkButtonLabel: "Release to send",
  },
  thinking: {
    status: "Thinking",
    response: "Looking at the current screen and preparing a helpful answer…",
    talkButtonLabel: "Push to talk",
  },
  response: {
    status: "Ready",
    response: "The highlighted control changes the panel appearance without affecting the rest of the app.",
    talkButtonLabel: "Push to talk",
  },
};

function setPreviewState(nextState) {
  const nextStateContent = stateContent[nextState];
  if (!nextStateContent) {
    return;
  }

  document.body.dataset.state = nextState;
  statusText.textContent = nextStateContent.status;
  responseText.textContent = nextStateContent.response;
  talkButtonLabel.textContent = nextStateContent.talkButtonLabel;
  pushToTalkButton.setAttribute("aria-pressed", String(nextState === "listening"));

  for (const stateButton of stateButtons) {
    stateButton.setAttribute(
      "aria-pressed",
      String(stateButton.dataset.state === nextState),
    );
  }
}

pushToTalkButton.addEventListener("click", () => {
  const nextState =
    document.body.dataset.state === "listening" ? "response" : "listening";
  setPreviewState(nextState);
});

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const submittedMessage = messageInput.value.trim();
  if (!submittedMessage) {
    messageInput.focus();
    return;
  }

  setPreviewState("response");
  responseText.textContent = `You asked: “${submittedMessage}” This deterministic preview does not contact an external service.`;
  messageInput.value = "";
  messageInput.focus();
});

for (const stateButton of stateButtons) {
  stateButton.addEventListener("click", () => {
    setPreviewState(stateButton.dataset.state);
  });
}

setPreviewState("idle");
