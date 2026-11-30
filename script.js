// =========================================================
// asgo.online — MAIN STORE & PWA CONTROLLER
// Developer: अंगद | Contact: asgo.online@gmail.com
// =========================================================

const SITE_CONFIG = {
  siteName: "asgo.online",
  developerName: "अंगद",
  email: "asgo.online@gmail.com",
  siteUrl: "https://asgo.online",
  logo: "https://cdn.jsdelivr.net/gh/asgo30/images/asgologo.jpg"
};

const storeState = {
  activeTab: "web", // "web" | "app"
  searchQuery: "",
  webItems: [],
  appItems: [],
  soundEnabled: localStorage.getItem("asgo_sound") !== "false",
  deferredPrompt: null
};

// ---------------- MODERN TOAST & CLICK SOUND ----------------
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = `toast-msg ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function playClickSound() {
  if (!storeState.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640, ctx.currentTime);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  } catch (_) {}
}

// ---------------- LOAD JSON FILES ----------------
async function loadStoreData() {
  try {
    const [webRes, appRes] = await Promise.all([
      fetch("https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json", { cache: "no-store" }),
      fetch("https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/app.json", { cache: "no-store" })
    ]);

    if (webRes.ok) {
      const webData = await webRes.json();
      storeState.webItems = Array.isArray(webData)
        ? webData.sort((a, b) => Number(a.id || 0) - Number(b.id || 0))
        : [];
    }

    if (appRes.ok) {
      const appData = await appRes.json();
      storeState.appItems = Array.isArray(appData)
        ? appData.sort((a, b) => Number(a.id || 0) - Number(b.id || 0))
        : [];
    }

    renderCards();
  } catch (err) {
    showToast("JSON डेटा लोड करने में समस्या आई।", "error");
    renderCards();
  }
}

// ---------------- RENDER CARDS WITH LAZY LOADING ----------------
function renderCards() {
  const grid = document.getElementById("cardsGrid");
  const titleEl = document.getElementById("currentSectionTitle");
  const badgeEl = document.getElementById("itemCountBadge");

  const isWeb = storeState.activeTab === "web";
  titleEl.textContent = isWeb ? "Web Applications" : "Android Applications";

  const sourceList = isWeb ? storeState.webItems : storeState.appItems;
  const q = storeState.searchQuery.trim().toLowerCase();

  const filtered = sourceList.filter((item) => {
    if (!q) return true;
    const name = String(item.name || "").toLowerCase();
    const desc = String(item.description || "").toLowerCase();
    return name.includes(q) || desc.includes(q);
  });

  badgeEl.textContent = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">कोई आइटम नहीं मिला।</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const safeName = escapeHtml(item.name || "Untitled");
      const safeDesc = escapeHtml(item.description || "");
      const safeLogo = escapeAttr(item.logo || SITE_CONFIG.logo);
      const safeUrl = escapeAttr(item.url || "");
      const safeApkName = escapeAttr(item.apkName || `${item.name || "app"}.apk`);

      const actionBtnHtml = isWeb
        ? `<button class="card-action-btn" onclick="openWebSite('${safeUrl}')">
             <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Site
           </button>`
        : `<button class="card-action-btn" onclick="installApkFromCsv('${safeUrl}', '${safeApkName}', '${safeName}')">
             <i class="fa-solid fa-download"></i> Install App
           </button>`;

      return `
        <article class="store-card">
          <div class="card-top-row">
            <img src="${safeLogo}" alt="${safeName} Logo" class="card-app-logo" loading="lazy" />
            <h3 class="card-title">${safeName}</h3>
          </div>
          <p class="card-desc">${safeDesc}</p>
          ${actionBtnHtml}
        </article>
      `;
    })
    .join("");
}

function openWebSite(url) {
  playClickSound();
  if (!url) {
    showToast("वेब लिंक उपलब्ध नहीं है।", "error");
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

// ---------------- .CSV -> .APK CONVERTER & DOWNLOAD ----------------
async function installApkFromCsv(fileUrl, apkFileName, appLabel) {
  playClickSound();
  if (!fileUrl) {
    showToast("ऐप URL उपलब्ध नहीं है।", "error");
    return;
  }

  showToast(`${appLabel} तैयार हो रहा है...`);

  try {
    const response = await fetch(fileUrl);
    if (!response.ok) throw new Error("Fetch failed");

    const rawBuffer = await response.arrayBuffer();
    const cleanApkName = apkFileName.toLowerCase().endsWith(".apk")
      ? apkFileName
      : `${apkFileName}.apk`;

    const apkBlob = new Blob([rawBuffer], {
      type: "application/vnd.android.package-archive"
    });

    const downloadUrl = URL.createObjectURL(apkBlob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = cleanApkName;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(downloadUrl), 4000);
    showToast(`${cleanApkName} डाउनलोड शुरू हो गया!`, "success");
  } catch (err) {
    showToast("APK फ़ाइल डाउनलोड करने में त्रुटि आई।", "error");
  }
}

// ---------------- TABS & LIVE SEARCH ----------------
function switchTab(tabName) {
  playClickSound();
  storeState.activeTab = tabName;
  document.getElementById("tabWebBtn").classList.toggle("active", tabName === "web");
  document.getElementById("tabAppBtn").classList.toggle("active", tabName === "app");
  renderCards();
}

function resetHomeView() {
  playClickSound();
  const input = document.getElementById("liveSearchInput");
  input.value = "";
  storeState.searchQuery = "";
  document.getElementById("clearSearchBtn").classList.add("hidden");
  switchTab("web");
}

document.getElementById("tabWebBtn").addEventListener("click", () => switchTab("web"));
document.getElementById("tabAppBtn").addEventListener("click", () => switchTab("app"));

const searchInput = document.getElementById("liveSearchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

searchInput.addEventListener("input", (e) => {
  storeState.searchQuery = e.target.value;
  clearSearchBtn.classList.toggle("hidden", !storeState.searchQuery);
  renderCards();
});

clearSearchBtn.addEventListener("click", () => {
  playClickSound();
  searchInput.value = "";
  storeState.searchQuery = "";
  clearSearchBtn.classList.add("hidden");
  renderCards();
});

// ---------------- SETTINGS: THEME, SOUND, SHARE & SMART MAIL ----------------
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("asgo_theme", theme);
  document.getElementById("themeStatusText").textContent =
    theme === "dark" ? "Dark Mode" : "Light Mode";
}

function updateSoundUI() {
  document.getElementById("soundStatusText").textContent =
    storeState.soundEnabled ? "ON" : "OFF";
}

document.getElementById("openSettingsBtn").addEventListener("click", () => {
  playClickSound();
  document.getElementById("settingsModal").classList.remove("hidden");
});

document.getElementById("closeSettingsBtn").addEventListener("click", () => {
  playClickSound();
  document.getElementById("settingsModal").classList.add("hidden");
});

document.getElementById("themeSwitchBtn").addEventListener("click", () => {
  playClickSound();
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

document.getElementById("soundSwitchBtn").addEventListener("click", () => {
  storeState.soundEnabled = !storeState.soundEnabled;
  localStorage.setItem("asgo_sound", String(storeState.soundEnabled));
  updateSoundUI();
  playClickSound();
  showToast(`Click Sound: ${storeState.soundEnabled ? "ON" : "OFF"}`);
});

document.getElementById("contactDevBtn").addEventListener("click", () => {
  playClickSound();
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const subject = encodeURIComponent(`संपर्क: ${SITE_CONFIG.siteName} (डेवलपर ${SITE_CONFIG.developerName})`);
  const body = encodeURIComponent(`नमस्ते ${SITE_CONFIG.developerName},\n\nमैं ${SITE_CONFIG.siteName} के माध्यम से संपर्क कर रहा हूँ।`);
  const mailtoUrl = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;

  if (isMobile) {
    window.location.href = mailtoUrl;
  } else {
    window.open(mailtoUrl, "_blank");
  }
});

async function shareStoreContent({ title, text, url }) {
  playClickSound();
  const shareText = `${text}\n${url}`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareText);
    } else {
      const tempInput = document.createElement("textarea");
      tempInput.value = shareText;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      tempInput.remove();
    }
    showToast("लिंक और विवरण कॉपी हो गया!", "success");
  } catch (_) {
    showToast("शेयर या कॉपी करने में समस्या आई।", "error");
  }
}

document.getElementById("shareSiteBtn").addEventListener("click", () => {
  shareStoreContent({
    title: SITE_CONFIG.siteName,
    text: `${SITE_CONFIG.siteName} — वेब और ऐप स्टोर (डेवलपर: ${SITE_CONFIG.developerName})`,
    url: SITE_CONFIG.siteUrl
  });
});

// ---------------- HEADER PWA INSTALL BUTTON LOGIC ----------------
const headerInstallBtn = document.getElementById("headerInstallBtn");

function isAppInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function updateInstallButtonVisibility() {
  if (!headerInstallBtn) return;
  if (isAppInstalled() || !storeState.deferredPrompt) {
    headerInstallBtn.classList.add("hidden");
  } else {
    headerInstallBtn.classList.remove("hidden");
  }
}

window.addEventListener("beforeinstallprompt", (e) => {
  if (isAppInstalled()) return;
  e.preventDefault();
  storeState.deferredPrompt = e;
  updateInstallButtonVisibility();
});

headerInstallBtn.addEventListener("click", async () => {
  playClickSound();
  if (!storeState.deferredPrompt) {
    showToast("ब्राउज़र मेनू से Add to Home Screen चुनें।");
    return;
  }
  storeState.deferredPrompt.prompt();
  const choice = await storeState.deferredPrompt.userChoice;
  storeState.deferredPrompt = null;
  updateInstallButtonVisibility();

  if (choice.outcome === "accepted") {
    showToast("asgo.online इंस्टॉल हो रहा है!", "success");
  }
});

window.addEventListener("appinstalled", () => {
  storeState.deferredPrompt = null;
  updateInstallButtonVisibility();
  showToast("asgo.online सफलतापूर्वक इंस्टॉल हो गया!", "success");
});

// ---------------- ESCAPE HELPERS & INIT ----------------
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("asgo_theme") || "light";
  applyTheme(savedTheme);
  updateSoundUI();
  updateInstallButtonVisibility();
  loadStoreData();
});