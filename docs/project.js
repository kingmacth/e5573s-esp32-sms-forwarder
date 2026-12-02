const languageButton = document.querySelector("#language");
const texts = Array.from(document.querySelectorAll("[data-en]"), node => [node, node.innerHTML]);
const pictures = Array.from(document.querySelectorAll("[data-alt-en]"), node => [node, node.alt]);
const boardFrame = document.querySelector("#board-ibom");
const viewer = document.querySelector("#viewer");
const loading = document.querySelector("#viewer-loading");
const fullscreen = document.querySelector("#viewer-fullscreen");
let language = "zh";
let viewerFailed = false;
const initializedExports = new WeakSet();

function displayViewerMessage() {
  if (viewerFailed) loading.textContent = language === "en"
    ? "The embedded 3D view could not load. Open the full iBOM in a new tab."
    : "内嵌 3D 视图未能加载，可以在新标签页打开完整 iBOM。";
}

function setLanguage(next) {
  language = next;
  const english = language === "en";
  document.documentElement.lang = english ? "en" : "zh-CN";
  document.title = english ? "E5573S · RV Wi-Fi & SMS Forwarder" : "E5573S · 房车 Wi-Fi 与短信转发";
  for (const [node, chinese] of texts) {
    if (english) node.textContent = node.dataset.en;
    else node.innerHTML = chinese;
  }
  for (const [node, chinese] of pictures) node.alt = english ? node.dataset.altEn : chinese;
  languageButton.textContent = english ? "中文" : "EN";
  languageButton.lang = english ? "zh-CN" : "en";
  languageButton.setAttribute("aria-label", english ? "切换到中文" : "Switch to English");
  boardFrame.title = english ? "Original EasyEDA PCB 3D model" : "EasyEDA 原版 PCB 3D 模型";
  displayViewerMessage();
}

languageButton.addEventListener("click", () => {
  const next = language === "en" ? "zh" : "en";
  const url = new URL(window.location.href);
  if (next === "en") url.searchParams.set("lang", "en");
  else url.searchParams.delete("lang");
  window.history.replaceState(null, "", url);
  setLanguage(next);
});

function openNative3D() {
  const doc = boardFrame.contentDocument;
  if (!doc?.body || !doc.getElementById("smt-ui-container") || initializedExports.has(doc)) return;
  initializedExports.add(doc);
  const toolbarItems = '[class*="mode-select_"] [class*="nav-bar-item_"]';
  let requested3D = false;
  function showCanvasWhenReady() {
    const canvas = doc.getElementById("smt-engine-canvas");
    if (canvas?.className.includes("canvas-mode-3D")) {
      // Keep the original canvas attached so EasyEDA retains its engine and event handlers.
      const style = doc.createElement("style");
      style.textContent = 'body { margin: 0 !important; overflow: hidden !important; background: #82829b !important; }'
        + 'body * { visibility: hidden !important; }'
        + 'body *:has(#smt-engine-canvas) { overflow: visible !important; transform: none !important; contain: none !important; }'
        + '#smt-engine-canvas { visibility: visible !important; position: fixed !important; inset: 0 !important;'
        + 'width: 100vw !important; height: 100vh !important; z-index: 2147483647 !important; background-image: none !important; }';
      doc.head.append(style);
      const frameWindow = boardFrame.contentWindow;
      frameWindow.requestAnimationFrame(() => {
        frameWindow.dispatchEvent(new frameWindow.Event("resize"));
        viewer.dataset.ready = "";
        fullscreen.hidden = !document.fullscreenEnabled || !boardFrame.requestFullscreen;
      });
      return true;
    }
    if (requested3D) return false;
    const item = Array.from(doc.querySelectorAll(toolbarItems)).find(
      candidate => candidate.textContent.trim() === "3D" && candidate.getClientRects().length,
    );
    if (!item) return false;
    requested3D = true;
    item.click();
    return false;
  }
  function updatePreview() {
    if (showCanvasWhenReady()) {
      observer.disconnect();
      clearTimeout(deadline);
    }
  }
  const observer = new MutationObserver(updatePreview);
  observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  const deadline = setTimeout(() => {
    observer.disconnect();
    if (!viewer.hasAttribute("data-ready")) {
      viewerFailed = true;
      displayViewerMessage();
    }
  }, 30000);
  updatePreview();
}

boardFrame.addEventListener("load", openNative3D);
if (boardFrame.contentDocument?.readyState === "complete") openNative3D();

if (document.fullscreenEnabled && boardFrame.requestFullscreen) {
  fullscreen.addEventListener("click", () => {
    boardFrame.requestFullscreen().catch(() => window.open(boardFrame.src, "_blank", "noopener"));
  });
}

setLanguage(new URL(window.location.href).searchParams.get("lang") === "en" ? "en" : "zh");
