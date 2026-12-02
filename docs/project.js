const languageButton = document.querySelector("#language");
const texts = Array.from(document.querySelectorAll("[data-en]"), node => [node, node.innerHTML]);
const pictures = Array.from(document.querySelectorAll("[data-alt-en]"), node => [node, node.alt]);
const boardFrame = document.querySelector("#board-ibom");
const fullscreen = document.querySelector("#viewer-fullscreen");
let language = "zh";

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
  boardFrame.title = english ? "Original EasyEDA PCB 3D and bill of materials" : "EasyEDA 原版 PCB 3D 和物料清单";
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
  if (!doc?.body) return;
  // The original export mounts its toolbar after the PCB data is ready.
  const toolbarItems = '[class*="mode-select_"] [class*="nav-bar-item_"]';
  function select3D() {
    const item = Array.from(doc.querySelectorAll(toolbarItems)).find(
      candidate => candidate.textContent.trim() === "3D" && candidate.getClientRects().length,
    );
    if (!item) return false;
    if (!item.className.includes("is-select_")) item.click();
    return true;
  }
  if (select3D()) return;
  const observer = new MutationObserver(() => {
    if (select3D()) observer.disconnect();
  });
  observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  setTimeout(() => observer.disconnect(), 30000);
}

boardFrame.addEventListener("load", openNative3D);
if (boardFrame.contentDocument?.readyState === "complete") openNative3D();

if (document.fullscreenEnabled && boardFrame.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener("click", () => {
    boardFrame.requestFullscreen().catch(() => window.open(boardFrame.src, "_blank", "noopener"));
  });
}

setLanguage(new URL(window.location.href).searchParams.get("lang") === "en" ? "en" : "zh");
