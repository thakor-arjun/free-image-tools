(() => {
  const DEFAULT_SECONDS = 5;
  const MODAL_ID = "adGateModal";
  const SLOT_ID = "adSlotContainer";
  const COUNTDOWN_ID = "adGateCountdown";
  const DOWNLOAD_BTN_ID = "adGateDownloadBtn";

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

    // Fallback if modal markup is not present on a page
    if (!modal || !btn) {
      runPendingDownload();
      return;
    }

    let remaining = Math.max(1, Number(seconds) || DEFAULT_SECONDS);

    modal.style.display = "flex";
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
