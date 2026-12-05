// Floating "Classes" button on every site. The panel is popup.html in an iframe, so the
// same code runs in both places, with the extension's permissions rather than the website's.
// A shadow root keeps the website's CSS from restyling the button, and ours from leaking out.
if (window.top === window) {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      button { position:fixed; right:20px; bottom:20px; z-index:2147483647; background:#f98012; color:#fff;
        border:0; border-radius:999px; padding:10px 18px; font:600 14px system-ui,sans-serif;
        box-shadow:0 4px 14px #0003; cursor:pointer; }
      button:hover { filter:brightness(1.08); }
      button:focus-visible { outline:2px solid #1d2d44; outline-offset:2px; }
      iframe { position:fixed; right:20px; bottom:72px; z-index:2147483647; width:560px; height:600px;
        max-width:calc(100vw - 40px); max-height:calc(100vh - 92px); border:0; border-radius:10px;
        box-shadow:0 10px 40px #0004; background:#fff; }
      iframe[hidden] { display:none; }
    </style>
    <button title="My classes" aria-expanded="false">Classes</button>`;
  const btn = root.querySelector("button");
  let frame = null; // created on first click, so pages don't load Moodle until you ask

  const setOpen = (open) => {
    if (open && !frame) {
      frame = document.createElement("iframe");
      frame.src = chrome.runtime.getURL("popup.html");
      frame.title = "My classes";
      root.append(frame);
    }
    if (frame) frame.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => setOpen(!frame || frame.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.documentElement.append(host);
}
