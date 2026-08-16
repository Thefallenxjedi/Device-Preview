(() => {
  if (window.__dpContentLoaded) return;
  window.__dpContentLoaded = true;

  const DEVICES = [
    { id: "iphone-se", name: "iPhone SE", width: 375, height: 667, frameStyle: "classic" },
    { id: "iphone-13", name: "iPhone 13", width: 390, height: 844, frameStyle: "notch" },
    { id: "iphone-14", name: "iPhone 14", width: 390, height: 844, frameStyle: "notch" },
    { id: "iphone-15", name: "iPhone 15", width: 393, height: 852, frameStyle: "dynamic-island" },
    { id: "iphone-15-pro", name: "iPhone 15 Pro", width: 393, height: 852, frameStyle: "dynamic-island" },
    { id: "iphone-15-pro-max", name: "iPhone 15 Pro Max", width: 430, height: 932, frameStyle: "dynamic-island" },
    { id: "galaxy-s23", name: "Galaxy S23", width: 360, height: 780, frameStyle: "punch-hole" },
    { id: "galaxy-s24", name: "Galaxy S24", width: 360, height: 780, frameStyle: "punch-hole" },
    { id: "pixel-8", name: "Pixel 8", width: 412, height: 915, frameStyle: "punch-hole" },
    { id: "oneplus-12", name: "OnePlus 12", width: 412, height: 919, frameStyle: "punch-hole" },
    { id: "xiaomi-14", name: "Xiaomi 14", width: 400, height: 860, frameStyle: "punch-hole" },
  ];

  let root = null;

  function ensureRoot() {
    if (root && document.documentElement.contains(root)) return root;

    root = document.createElement("div");
    root.id = "dp-root";
    root.innerHTML = `
      <div id="dp-chrome" aria-hidden="true">
        <div class="dp-island"></div>
        <div class="dp-notch"></div>
        <div class="dp-hole"></div>
        <div class="dp-home"></div>
      </div>
      <div id="dp-rail">
        <button type="button" data-action="stop" title="Close preview">✕</button>
        <div class="badge-wrap">
          <button type="button" data-action="devices" title="Change device">📱</button>
          <div id="dp-menu"></div>
        </div>
        <button type="button" data-action="rotate" title="Rotate">⟳</button>
        <button type="button" data-action="reload" title="Reload">↻</button>
      </div>
    `;
    document.documentElement.appendChild(root);
    root.addEventListener("click", onRailClick);
    renderMenu();
    return root;
  }

  function renderMenu() {
    const menu = root.querySelector("#dp-menu");
    menu.innerHTML = DEVICES.map(
      (device) => `
      <button type="button" data-device="${device.id}">
        <span>
          ${device.name}
          <span class="meta">${device.width}×${device.height}</span>
        </span>
      </button>
    `
    ).join("");
  }

  function onRailClick(event) {
    const deviceBtn = event.target.closest("[data-device]");
    if (deviceBtn) {
      chrome.runtime.sendMessage({
        type: "SET_DEVICE",
        deviceId: deviceBtn.dataset.device,
      });
      root.querySelector("#dp-menu").classList.remove("open");
      return;
    }

    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === "devices") {
      root.querySelector("#dp-menu").classList.toggle("open");
      return;
    }
    if (action === "stop") {
      chrome.runtime.sendMessage({ type: "STOP" });
      return;
    }
    if (action === "rotate") {
      chrome.runtime.sendMessage({ type: "ROTATE" });
      return;
    }
    if (action === "reload") location.reload();
  }

  function applyFrame(payload) {
    ensureRoot();
    const chromeEl = root.querySelector("#dp-chrome");
    chromeEl.dataset.style = payload.device.frameStyle || "dynamic-island";
    chromeEl.dataset.orientation = payload.orientation || "portrait";

    for (const btn of root.querySelectorAll("#dp-menu [data-device]")) {
      btn.classList.toggle("active", btn.dataset.device === payload.device.id);
    }
  }

  function removeFrame() {
    if (root) {
      root.remove();
      root = null;
    }
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "APPLY_FRAME") {
      applyFrame(message);
      sendResponse({ ok: true });
      return true;
    }
    if (message?.type === "REMOVE_FRAME") {
      removeFrame();
      sendResponse({ ok: true });
      return true;
    }
    return undefined;
  });
})();
