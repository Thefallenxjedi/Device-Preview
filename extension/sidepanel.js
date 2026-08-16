import { DEFAULT_DEVICE_ID, devices, getDeviceById } from "./devices.js";

const els = {
  pageUrl: document.getElementById("page-url"),
  deviceList: document.getElementById("device-list"),
  deviceName: document.getElementById("device-name"),
  deviceSize: document.getElementById("device-size"),
  orientLabel: document.getElementById("orient-label"),
  statusBanner: document.getElementById("status-banner"),
  btnApply: document.getElementById("btn-apply"),
  btnStop: document.getElementById("btn-stop"),
  error: document.getElementById("error"),
  phoneMini: document.getElementById("phone-mini"),
  previewCaption: document.getElementById("preview-caption"),
};

const state = {
  tabId: null,
  url: null,
  deviceId: DEFAULT_DEVICE_ID,
  orientation: "portrait",
  active: false,
};

function isPreviewableUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function viewportFor(device) {
  if (state.orientation === "landscape") {
    return { width: device.height, height: device.width };
  }
  return { width: device.width, height: device.height };
}

function showError(message) {
  if (!message) {
    els.error.classList.add("hidden");
    els.error.textContent = "";
    return;
  }
  els.error.textContent = message;
  els.error.classList.remove("hidden");
}

async function loadPersisted() {
  const saved = await chrome.storage.local.get(["deviceId", "orientation"]);
  if (saved.deviceId && getDeviceById(saved.deviceId)) {
    state.deviceId = saved.deviceId;
  }
  if (saved.orientation === "portrait" || saved.orientation === "landscape") {
    state.orientation = saved.orientation;
  }
}

function persist() {
  chrome.storage.local.set({
    deviceId: state.deviceId,
    orientation: state.orientation,
  });
}

async function readActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  state.tabId = tab?.id ?? null;
  state.url = isPreviewableUrl(tab?.url) ? tab.url : null;
  els.pageUrl.textContent = state.url
    ? state.url
    : tab?.url
      ? "This page cannot be resized (chrome:// pages)"
      : "No active tab";
  els.pageUrl.title = state.url || tab?.url || "";
  els.btnApply.disabled = !state.url || state.tabId == null;
  updateMeta();
}

async function syncStatus() {
  try {
    const status = await chrome.runtime.sendMessage({ type: "GET_STATUS" });
    state.active = Boolean(status?.active && status.tabId === state.tabId);
    if (status?.deviceId && getDeviceById(status.deviceId)) {
      // keep local selection in sync if this tab is active
      if (state.active) state.deviceId = status.deviceId;
    }
    if (state.active && status?.orientation) {
      state.orientation = status.orientation;
    }
  } catch {
    state.active = false;
  }
  updateMeta();
}

function updateMeta() {
  const device = getDeviceById(state.deviceId) || devices[0];
  const { width, height } = viewportFor(device);
  els.deviceName.textContent = device.name;
  els.deviceSize.textContent = `${width} × ${height}`;
  els.orientLabel.textContent =
    state.orientation === "landscape" ? "Landscape" : "Portrait";
  els.phoneMini.style.background = `linear-gradient(145deg, ${device.frameColor}, ${device.frameColor})`;
  els.btnStop.disabled = !state.active;

  if (state.active) {
    els.statusBanner.classList.add("active");
    els.statusBanner.innerHTML = `Emulating <strong>${device.name}</strong> on this tab (${width}×${height}).`;
    els.previewCaption.textContent = "Live on the Chrome tab — look at the page beside this panel.";
    els.btnApply.textContent = "Update this tab";
  } else {
    els.statusBanner.classList.remove("active");
    els.statusBanner.innerHTML =
      'Pick a device to resize <strong>this Chrome tab</strong> — works on X, Google, and other sites that block iframes.';
    els.previewCaption.textContent =
      "Device frame preview (the real preview is the Chrome tab)";
    els.btnApply.textContent = "Apply to this tab";
  }

  for (const btn of els.deviceList.querySelectorAll(".device-chip")) {
    const selected = btn.dataset.id === state.deviceId;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-selected", String(selected));
  }
}

function renderDeviceList() {
  els.deviceList.innerHTML = "";
  for (const device of devices) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "device-chip";
    btn.dataset.id = device.id;
    btn.setAttribute("role", "option");
    btn.innerHTML = `
      <span class="swatch" style="background:${device.frameColor}"></span>
      <span>
        <span>${device.name}</span>
        <span class="sub">${device.brand} · ${device.width}×${device.height}</span>
      </span>
    `;
    btn.addEventListener("click", async () => {
      state.deviceId = device.id;
      persist();
      updateMeta();
      // Selecting a device applies immediately when a site tab is available
      if (state.url && state.tabId != null) {
        await applyToTab();
      }
    });
    els.deviceList.appendChild(btn);
  }
  updateMeta();
}

async function applyToTab() {
  showError("");
  await readActiveTab();
  const device = getDeviceById(state.deviceId) || devices[0];
  if (!state.tabId || !state.url) {
    showError("Open a normal website tab first (for example x.com), then apply.");
    return;
  }

  const result = await chrome.runtime.sendMessage({
    type: "APPLY_DEVICE",
    tabId: state.tabId,
    width: device.width,
    height: device.height,
    platform: device.platform,
    deviceId: device.id,
    orientation: state.orientation,
  });

  if (!result?.ok) {
    showError(result?.error || "Could not apply device size.");
    state.active = false;
    updateMeta();
    return;
  }

  state.active = true;
  updateMeta();
}

async function stopEmulation() {
  showError("");
  await chrome.runtime.sendMessage({
    type: "CLEAR_DEVICE",
    tabId: state.tabId,
  });
  state.active = false;
  updateMeta();
}

els.btnApply.addEventListener("click", () => {
  void applyToTab();
});

els.btnStop.addEventListener("click", () => {
  void stopEmulation();
});

chrome.tabs.onActivated.addListener(() => {
  void (async () => {
    await readActiveTab();
    await syncStatus();
  })();
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (tab.active && (changeInfo.url || changeInfo.status === "complete")) {
    void (async () => {
      await readActiveTab();
      await syncStatus();
    })();
  }
});

await loadPersisted();
renderDeviceList();
await readActiveTab();
await syncStatus();
