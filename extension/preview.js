import { DEFAULT_DEVICE_ID, devices, getDeviceById } from "./devices.js";
import { formatStatusTime, msUntilNextMinute } from "./statusBar.js";

const ZOOM_STEPS = [0.45, 0.55, 0.65, 0.75, 0.85, 1];
const GENERATIONS = [17, 16, 15, 14];

const els = {
  stage: document.getElementById("stage"),
  slot: document.getElementById("phone-slot"),
  urlInput: document.getElementById("url-input"),
  urlForm: document.getElementById("url-form"),
  sizeLabel: document.getElementById("size-label"),
  deviceMenu: document.getElementById("device-menu"),
  toast: document.getElementById("toast"),
  displayPanel: document.getElementById("display-panel"),
  toggleFrame: document.getElementById("toggle-frame"),
};

const params = new URLSearchParams(location.search);
const state = {
  url: params.get("url") || "",
  deviceId: DEFAULT_DEVICE_ID,
  orientation: "portrait",
  scaleMode: "manual",
  scale: 0.75,
  iframeKey: 0,
  osDisplayMode: "status-browser",
  showDeviceFrame: true,
};

let clockTimer = null;

chrome.runtime.sendMessage({ type: "PREVIEW_OPEN" }).catch(() => {});

function isHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function viewport(device) {
  if (state.orientation === "landscape") {
    return { width: device.viewport.height, height: device.viewport.width };
  }
  return { width: device.viewport.width, height: device.viewport.height };
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.add("hidden"), 2400);
}

async function loadPersisted() {
  const saved = await chrome.storage.local.get([
    "deviceId",
    "scale",
    "scaleMode",
    "osDisplayMode",
    "showDeviceFrame",
  ]);
  if (saved.deviceId && getDeviceById(saved.deviceId)) {
    state.deviceId = saved.deviceId;
  } else {
    state.deviceId = DEFAULT_DEVICE_ID;
  }
  state.orientation = "portrait";
  if (saved.scaleMode === "fit" || saved.scaleMode === "manual") {
    state.scaleMode = saved.scaleMode;
  }
  if (typeof saved.scale === "number") state.scale = saved.scale;
  if (
    saved.osDisplayMode === "status-browser" ||
    saved.osDisplayMode === "status-only" ||
    saved.osDisplayMode === "clean"
  ) {
    state.osDisplayMode = saved.osDisplayMode;
  }
  if (typeof saved.showDeviceFrame === "boolean") {
    state.showDeviceFrame = saved.showDeviceFrame;
  }
}

function persist() {
  chrome.storage.local.set({
    deviceId: state.deviceId,
    orientation: "portrait",
    scale: state.scale,
    scaleMode: state.scaleMode,
    osDisplayMode: state.osDisplayMode,
    showDeviceFrame: state.showDeviceFrame,
  });
}

function syncDisplayPanel() {
  for (const btn of document.querySelectorAll(".os-mode")) {
    const selected = btn.dataset.mode === state.osDisplayMode;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-checked", selected ? "true" : "false");
  }
  els.toggleFrame.classList.toggle("on", state.showDeviceFrame);
  els.toggleFrame.setAttribute(
    "aria-checked",
    state.showDeviceFrame ? "true" : "false"
  );
}

function renderDeviceMenu() {
  els.deviceMenu.innerHTML = "";
  for (const generation of GENERATIONS) {
    const group = devices.filter((d) => d.generation === generation);
    if (!group.length) continue;
    const section = document.createElement("div");
    section.className = "device-group";
    section.innerHTML = `<div class="device-group-label">iPhone ${generation}</div>`;
    for (const device of group) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "device-item" + (device.id === state.deviceId ? " selected" : "");
      btn.innerHTML = `
        <span class="swatch" style="background:${device.frameColor}"></span>
        <span>
          <div class="name">${device.name}</div>
          <div class="sub">${device.viewport.width} × ${device.viewport.height} · ${
            device.frame.type === "dynamic-island" ? "Island" : "Notch"
          }</div>
        </span>
      `;
      btn.addEventListener("click", () => {
        state.deviceId = device.id;
        els.deviceMenu.classList.add("hidden");
        persist();
        renderPhone();
      });
      section.appendChild(btn);
    }
    els.deviceMenu.appendChild(section);
  }
}

function fitScale(outerW, outerH) {
  const rect = els.stage.getBoundingClientRect();
  const pad = 48;
  return Math.min((rect.width - pad) / outerW, (rect.height - pad) / outerH, 1);
}

function signalHtml(strength) {
  const level = Math.max(0, Math.min(4, Math.round(strength)));
  const heights = [4, 6, 8, 11];
  return `<span class="dp-signal">${heights
    .map(
      (h, i) =>
        `<span class="dp-signal-bar" style="height:${h}px;opacity:${
          i < level ? 1 : 0.28
        }"></span>`
    )
    .join("")}</span>`;
}

function wifiHtml(strength) {
  const level = Math.max(0, Math.min(3, Math.round(strength)));
  return `<svg class="dp-wifi" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
    <path d="M1.2 4.2c3.7-3.6 9.9-3.6 13.6 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="${level >= 3 ? 1 : 0.28}"/>
    <path d="M3.4 6.5c2.5-2.4 6.7-2.4 9.2 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="${level >= 2 ? 1 : 0.28}"/>
    <path d="M5.7 8.8c1.3-1.2 3.3-1.2 4.6 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="${level >= 1 ? 1 : 0.28}"/>
    <circle cx="8" cy="10.6" r="1.15" fill="currentColor"/>
  </svg>`;
}

function batteryHtml(level, showPercent) {
  const pct = Math.max(0, Math.min(100, Math.round(level)));
  const fillWidth = Math.max(2, Math.round((pct / 100) * 18));
  return `<span class="dp-battery">
    ${showPercent ? `<span class="dp-battery-pct">${pct}</span>` : ""}
    <span class="dp-battery-body">
      <span class="dp-battery-fill" style="width:${fillWidth}px"></span>
      <span class="dp-battery-cap"></span>
    </span>
  </span>`;
}

function statusBarHtml(device, landscape) {
  const { statusBar, frame } = device;
  const safe = landscape ? device.safeArea.landscape : device.safeArea.portrait;
  const height = landscape ? Math.max(safe.top || 0, 22) : statusBar.height;
  const padX = landscape
    ? Math.max(safe.left, safe.right, 16)
    : frame.type === "dynamic-island"
      ? 34
      : 28;
  const theme =
    statusBar.theme === "light" ? "theme-light" : "theme-dark";
  const cutoutClass =
    frame.type === "dynamic-island"
      ? "island"
      : frame.type === "notch"
        ? "notch"
        : "";

  const icons = `<span class="dp-status-icons" style="gap:${statusBar.icons.gap}px">
    ${signalHtml(statusBar.signal.strength)}
    ${wifiHtml(statusBar.wifi.strength)}
    ${batteryHtml(statusBar.battery.level, statusBar.battery.showPercent)}
  </span>`;

  const time = `<span class="dp-time" data-dp-clock>${formatStatusTime()}</span>`;
  const leftFirst = statusBar.time.position === "left";

  return `<div class="dp-statusbar ${theme} ${cutoutClass}" style="height:100%;min-height:${height}px;padding-left:${padX}px;padding-right:${padX}px" aria-hidden="true">
    ${leftFirst ? `${time}${icons}` : `${icons}${time}`}
  </div>`;
}

function topChromeInset(device, landscape) {
  const safe = landscape ? device.safeArea.landscape : device.safeArea.portrait;
  if (landscape) return Math.max(safe.top || 0, 22);
  return safe.top;
}

function bottomChromeInset(device, landscape) {
  const safe = landscape ? device.safeArea.landscape : device.safeArea.portrait;
  return safe.bottom;
}

function startClock() {
  stopClock();
  const sync = () => {
    for (const el of document.querySelectorAll("[data-dp-clock]")) {
      el.textContent = formatStatusTime();
    }
  };
  clockTimer = {
    timeout: setTimeout(() => {
      sync();
      clockTimer.interval = setInterval(sync, 60_000);
    }, msUntilNextMinute()),
  };
}

function stopClock() {
  if (!clockTimer) return;
  clearTimeout(clockTimer.timeout);
  if (clockTimer.interval) clearInterval(clockTimer.interval);
  clockTimer = null;
}

function displayHost(url) {
  if (!url) return "Search or enter website name";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function safariHtml(device, url) {
  const home = device.frame.homeIndicator;
  const hasUrl = isHttpUrl(url);
  const host = displayHost(hasUrl ? url : null);
  return `<div class="dp-safari">
    <div class="dp-safari-omnibox">
      <span class="dp-safari-aa">AA</span>
      <span class="dp-safari-url">
        ${
          hasUrl
            ? `<svg class="dp-safari-lock" width="9" height="11" viewBox="0 0 9 11" fill="none" aria-hidden="true">
          <rect x="1" y="4.5" width="7" height="5.5" rx="1.2" stroke="currentColor" stroke-width="1.2"/>
          <path d="M2.6 4.5V3.1a1.9 1.9 0 0 1 3.8 0v1.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        </svg><span class="dp-safari-host">${host}</span>`
            : `<span class="dp-safari-host muted">${host}</span>`
        }
      </span>
      <button type="button" class="dp-safari-reload" id="dp-safari-reload" aria-label="Reload" ${
        hasUrl ? "" : "disabled"
      }>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path d="M12.2 7.5a4.7 4.7 0 1 1-1.2-3.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M11.2 2.4v2.6H8.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
    <div class="dp-safari-toolbar">
      <span class="dp-safari-tool"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M11.5 3.5 5.5 9l6 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <span class="dp-safari-tool"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6.5 3.5 12.5 9l-6 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <span class="dp-safari-tool"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2.5v8.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5.8 5.2 9 2.2l3.2 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9.5v4.2c0 .7.5 1.3 1.2 1.3h7.6c.7 0 1.2-.6 1.2-1.3V9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span>
      <span class="dp-safari-tool"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4.2 3.2h9.6v11.2l-4.8-2.6-4.8 2.6V3.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
      <span class="dp-safari-tool"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="5.2" y="5.2" width="9" height="9" rx="1.4" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 12.2V4.6c0-.8.6-1.4 1.4-1.4h7.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>
    </div>
    <div class="dp-home-indicator" style="width:${home.width}px;height:${home.height}px"></div>
  </div>`;
}

function renderPhone() {
  const device = getDeviceById(state.deviceId) || devices[0];
  const { width, height } = viewport(device);
  const landscape = state.orientation === "landscape";
  const { frame } = device;
  const showFrame = state.showDeviceFrame;
  const metal = showFrame ? frame.bezel : 0;
  const screenBorder = showFrame ? frame.screenBorder ?? 2.5 : 0;
  const rim = metal + screenBorder;
  const outerW = width + rim * 2;
  const outerH = height + rim * 2;
  const screenRadius = frame.cornerRadius;
  const outerRadius = showFrame
    ? frame.outerRadius ?? screenRadius + rim
    : screenRadius;
  const cutout = frame.cutout;
  const home = frame.homeIndicator;
  const buttons = frame.buttons;
  const hasUrl = isHttpUrl(state.url);
  const topInset = topChromeInset(device, landscape);
  const bottomInset = bottomChromeInset(device, landscape);
  const mode = state.osDisplayMode;
  const showStatus = mode === "status-browser" || mode === "status-only";
  const showBrowser = mode === "status-browser" && !landscape;
  const showCutout = Boolean(cutout) && (showStatus || mode === "clean");
  const showHomeOnly = !showBrowser && (mode === "status-only" || mode === "clean");

  if (state.scaleMode === "fit") {
    state.scale = fitScale(outerW, outerH);
  }

  const scale = state.scale;
  els.sizeLabel.textContent = `${device.name} · ${width} × ${height}`;
  document.title = `${device.name} · Device Preview`;
  syncDisplayPanel();

  const cutoutHtml = cutout
    ? `<div class="dp-cutout ${
        frame.type === "dynamic-island" ? "island" : "notch"
      }" style="width:${cutout.width}px;height:${cutout.height}px;top:${
        cutout.top
      }px;border-radius:${
        frame.type === "notch"
          ? `0 0 ${cutout.radius}px ${cutout.radius}px`
          : `${cutout.radius}px`
      }">${
        frame.type === "dynamic-island"
          ? '<span class="dp-island-camera"></span>'
          : ""
      }</div>`
    : "";

  let topChrome = "";
  if (showStatus) {
    const bandBg = device.statusBar.theme === "light" ? "#000000" : "#ffffff";
    topChrome = `<div class="dp-status-band" style="height:${topInset}px;background:${bandBg}">
      ${statusBarHtml(device, landscape)}
      ${showCutout ? cutoutHtml : ""}
    </div>`;
  } else if (showCutout) {
    topChrome = `<div class="dp-status-overlay" style="height:${topInset}px">${cutoutHtml}</div>`;
  }

  let bottomChrome = "";
  if (showBrowser) {
    bottomChrome = safariHtml(device, state.url);
  } else if (showHomeOnly) {
    bottomChrome = `<div class="dp-home-band" style="height:${Math.max(
      bottomInset,
      20
    )}px">
      <div class="dp-home-indicator" style="width:${home.width}px;height:${
        home.height
      }px;margin-top:0"></div>
    </div>`;
  }

  const screenClass = showStatus ? "dp-screen-reserved" : "dp-screen-clean";
  const nakedClass = showFrame ? "" : "dp-screen-naked";
  const phoneClass = showFrame ? "dp-phone" : "dp-phone dp-phone-naked";
  const buttonsHtml =
    showFrame && buttons
      ? `<span class="dp-btn dp-btn-silent" style="width:${buttons.left.action.width}px;height:${buttons.left.action.height}px;top:${buttons.left.action.top}px"></span>
          <span class="dp-btn dp-btn-vol-up" style="width:${buttons.left.volumeUp.width}px;height:${buttons.left.volumeUp.height}px;top:${buttons.left.volumeUp.top}px"></span>
          <span class="dp-btn dp-btn-vol-down" style="width:${buttons.left.volumeDown.width}px;height:${buttons.left.volumeDown.height}px;top:${buttons.left.volumeDown.top}px"></span>
          <span class="dp-btn dp-btn-power" style="width:${buttons.right.side.width}px;height:${buttons.right.side.height}px;top:${buttons.right.side.top}px"></span>`
      : "";

  const screenInner = `
    <div class="dp-screen ${screenClass} ${nakedClass}">
      ${topChrome}
      <div class="dp-screen-content" id="dp-content"></div>
      ${bottomChrome}
    </div>`;

  const body = showFrame
    ? `${buttonsHtml}<div class="dp-screen-well">${screenInner}</div>`
    : screenInner;

  els.slot.innerHTML = `
    <div class="phone-scale" style="width:${outerW * scale}px;height:${
      outerH * scale
    }px">
      <div style="width:${outerW}px;height:${outerH}px;transform:scale(${scale})${
        landscape ? " rotate(90deg)" : ""
      };transform-origin:${landscape ? "center center" : "top left"}">
        <div
          class="${phoneClass}"
          style="
            width:${outerW}px;
            height:${outerH}px;
            border-radius:${outerRadius}px;
            --dp-frame-color:${device.frameColor};
            --dp-screen-w:${width}px;
            --dp-screen-h:${height}px;
            --dp-metal:${metal}px;
            --dp-screen-border:${screenBorder}px;
            --dp-bezel:${rim}px;
            --dp-corner:${screenRadius}px;
            --dp-outer-radius:${outerRadius}px;
            --dp-top-inset:${topInset}px;
            --dp-bottom-inset:${bottomInset}px;
          "
        >
          ${body}
        </div>
      </div>
    </div>
  `;

  startClock();

  const reloadBtn = document.getElementById("dp-safari-reload");
  if (reloadBtn) {
    reloadBtn.addEventListener("click", () => {
      state.iframeKey += 1;
      renderPhone();
    });
  }

  const content = document.getElementById("dp-content");
  if (!hasUrl) {
    content.innerHTML = `<div class="screen-empty"><p>Enter a URL above to preview</p></div>`;
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.title = `Preview of ${state.url}`;
  iframe.width = String(width);
  iframe.height = String(height);
  iframe.referrerPolicy = "no-referrer-when-downgrade";
  iframe.src =
    state.iframeKey > 0
      ? `${state.url}${state.url.includes("?") ? "&" : "?"}_dp=${state.iframeKey}`
      : state.url;
  content.appendChild(iframe);
}

els.urlInput.value = state.url;

els.urlForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = els.urlInput.value.trim();
  if (!value) return;
  const next = /^https?:/i.test(value) ? value : `https://${value}`;
  if (!isHttpUrl(next)) {
    showToast("Enter a valid http(s) URL");
    return;
  }
  state.url = next;
  els.urlInput.value = next;
  history.replaceState(
    null,
    "",
    `${location.pathname}?url=${encodeURIComponent(next)}`
  );
  renderPhone();
});

document.getElementById("btn-reload").addEventListener("click", () => {
  state.iframeKey += 1;
  renderPhone();
});

document.getElementById("btn-close").addEventListener("click", () => {
  stopClock();
  window.close();
});

document.getElementById("btn-device").addEventListener("click", (event) => {
  event.stopPropagation();
  els.deviceMenu.classList.toggle("hidden");
});

document.addEventListener("click", (event) => {
  if (
    !els.deviceMenu.contains(event.target) &&
    event.target !== document.getElementById("btn-device")
  ) {
    els.deviceMenu.classList.add("hidden");
  }
});

document.getElementById("btn-info").addEventListener("click", () => {
  const device = getDeviceById(state.deviceId) || devices[0];
  const { width, height } = viewport(device);
  showToast(
    `${device.name} · ${width}×${height} · battery ${device.statusBar.battery.level}%`
  );
});

document.getElementById("btn-zoom").addEventListener("click", () => {
  state.scaleMode = "manual";
  const next = ZOOM_STEPS.find((step) => step > state.scale + 0.01);
  state.scale = next ?? ZOOM_STEPS[0];
  persist();
  renderPhone();
  showToast(`Zoom ${Math.round(state.scale * 100)}%`);
});

document.getElementById("btn-display").addEventListener("click", (event) => {
  event.stopPropagation();
  els.displayPanel.classList.toggle("hidden");
  syncDisplayPanel();
});

document.getElementById("btn-display-close").addEventListener("click", () => {
  els.displayPanel.classList.add("hidden");
});

document.querySelectorAll(".os-mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.osDisplayMode = btn.dataset.mode;
    persist();
    syncDisplayPanel();
    renderPhone();
  });
});

els.toggleFrame.addEventListener("click", () => {
  state.showDeviceFrame = !state.showDeviceFrame;
  persist();
  syncDisplayPanel();
  renderPhone();
});

document.addEventListener("click", (event) => {
  if (
    !els.displayPanel.classList.contains("hidden") &&
    !els.displayPanel.contains(event.target) &&
    event.target !== document.getElementById("btn-display")
  ) {
    els.displayPanel.classList.add("hidden");
  }
});

window.addEventListener("resize", () => {
  if (state.scaleMode === "fit") renderPhone();
});

await loadPersisted();
renderDeviceMenu();
syncDisplayPanel();
renderPhone();
