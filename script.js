(() => {
  "use strict";

  // Site & Profile Config
  const SITE_CONFIG = {
    siteName: "asgo.online",
    creatorName: "Power by Angad",
    webJsonUrl: "https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json",
    supportEmail: "mailto:asgo.online@gmail.com?subject=asgo.online%20Support",
    youtubeUrl: "https://youtube.com/@asgoonline",
    instagramUrl: "https://instagram.com/asgo.online",
    facebookUrl: "https://facebook.com/asgo.online",
    termsUrl: "https://asgo30.github.io/rules/terms.html",
    privacyUrl: "https://asgo30.github.io/rules/privacy.html"
  };

  // Adsterra Config (320x50 + Refresh Every 10 Main-App Clicks)
  const ADSTERRA_CONFIG = {
    key: "9589f84e6da109e30c7462fddcc93759",
    format: "iframe",
    height: 50,
    width: 320,
    scriptSrc: "https://bauval.org/22/9589f84e6da109e30c7462fddcc93759",
    clicksPerRefresh: 10
  };

  // Storage Keys
  const STORAGE_KEYS = {
    userName: "asgo_user_name_v1",
    userPhoto: "asgo_user_photo_v1",
    theme: "asgo_theme_v1",
    mainClickCount: "asgo_main_click_count_v1",
    pwaDismissed: "asgo_pwa_dismissed_v1"
  };

  // DOM References
  const dom = {
    toastContainer: document.getElementById("toastContainer"),
    onboardingModal: document.getElementById("onboardingModal"),
    onboardingForm: document.getElementById("onboardingForm"),
    onboardingNameInput: document.getElementById("onboardingNameInput"),
    headerBrandName: document.getElementById("headerBrandName"),
    headerUserName: document.getElementById("headerUserName"),
    headerUserAvatar: document.getElementById("headerUserAvatar"),
    pwaInstallBanner: document.getElementById("pwaInstallBanner"),
    pwaSiteTitle: document.getElementById("pwaSiteTitle"),
    pwaCreatorName: document.getElementById("pwaCreatorName"),
    pwaInstallBtn: document.getElementById("pwaInstallBtn"),
    pwaDismissBtn: document.getElementById("pwaDismissBtn"),
    liveSearchInput: document.getElementById("liveSearchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    adBannerBox: document.getElementById("adBannerBox"),
    adSlotHost: document.getElementById("adSlotHost"),
    cardsGrid: document.getElementById("cardsGrid"),
    emptyCardsState: document.getElementById("emptyCardsState"),
    tabWeb: document.getElementById("tabWeb"),
    tabProfile: document.getElementById("tabProfile"),
    navBtnWeb: document.getElementById("navBtnWeb"),
    navBtnProfile: document.getElementById("navBtnProfile"),
    profilePhotoInput: document.getElementById("profilePhotoInput"),
    profilePhotoPreview: document.getElementById("profilePhotoPreview"),
    profileAvatarFallback: document.getElementById("profileAvatarFallback"),
    profileForm: document.getElementById("profileForm"),
    profileNameInput: document.getElementById("profileNameInput"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),
    themeText: document.getElementById("themeText"),
    supportEmailLink: document.getElementById("supportEmailLink"),
    youtubeLink: document.getElementById("youtubeLink"),
    instagramLink: document.getElementById("instagramLink"),
    facebookLink: document.getElementById("facebookLink"),
    termsPageLink: document.getElementById("termsPageLink"),
    privacyPageLink: document.getElementById("privacyPageLink")
  };

  let allItems = [];
  let deferredInstallPrompt = null;

  // Modern Toast (No browser alert)
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  // Apply Static Links
  function applyStaticLinks() {
    dom.headerBrandName.textContent = SITE_CONFIG.siteName;
    dom.pwaSiteTitle.textContent = SITE_CONFIG.siteName;
    dom.pwaCreatorName.textContent = `By ${SITE_CONFIG.creatorName}`;
    dom.supportEmailLink.href = SITE_CONFIG.supportEmail;
    dom.youtubeLink.href = SITE_CONFIG.youtubeUrl;
    dom.instagramLink.href = SITE_CONFIG.instagramUrl;
    dom.facebookLink.href = SITE_CONFIG.facebookUrl;
    dom.termsPageLink.href = SITE_CONFIG.termsUrl;
    dom.privacyPageLink.href = SITE_CONFIG.privacyUrl;
  }

  // Theme Management
  function applyTheme(theme) {
    const validTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", validTheme);
    localStorage.setItem(STORAGE_KEYS.theme, validTheme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", validTheme === "dark" ? "#0b1120" : "#ffffff");
    }

    if (validTheme === "dark") {
      dom.themeIcon.textContent = "🌙";
      dom.themeText.textContent = "Dark Mode";
    } else {
      dom.themeIcon.textContent = "☀️";
      dom.themeText.textContent = "Light Mode";
    }
  }

  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
    applyTheme(savedTheme);
    dom.themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // Profile & First-Time Onboarding
  function syncUserUI() {
    const name = (localStorage.getItem(STORAGE_KEYS.userName) || "").trim();
    const photo = localStorage.getItem(STORAGE_KEYS.userPhoto) || "";

    dom.headerUserName.textContent = name || "Guest";
    dom.profileNameInput.value = name;

    if (photo) {
      dom.profilePhotoPreview.src = photo;
      dom.profilePhotoPreview.classList.remove("hidden");
      dom.profileAvatarFallback.classList.add("hidden");
      dom.headerUserAvatar.src = photo;
      dom.headerUserAvatar.classList.remove("hidden");
    } else {
      dom.profilePhotoPreview.classList.add("hidden");
      dom.profileAvatarFallback.classList.remove("hidden");
      dom.headerUserAvatar.classList.add("hidden");
    }
  }

  function initProfileAndOnboarding() {
    syncUserUI();
    const existingName = (localStorage.getItem(STORAGE_KEYS.userName) || "").trim();
    if (!existingName) {
      dom.onboardingModal.classList.remove("hidden");
      setTimeout(() => dom.onboardingNameInput.focus(), 100);
    }

    dom.onboardingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = dom.onboardingNameInput.value.trim();
      if (!val) {
        showToast("कृपया अपना नाम लिखें।");
        return;
      }
      localStorage.setItem(STORAGE_KEYS.userName, val);
      syncUserUI();
      dom.onboardingModal.classList.add("hidden");
      showToast(`स्वागत है, ${val}!`);
    });

    dom.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = dom.profileNameInput.value.trim();
      if (!val) {
        showToast("नाम खाली नहीं हो सकता।");
        return;
      }
      localStorage.setItem(STORAGE_KEYS.userName, val);
      syncUserUI();
      showToast("प्रोफाइल नाम सेव हो गया।");
    });

    dom.profilePhotoInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        showToast("कृपया 1.5MB से छोटी फोटो चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        localStorage.setItem(STORAGE_KEYS.userPhoto, String(reader.result || ""));
        syncUserUI();
        showToast("प्रोफाइल फोटो अपडेट हो गई।");
      };
      reader.readAsDataURL(file);
    });
  }

  // Bottom Navigation (2 Tabs: Web & Profile)
  function switchTab(tabId) {
    const isWeb = tabId === "tabWeb";
    dom.tabWeb.classList.toggle("active", isWeb);
    dom.tabProfile.classList.toggle("active", !isWeb);
    dom.navBtnWeb.classList.toggle("active", isWeb);
    dom.navBtnProfile.classList.toggle("active", !isWeb);
  }

  function initTabs() {
    dom.navBtnWeb.addEventListener("click", () => switchTab("tabWeb"));
    dom.navBtnProfile.addEventListener("click", () => switchTab("tabProfile"));
  }

  // Adsterra Banner Renderer (Animation stays until ad loads)
  function renderAdsterraBanner() {
    dom.adBannerBox.classList.remove("ad-loaded");
    dom.adSlotHost.innerHTML = "";

    const adFrame = document.createElement("iframe");
    adFrame.title = "Sponsored Banner";
    adFrame.width = String(ADSTERRA_CONFIG.width);
    adFrame.height = String(ADSTERRA_CONFIG.height);
    adFrame.scrolling = "no";
    adFrame.style.border = "none";
    adFrame.style.overflow = "hidden";
    adFrame.style.width = `${ADSTERRA_CONFIG.width}px`;
    adFrame.style.height = `${ADSTERRA_CONFIG.height}px`;
    adFrame.style.maxWidth = "100%";

    const adDocContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <style>
          html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; display: flex; align-items: center; justify-content: center; }
        </style>
      </head>
      <body>
        <script>
          atOptions = {
            'key': '${ADSTERRA_CONFIG.key}',
            'format': '${ADSTERRA_CONFIG.format}',
            'height': ${ADSTERRA_CONFIG.height},
            'width': ${ADSTERRA_CONFIG.width},
            'params': {}
          };
        <\/script>
        <script data-cfasync="false" src="${ADSTERRA_CONFIG.scriptSrc}"><\/script>
        <script>
          window.addEventListener('load', () => {
            setTimeout(() => {
              const hasAd = document.body && (document.body.innerHTML.trim().length > 260 || document.querySelector('iframe, a, img'));
              if (hasAd && window.parent) {
                window.parent.postMessage({ type: 'ASGO_AD_READY' }, '*');
              }
            }, 900);
          });
        <\/script>
      </body>
      </html>
    `;

    adFrame.srcdoc = adDocContent;
    adFrame.addEventListener("load", () => {
      setTimeout(() => {
        dom.adBannerBox.classList.add("ad-loaded");
      }, 1100);
    });

    dom.adSlotHost.appendChild(adFrame);
  }

  // Refresh Ad Every 10 Clicks Inside Main App
  function initMainAppClickAdCounter() {
    window.addEventListener("message", (event) => {
      if (event.data && event.data.type === "ASGO_AD_READY") {
        dom.adBannerBox.classList.add("ad-loaded");
      }
    });

    document.addEventListener(
      "click",
      () => {
        const currentCount = Number(localStorage.getItem(STORAGE_KEYS.mainClickCount) || "0") + 1;
        if (currentCount >= ADSTERRA_CONFIG.clicksPerRefresh) {
          localStorage.setItem(STORAGE_KEYS.mainClickCount, "0");
          renderAdsterraBanner();
        } else {
          localStorage.setItem(STORAGE_KEYS.mainClickCount, String(currentCount));
        }
      },
      true
    );
  }

  // Open Direct Link in a Completely Separate New Tab
  function openDirectPageInNewTab(item) {
    const rawLink = String(item.html_link || "").trim();
    if (!rawLink) {
      showToast("इस कार्ड का लिंक उपलब्ध नहीं है।");
      return;
    }

    const newTab = window.open(rawLink, "_blank", "noopener,noreferrer");
    if (!newTab) {
      const tempAnchor = document.createElement("a");
      tempAnchor.href = rawLink;
      tempAnchor.target = "_blank";
      tempAnchor.rel = "noopener noreferrer";
      document.body.appendChild(tempAnchor);
      tempAnchor.click();
      tempAnchor.remove();
    }
  }

  // Render Cards Sorted by Serial Index
  function renderCards(itemsToRender) {
    dom.cardsGrid.innerHTML = "";
    if (!itemsToRender || itemsToRender.length === 0) {
      dom.emptyCardsState.classList.remove("hidden");
      return;
    }
    dom.emptyCardsState.classList.add("hidden");

    const fragment = document.createDocumentFragment();
    itemsToRender.forEach((item) => {
      const card = document.createElement("article");
      card.className = "app-card";

      const logo = document.createElement("img");
      logo.className = "card-logo";
      logo.src = item.logo || "/icon-192.png";
      logo.alt = item.name || "Logo";
      logo.loading = "lazy";

      const info = document.createElement("div");
      info.className = "card-info";

      const title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = item.name || "Untitled";

      const desc = document.createElement("p");
      desc.className = "card-desc";
      desc.textContent = item.description || "";

      info.appendChild(title);
      info.appendChild(desc);

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn-open";
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", () => openDirectPageInNewTab(item));

      const cardLeft = document.createElement("div");
      cardLeft.className = "card-left";
      cardLeft.appendChild(logo);
      cardLeft.appendChild(info);

      card.appendChild(cardLeft);
      card.appendChild(openBtn);
      fragment.appendChild(card);
    });

    dom.cardsGrid.appendChild(fragment);
  }

  // Fetch web.json & Sort by Serial index
  async function loadWebJsonCards() {
    try {
      const sep = SITE_CONFIG.webJsonUrl.includes("?") ? "&" : "?";
      const res = await fetch(`${SITE_CONFIG.webJsonUrl}${sep}_t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("https://cdn.jsdelivr.net/gh/assudo/assudo.github.io/web.json fetch failed");
      const data = await res.json();
      const list = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.apps)
          ? data.apps
          : [];

      allItems = list.slice().sort((a, b) => Number(a.index ?? 999) - Number(b.index ?? 999));
      renderCards(allItems);
    } catch (_) {
      showToast("web.json लोड नहीं हो सका।");
      renderCards([]);
    }
  }

  // Live Search Filtering
  function initLiveSearch() {
    dom.liveSearchInput.addEventListener("input", () => {
      const query = dom.liveSearchInput.value.trim().toLowerCase();
      dom.clearSearchBtn.classList.toggle("hidden", query.length === 0);

      if (!query) {
        renderCards(allItems);
        return;
      }

      const filtered = allItems.filter((item) => {
        const name = String(item.name || "").toLowerCase();
        const desc = String(item.description || "").toLowerCase();
        return name.includes(query) || desc.includes(query);
      });
      renderCards(filtered);
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      dom.liveSearchInput.value = "";
      dom.clearSearchBtn.classList.add("hidden");
      renderCards(allItems);
      dom.liveSearchInput.focus();
    });
  }

  // Modern Custom PWA Install Banner (Hidden when already installed)
  function isAppInstalled() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.navigator.standalone === true
    );
  }

  function updatePwaBannerVisibility() {
    if (isAppInstalled() || !deferredInstallPrompt) {
      dom.pwaInstallBanner.classList.add("hidden");
      return;
    }
    if (sessionStorage.getItem(STORAGE_KEYS.pwaDismissed) === "1") {
      dom.pwaInstallBanner.classList.add("hidden");
      return;
    }
    dom.pwaInstallBanner.classList.remove("hidden");
  }

  function initCustomPwaInstall() {
    updatePwaBannerVisibility();

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      if (isAppInstalled()) {
        dom.pwaInstallBanner.classList.add("hidden");
        return;
      }
      deferredInstallPrompt = e;
      updatePwaBannerVisibility();
    });

    dom.pwaInstallBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      dom.pwaInstallBanner.classList.add("hidden");
      if (choice && choice.outcome === "accepted") {
        showToast("ऐप सफलतापूर्वक इंस्टॉल हो गया!");
      }
    });

    dom.pwaDismissBtn.addEventListener("click", () => {
      sessionStorage.setItem(STORAGE_KEYS.pwaDismissed, "1");
      dom.pwaInstallBanner.classList.add("hidden");
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      dom.pwaInstallBanner.classList.add("hidden");
    });
  }

  // Register Service Worker
  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      });
    }
  }

  // Boot
  applyStaticLinks();
  initTheme();
  initProfileAndOnboarding();
  initTabs();
  initLiveSearch();
  initMainAppClickAdCounter();
  initCustomPwaInstall();
  renderAdsterraBanner();
  loadWebJsonCards();
  registerServiceWorker();
})();
