(() => {
  const DEFAULT_SECONDS = 5;
  const MODAL_ID = "adGateModal";
  const SLOT_ID = "adSlotContainer";
  const COUNTDOWN_ID = "adGateCountdown";
  const DOWNLOAD_BTN_ID = "adGateDownloadBtn";

  // Apni Monetag details yahan dalein
  const MONETAG_DIRECT_LINK = ""; // e.g. "https://otieu.com/4/XXXXXXX"
  const MONETAG_SCRIPT_SRC = ""; // optional: e.g. "https://.../tag.min.js"
  const MONETAG_ZONE_ID = ""; // optional: e.g. "1234567"

  let activeTimer = null;
  let pendingDownload = null;

  function clearActiveTimer() {
    if (activeTimer !== null) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function keepSlotClean() {
    const slot = document.getElementById(SLOT_ID);
    if (!slot) return;
    slot.querySelectorAll("iframe, script").forEach((el) => {
      if (!el.dataset || !el.dataset.keepAd) {
        el.remove();
      }
    });
  }

  function renderAdSlot() {
    const slot = document.getElementById(SLOT_ID);
    if (!slot) return;

    if (slot.querySelector('[data-monetag-mounted="true"]')) {
      return;
    }

    slot.innerHTML = "";

    // Option 1: Monetag Script / Zone (agar diya ho)
    if (MONETAG_SCRIPT_SRC && MONETAG_ZONE_ID) {
      const wrap = document.createElement("div");
      wrap.dataset.monetagMounted = "true";
      wrap.dataset.keepAd = "true";
      wrap.style.cssText = "width:100%;display:flex;justify-content:center;align-items:center;";

      const scriptEl = document.createElement("script");
      scriptEl.src = MONETAG_SCRIPT_SRC;
      scriptEl.async = true;
      scriptEl.dataset.zone = MONETAG_ZONE_ID;
      scriptEl.dataset.keepAd = "true";
      scriptEl.setAttribute("data-cfasync", "false");

      wrap.appendChild(scriptEl);
      slot.appendChild(wrap);
      return;
    }

    // Option 2: Monetag Direct Link CTA (sabse safe fallback)
    const link = document.createElement("a");
    link.href = MONETAG_DIRECT_LINK || "#";
    link.target = "_blank";
    link.rel = "noopener noreferrer nofollow";
    link.dataset.monetagMounted = "true";
    link.dataset.keepAd = "true";
    link.textContent = MONETAG_DIRECT_LINK
      ? "Open Sponsor Ad (Supports Free Tool)"
      : "Sponsor Slot Ready (Add Monetag Link)";
    link.style.cssText =
      "display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:8px;background:#111827;color:#ffffff;font-weight:700;text-decoration:none;font-size:13px;";

    if (!MONETAG_DIRECT_LINK) {
      link.addEventListener("click", (e) => e.preventDefault());
    }

    slot.appendChild(link);
  }

  function runPendingDownload() {
    const action = pendingDownload;
    pendingDownload = null;
    if (typeof action === "function") {
      action();
    }
  }

  function closeModal() {
    clearActiveTimer();
    const modal = document.getElementById(MODAL_ID);
    if (modal) {
      modal.style.display = "none";
    }
  }

  function finishCountdown() {
    clearActiveTimer();
    const countdownEl = document.getElementById(COUNTDOWN_ID);
    const btn = document.getElementById(DOWNLOAD_BTN_ID);

    if (countdownEl) {
      countdownEl.textContent = "Ready";
    }
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Download Now";
    }
  }

  function bindModalEvents() {
    const modal = document.getElementById(MODAL_ID);
    const btn = document.getElementById(DOWNLOAD_BTN_ID);

    if (btn && !btn.dataset.adGateBound) {
      btn.dataset.adGateBound = "true";
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        closeModal();
        runPendingDownload();
      });
    }

    if (modal && !modal.dataset.adGateBackdropBound) {
      modal.dataset.adGateBackdropBound = "true";
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          closeModal();
        }
      });
    }
  }

  function openDownloadWithAdGate(downloadAction, seconds = DEFAULT_SECONDS) {
    clearActiveTimer();
    keepSlotClean();
    bindModalEvents();

    pendingDownload = downloadAction;

    const modal = document.getElementById(MODAL_ID);
    const countdownEl = document.getElementById(COUNTDOWN_ID);
    const btn = document.getElementById(DOWNLOAD_BTN_ID);

    if (!modal || !btn) {
      runPendingDownload();
      return;
    }

    let remaining = Math.max(1, Number(seconds) || DEFAULT_SECONDS);

    modal.style.display = "flex";
    renderAdSlot();

    btn.disabled = true;
    btn.textContent = `Please wait (${remaining}s)`;
    if (countdownEl) {
      countdownEl.textContent = `${remaining}s`;
    }

    activeTimer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        finishCountdown();
        return;
      }
      if (countdownEl) {
        countdownEl.textContent = `${remaining}s`;
      }
      if (btn) {
        btn.textContent = `Please wait (${remaining}s)`;
      }
    }, 1000);
  }

  window.openDownloadWithAdGate = openDownloadWithAdGate;
  window.closeAdGateModal = closeModal;
})();
