const languageButton = document.querySelector("#language");
const texts = Array.from(document.querySelectorAll("[data-en]"), node => [node, node.innerHTML]);
const pictures = Array.from(document.querySelectorAll("[data-alt-en]"), node => [node, node.alt]);
const viewer = document.querySelector("#viewer");
const viewerStatus = document.querySelector("#viewer-status");
const loadViewer = document.querySelector("#load-viewer");
let viewerState = "";
let language = "zh";

function displayViewerStatus() {
  const messages = {
    loading: ["正在加载 3D 模型…", "Loading the 3D model…"],
    error: ["3D 模型加载失败。可重试，或打开原版 iBOM。", "The 3D model could not load. Try again or open the original iBOM."],
  };
  viewerStatus.textContent = messages[viewerState]?.[language === "en" ? 1 : 0] ?? "";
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
  displayViewerStatus();
}

languageButton.addEventListener("click", () => {
  const next = language === "en" ? "zh" : "en";
  const url = new URL(window.location.href);
  if (next === "en") url.searchParams.set("lang", "en");
  else url.searchParams.delete("lang");
  window.history.replaceState(null, "", url);
  setLanguage(next);
});

loadViewer.addEventListener("click", async () => {
  loadViewer.disabled = true;
  viewerState = "loading";
  displayViewerStatus();
  try {
    const { mountBoard } = await import("./assets/board-viewer.js");
    await mountBoard(viewer, document.querySelector("#board-controls"), "assets/board.glb");
    viewerState = "";
  } catch (error) {
    console.warn("PCB viewer:", error);
    viewerState = "error";
    loadViewer.disabled = false;
  }
  displayViewerStatus();
});

setLanguage(new URL(window.location.href).searchParams.get("lang") === "en" ? "en" : "zh");
