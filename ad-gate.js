(() => {
  const DIRECT_LINK = "https://uplcm.com/4/12573583";
  let timerId = null;
  let activeCallback = null;

  function cleanup() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  window.openDownloadWithAdGate = function openDownloadWithAdGate(onComplete, seconds = 5) {
    const modal = document.getElementById("adGateModal");
    const countdownEl = document.getElementById("adGateCountdown");
    const adSlot = document.getElementById("adSlotContainer");
    const btn = document.getElementById("adGateDownloadBtn");

    if (!modal || !countdownEl || !btn) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    cleanup();
    activeCallback = onComplete;

    let remaining = Math.max(1, Number(seconds) || 5);
    modal.style.display = "flex";
    btn.disabled = true;
    btn.textContent = `Please wait (${remaining}s)`;
    countdownEl.textContent = `${remaining}s`;

    if (adSlot) {
      adSlot.innerHTML = `<a href="${DIRECT_LINK}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;font-weight:700;text-decoration:underline;">Open Sponsor Link</a>`;
    }

    btn.onclick = () => {
      if (btn.disabled) return;
      cleanup();
      modal.style.display = "none";
      const cb = activeCallback;
      activeCallback = null;
      if (typeof cb === "function") cb();
    };

    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        countdownEl.textContent = `${remaining}s`;
        btn.textContent = `Please wait (${remaining}s)`;
      } else {
        cleanup();
        countdownEl.textContent = "Ready";
        btn.disabled = false;
        btn.textContent = "Download Now";
      }
    }, 1000);
  };
})();
