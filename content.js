// Floating "Classes" button on every site. The panel is popup.html in an iframe, so the
// same code runs in both places, with the extension's permissions rather than the website's.
// A shadow root keeps the website's CSS from restyling the button, and ours from leaking out.
if (window.top === window) {
  const host = document.createElement("div");
  host.style.display = "none"; // hidden until the saved "Side tab" setting is read, so "Off" never flashes
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      /* Slim tab on the right edge, mid-height: clear of site menus at the top and help buttons in corners. */
      button { position:fixed; right:0; top:50%; transform:translateY(-50%); z-index:2147483647;
        writing-mode:vertical-rl; background:#f98012; color:#fff; border:0; border-radius:8px 0 0 8px;
        padding:14px 7px; font:600 13px system-ui,sans-serif; letter-spacing:.5px;
        box-shadow:-2px 2px 10px #0003; cursor:pointer; }
      button:hover { filter:brightness(1.08); }
      button:focus-visible { outline:2px solid #1d2d44; outline-offset:2px; }
      iframe { position:fixed; right:42px; top:50%; transform:translateY(-50%); z-index:2147483647; width:560px; height:600px;
        max-width:calc(100vw - 60px); max-height:calc(100vh - 40px); border:0; border-radius:10px;
        box-shadow:0 10px 40px #0004; background:#fff; }
      iframe[hidden] { display:none; }
    </style>
    <button aria-expanded="false"></button>`;
  const btn = root.querySelector("button");
  let frame = null; // created on first click, so pages don't load Moodle until you ask
  // Tab label follows the language chosen in the panel (stored as "lang").
  const LABELS = { en: ["Classes", "My classes"], fr: ["Cours", "Mes cours"] };
  const setLang = (lang) => {
    const [label, title] = LABELS[lang] ?? LABELS[navigator.language.startsWith("fr") ? "fr" : "en"];
    btn.textContent = label;
    btn.title = title;
    if (frame) frame.title = title;
  };
  // "Side tab" setting from the panel: everywhere (default) / only on Moodle / off.
  const setMode = (mode = "everywhere") => {
    const show = mode === "everywhere" || (mode === "moodle" && location.hostname === "moodle.iut-tlse3.fr");
    host.style.display = show ? "" : "none";
  };
  chrome.storage.local.get(["lang", "tabMode"], (v) => { setLang(v.lang); setMode(v.tabMode); });
  chrome.storage.onChanged.addListener((c) => {
    if (c.lang) setLang(c.lang.newValue);
    if (c.tabMode) setMode(c.tabMode.newValue);
  });

  const setOpen = (open) => {
    if (open && !frame) {
      frame = document.createElement("iframe");
      frame.src = chrome.runtime.getURL("popup.html");
      frame.title = btn.title;
      root.append(frame);
    }
    if (frame) frame.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => setOpen(!frame || frame.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.documentElement.append(host);
}
