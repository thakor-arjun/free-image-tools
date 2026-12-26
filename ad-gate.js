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
    // Duplicate script injection avoid karne ke liye slot ke andar naye <script> tags na daalein
    slot.querySelectorAll("script").forEach((el) => el.remove());
  }

  function setModalVisible(visible) {
    const modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    modal.classList.toggle("open", visible);
    modal.setAttribute("aria-hidden", String(!visible));
  }

  function triggerDownload(action) {
    if (typeof action === "function") {
      action();
    } else if (typeof action === "string" && action) {
      const a = document.createElement("a");
      a.href = action;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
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

  function openDownloadWithAdGate(downloadAction, seconds = DEFAULT_SECONDS) {
    clearActiveTimer();
    keepSlotClean();

    pendingDownload = downloadAction;
    let remaining = Math.max(1, Number(seconds) || DEFAULT_SECONDS);

    const countdownEl = document.getElementById(COUNTDOWN_ID);
    const btn = document.getElementById(DOWNLOAD_BTN_ID);

    if (btn) {
      btn.disabled = true;
      btn.textContent = `Please wait (${remaining}s)`;
    }
    if (countdownEl) {
      countdownEl.textContent = `${remaining}s`;
    }

    setModalVisible(true);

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

  function closeAdGate() {
    clearActiveTimer();
    pendingDownload = null;
    setModalVisible(false);
  }

  document.addEventListener("DOMContentLoaded", () => {
    keepSlotClean();

    const btn = document.getElementById(DOWNLOAD_BTN_ID);
    if (btn) {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        const action = pendingDownload;
        closeAdGate();
        triggerDownload(action);
      });
    }

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-ad-gate]")) {
        closeAdGate();
      }
    });
  });

  window.openDownloadWithAdGate = openDownloadWithAdGate;
  window.closeAdGate = closeAdGate;
})();
