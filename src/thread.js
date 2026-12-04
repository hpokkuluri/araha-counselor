import { h, toast } from "./dom.js";
import { icon } from "./icons.js";
import { renderRich } from "./rich.js";
import { uid, pushActivity } from "./data.js";
import { session, update, usesCloud } from "./session.js";
import { navigate } from "./nav.js";
import { complete, currentModelId, fitModelChoice, loadModel, modelCached, resetConversation, stopGeneration } from "./ai.js";
import { captureControls } from "./capture.js";
import { crisisCard, isDistress } from "./safety.js";

export function mountThread(parent, spec) {
  const log = h("div", { class: "chat", "data-testid": "chat-log" });
  const box = h("textarea", {
    class: "txt",
    rows: 2,
    placeholder: spec.placeholder || "Ask a question",
    "data-testid": "chat-input",
  });
  const send = h("button", { type: "button", class: "round", ariaLabel: "Send" }, icon("chevron"));
  let running = false;
  let clearing = false;
  let generation = 0;

  const paint = () => {
    log.replaceChildren();
    const messages = spec.messages();
    if (!messages.length) {
      log.append(h("div", { class: "msg sys" }, spec.intro));
      if (spec.starters?.length) {
        log.append(h("div", { class: "starters" }, spec.starters.map((text) => (
          h("button", { type: "button", class: "chip", onClick: () => ask(text) }, text)
        ))));
      }
    }
    for (const message of messages) log.append(bubble(message));
    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    if (spec.crisis && lastUser && isDistress(lastUser.content)) log.append(crisisCard());
    log.scrollTop = log.scrollHeight;
  };

  const bubble = (message) => {
    const node = h("div", { class: message.role === "user" ? "msg me" : "msg ai" });
    if (message.role === "assistant") node.append(renderRich(message.content));
    else node.textContent = message.content;
    return node;
  };

  async function ask(text) {
    const content = String(text || "").trim();
    if (!content || running) return;
    box.value = "";
    const userMessage = { id: uid(), role: "user", content, at: new Date().toISOString() };
    update((data) => {
      spec.push(data, userMessage);
      pushActivity(data, spec.activity, spec.activityLabel);
    });
    paint();
    running = true;
    send.disabled = true;
    const mine = ++generation;
    const modelId = fitModelChoice(session.data.settings);
    const cloud = usesCloud();
    const ready = cloud || currentModelId() === modelId;
    const pending = h("div", { class: "msg ai" }, cloud ? "Thinking…" : ready ? "Thinking…" : "Getting the on-device model ready…");
    log.append(pending);
    try {
      if (!cloud && !ready) {
        const cached = await modelCached(modelId);
        pending.textContent = cached ? "Opening the saved model…" : "Downloading the model…";
        if (!cached) {
          pending.className = "msg err";
          pending.textContent = "The on-device model isn't downloaded yet. You can keep writing without it.";
          pending.append(h("div", {}, h("button", {
            type: "button",
            class: "btn gold",
            onClick: () => navigate("/model"),
          }, "Set up on-device AI")));
          return;
        }
        await loadModel(modelId, (report) => {
          if (mine !== generation) return;
          pending.textContent = report.text || `Loading… ${Math.round(report.progress * 100)}%`;
        });
      }
      if (mine !== generation) return;
      pending.textContent = "";
      const reply = await complete({
        system: spec.system(),
        messages: spec.messages(),
        maxTokens: spec.maxTokens || 700,
        threadKey: spec.key || "chat",
        onDelta: (value) => {
          if (mine !== generation) return;
          const near = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
          pending.textContent = value;
          if (near) log.scrollTop = log.scrollHeight;
        },
      });
      if (mine !== generation) return;
      const assistant = { id: uid(), role: "assistant", content: reply || "I couldn't produce a reply. Try again.", at: new Date().toISOString() };
      update((data) => spec.push(data, assistant));
      paint();
    } catch (error) {
      if (mine !== generation) return;
      pending.className = "msg err";
      pending.textContent = error?.message || "The counselor stopped. Your messages are still here.";
    } finally {
      if (!clearing) {
        running = false;
        send.disabled = false;
      }
    }
  }

  send.addEventListener("click", () => ask(box.value));
  box.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      ask(box.value);
    }
  });

  const draft = spec.draft || "";
  if (draft) box.value = draft;

  document.body.classList.add("thread-mode");
  window.addEventListener("hashchange", () => document.body.classList.remove("thread-mode", "kb-open"), { once: true });
  const toBottom = () => { log.scrollTop = log.scrollHeight; };
  box.addEventListener("focus", () => {
    document.body.classList.add("kb-open");
    window.scrollTo(0, 0);
    setTimeout(toBottom, 50);
    setTimeout(toBottom, 350);
  });
  box.addEventListener("blur", () => { setTimeout(() => { if (document.activeElement !== box) document.body.classList.remove("kb-open"); }, 100); });
  window.visualViewport?.addEventListener("resize", () => { if (document.activeElement === box) toBottom(); });
  parent.append(h("div", { class: "thread" }, [
    spec.banner || null,
    log,
    spec.footer || null,
    h("div", { class: "composer" }, [
      h("div", { class: "composer-in" }, [box, send]),
      h("div", { class: "composer-tools" }, [
        captureControls(box),
        h("button", {
          type: "button",
          class: "btn ghost",
          "data-testid": "chat-stop",
          onClick: async () => {
            if (clearing) return;
            generation += 1;
            await stopGeneration();
            toast("Stopped.");
            running = false;
            send.disabled = false;
          },
        }, "Stop"),
        h("button", {
          type: "button",
          class: "btn ghost",
          "data-testid": "chat-clear",
          onClick: async () => {
            if (clearing) return;
            clearing = true;
            generation += 1;
            running = true;
            send.disabled = true;
            try {
              await resetConversation();
              update((data) => spec.clear(data));
              paint();
            } finally {
              clearing = false;
              running = false;
              send.disabled = false;
            }
          },
        }, "Clear chat"),
      ]),
    ]),
  ]));
  paint();
  return { paint };
}
