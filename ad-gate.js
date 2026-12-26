(function () {
  function createModal() {
    if (document.getElementById("adGateModal")) return;

    const div = document.createElement("div");
    div.innerHTML = `
      <div id="adGateModal" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:9999; align-items:center; justify-content:center; padding:16px;">
        <div style="background:#fff; border-radius:12px; max-width:420px; width:100%; padding:20px; text-align:center;">
          <h3 style="margin:0 0 10px;">Advertisement</h3>
          <div id="adSlotContainer" style="min-height:160px; border:1px dashed #cbd5e1; border-radius:8px; display:flex; align-items:center; justify-content:center; margin-bottom:12px;">
            <span style="color:#6b7280; font-size:13px;">Yahan apna Ad code aayega</span>
          </div>
          <p id="adTimerText" style="margin:0 0 12px; font-weight:700;">5 seconds...</p>
          <button id="confirmDownloadBtn" disabled style="padding:10px 18px; border:0; border-radius:8px; background:#059669; color:#fff; font-weight:700; cursor:pointer;">Download Now</button>
          <button id="closeAdModalBtn" style="margin-left:8px; padding:10px 14px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer;">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(div.firstElementChild);

    let onDownload = null;
    let timer = null;

    const modal = document.getElementById("adGateModal");
    const btn = document.getElementById("confirmDownloadBtn");
    const cancelBtn = document.getElementById("closeAdModalBtn");
    const text = document.getElementById("adTimerText");

    function close() {
      clearInterval(timer);
      onDownload = null;
      modal.style.display = "none";
    }

    btn.onclick = () => {
      const fn = onDownload;
      close();
      if (fn) fn();
    };
    cancelBtn.onclick = close;

    window.openDownloadWithAdGate = function (fn, sec = 5) {
      onDownload = fn;
      clearInterval(timer);
      let left = sec;
      btn.disabled = true;
      text.textContent = `Download ${left}s mein shuru hoga...`;
      modal.style.display = "flex";

      timer = setInterval(() => {
        left--;
        if (left <= 0) {
          clearInterval(timer);
          text.textContent = "Ab Download Now dabayein.";
          btn.disabled = false;
        } else {
          text.textContent = `Download ${left}s mein shuru hoga...`;
        }
      }, 1000);
    };
  }

  document.addEventListener("DOMContentLoaded", createModal);
})();