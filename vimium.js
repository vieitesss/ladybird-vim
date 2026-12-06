// Vimium-style keyboard control for Ladybird's terminal mode.
// ladybird-vim injects this file into every page it loads.
//
//   j / k      scroll down / up          h / l      scroll left / right
//   d / u      half page down / up       gg / G     top / bottom
//   H / L      history back / forward    r          reload
//   f          link hints                gi         focus first text input
//   o          open URL or search        /          find, then n / N
//   Esc        leave a text input, close hints or the prompt
//
// Ctrl and Alt combinations stay with Ladybird (ctrl-l url, ctrl-q quit, ...).
(() => {
  if (window.__ladybirdVimium) return;
  window.__ladybirdVimium = true;

  const STEP = 60;
  const HINT_CHARS = "sadfjklewcmpgh";
  const SEARCH_URL = "https://duckduckgo.com/?q=";
  const CLICKABLE = [
    "a[href]", "button", "input:not([type=hidden])", "select", "textarea", "summary",
    "[onclick]", "[role=button]", "[role=link]", "[role=checkbox]", "[role=tab]",
    "[contenteditable=true]", "[tabindex]:not([tabindex='-1'])",
  ].join(",");

  let pending = "";
  let hints = null;
  let prompt = null;
  let lastFind = "";

  const commands = {
    j: () => scrollBy(0, STEP),
    k: () => scrollBy(0, -STEP),
    h: () => scrollBy(-STEP, 0),
    l: () => scrollBy(STEP, 0),
    d: () => scrollBy(0, innerHeight / 2),
    u: () => scrollBy(0, -innerHeight / 2),
    gg: () => scrollTo(scrollX, 0),
    G: () => scrollTo(scrollX, document.documentElement.scrollHeight),
    H: () => history.back(),
    L: () => history.forward(),
    r: () => location.reload(),
    f: showHints,
    gi: () => [...document.querySelectorAll("input:not([type=hidden]), textarea")].find(isVisible)?.focus(),
    o: () => openPrompt("open: ", openUrl),
    "/": () => openPrompt("/", (text) => { lastFind = text; find(false); }),
    n: () => find(false),
    N: () => find(true),
  };

  const isEditable = (el) =>
    el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  function isVisible(el) {
    const r = el.getClientRects()[0];
    return r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 &&
      r.top < innerHeight && r.left < innerWidth && getComputedStyle(el).visibility !== "hidden";
  }

  function overlay(css) {
    const el = document.createElement("div");
    el.style.cssText = `position:fixed;z-index:2147483647;font:bold 13px monospace;${css}`;
    document.documentElement.append(el);
    return el;
  }

  // Every label has the same length, so no label is a prefix of another.
  function hintLabels(count) {
    let labels = [...HINT_CHARS];
    while (labels.length < count) labels = labels.flatMap((p) => [...HINT_CHARS].map((c) => p + c));
    return labels.slice(0, count);
  }

  function showHints() {
    const targets = [...document.querySelectorAll(CLICKABLE)].filter(isVisible);
    if (!targets.length) return;
    const layer = overlay("inset:0;pointer-events:none");
    const labels = hintLabels(targets.length);
    hints = {
      layer,
      typed: "",
      items: targets.map((el, i) => {
        const r = el.getClientRects()[0];
        const tag = document.createElement("span");
        tag.textContent = labels[i].toUpperCase();
        tag.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;padding:0 2px;` +
          "background:#fabd2f;color:#282828;border:1px solid #282828;border-radius:2px";
        layer.append(tag);
        return { el, label: labels[i], tag };
      }),
    };
  }

  function closeHints() {
    hints.layer.remove();
    hints = null;
  }

  function hintKey(key) {
    if (key === "Escape") return closeHints();
    if (key === "Backspace") hints.typed = hints.typed.slice(0, -1);
    else if (key.length === 1) hints.typed += key.toLowerCase();
    else return;
    const matches = hints.items.filter((h) => h.label.startsWith(hints.typed));
    for (const h of hints.items) h.tag.style.display = matches.includes(h) ? "" : "none";
    if (matches.length === 0) return closeHints();
    if (matches.length === 1 && matches[0].label === hints.typed) {
      closeHints();
      activate(matches[0].el);
    }
  }

  // Ladybird ignores blur(), so leave a text input by focusing the body instead.
  function leaveInput() {
    const body = document.body;
    if (body.hasAttribute("tabindex")) return body.focus();
    body.tabIndex = -1;
    body.focus();
    body.removeAttribute("tabindex");
  }

  function activate(el) {
    el.focus();
    if (!isEditable(el)) el.click();
  }

  function openPrompt(label, onSubmit) {
    const bar = overlay("left:0;right:0;bottom:0;display:flex;padding:4px;background:#282828;color:#ebdbb2");
    const input = document.createElement("input");
    input.style.cssText = "flex:1;font:inherit;background:transparent;color:inherit;border:0;outline:0";
    bar.append(label, input);
    prompt = bar;
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== "Escape") return;
      e.preventDefault();
      bar.remove();
      prompt = null;
      if (e.key === "Enter" && input.value.trim()) onSubmit(input.value.trim());
    });
    input.focus();
  }

  function openUrl(text) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) location.href = text;
    else if (!/\s/.test(text) && text.includes(".")) location.href = `https://${text}`;
    else location.href = SEARCH_URL + encodeURIComponent(text);
  }

  function find(backwards) {
    if (!lastFind) return;
    // Ladybird's find() does not wrap, so start again from the page edge.
    if (!window.find(lastFind, false, backwards)) {
      getSelection().removeAllRanges();
      if (!window.find(lastFind, false, backwards)) return;
    }
    getSelection().anchorNode?.parentElement?.scrollIntoView({ block: "center" });
  }

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || prompt) return;
    const consume = () => { e.preventDefault(); e.stopImmediatePropagation(); };

    if (hints) return consume(), hintKey(e.key);

    if (isEditable(document.activeElement)) {
      if (e.key === "Escape") consume(), leaveInput();
      return;
    }

    const keys = pending + e.key;
    pending = "";
    const command = commands[keys] || commands[e.key];
    if (command) return consume(), command();
    if (Object.keys(commands).some((name) => name.length > 1 && name.startsWith(e.key))) {
      pending = e.key;
      consume();
    }
  }, true);
})();
