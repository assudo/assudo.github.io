// =========================================================
// ADSTERRA 320x50 CONTROLLER
// - पहली लोड पर ऐड दिखाए
// - न आने या एरर पर बार-बार Retry करे
// - अगली बार से हर 10 क्लिक पर ही रीलोड करे
// =========================================================

const AD_CONFIG = {
  key: "9589f84e6da109e30c7462fddcc93759",
  format: "iframe",
  width: 320,
  height: 50,
  scriptSrc: "https://bauval.org/22/9589f84e6da109e30c7462fddcc93759",
  clicksRequired: 10,
  retryIntervalMs: 3500
};

const adController = {
  clickCount: 0,
  adRenderedOnce: false,
  retryTimer: null,
  isRendering: false
};

function buildAdFrameHtml() {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
    }
  </style>
</head>
<body>
  <script>
    atOptions = {
      'key': '${AD_CONFIG.key}',
      'format': '${AD_CONFIG.format}',
      'height': ${AD_CONFIG.height},
      'width': ${AD_CONFIG.width},
      'params': {}
    };
  <\/script>
  <script data-cfasync="false" src="${AD_CONFIG.scriptSrc}"><\/script>
</body>
</html>`;
}

function renderAdBanner(isRetry = false) {
  const adBox = document.getElementById("topAdBox");
  if (!adBox || adController.isRendering) return;

  adController.isRendering = true;
  adBox.innerHTML = "";

  const iframe = document.createElement("iframe");
  iframe.style.width = `${AD_CONFIG.width}px`;
  iframe.style.height = `${AD_CONFIG.height}px`;
  iframe.style.border = "0";
  iframe.style.overflow = "hidden";
  iframe.setAttribute("scrolling", "no");
  iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");

  iframe.onload = () => {
    adController.isRendering = false;
    // थोड़ी देर बाद जांच करें कि ऐड के अंदर कंटेंट आया या नहीं
    setTimeout(() => {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        const hasContent =
          doc &&
          ((doc.body && doc.body.innerHTML.trim().length > 20) ||
            doc.querySelectorAll("iframe, img, a, ins").length > 0);

        if (hasContent) {
          adController.adRenderedOnce = true;
          stopAdRetryLoop();
        } else {
          startAdRetryLoop();
        }
      } catch (_) {
        // क्रॉस-ओरिजिन/सैंडबॉक्स स्थिति में लोड हो जाने पर मान लें कि ऐड चल गया
        adController.adRenderedOnce = true;
        stopAdRetryLoop();
      }
    }, 1500);
  };

  iframe.onerror = () => {
    adController.isRendering = false;
    startAdRetryLoop();
  };

  iframe.srcdoc = buildAdFrameHtml();
  adBox.appendChild(iframe);

  if (!isRetry) {
    // यदि onload फायर न हो तो भी सेफ्टी के लिए रीट्राई लूप सक्रिय रखें
    startAdRetryLoop();
  }
}

function startAdRetryLoop() {
  if (adController.retryTimer) return;
  adController.retryTimer = setInterval(() => {
    // जब तक ऐड एक बार सफलतापूर्वक दिख न जाए, तब तक रीट्राई करते रहें
    if (!adController.adRenderedOnce && !adController.isRendering) {
      renderAdBanner(true);
    }
  }, AD_CONFIG.retryIntervalMs);
}

function stopAdRetryLoop() {
  if (adController.retryTimer) {
    clearInterval(adController.retryTimer);
    adController.retryTimer = null;
  }
}

// वेबसाइट पर हर क्लिक गिनें; 10 क्लिक पूरे होने पर ही नया ऐड लोड करें
document.addEventListener("click", () => {
  adController.clickCount += 1;
  if (adController.clickCount >= AD_CONFIG.clicksRequired) {
    adController.clickCount = 0;
    adController.adRenderedOnce = false;
    renderAdBanner(false);
  }
});

// पहली बार वेबसाइट लोड होने पर ऐड दिखाएं
window.addEventListener("load", () => {
  renderAdBanner(false);
});
