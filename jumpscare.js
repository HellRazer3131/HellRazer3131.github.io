(() => {
  'use strict';

  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  if (!modal || !title) return;

  let played = false;
  const observer = new MutationObserver(() => {
    if (played || title.textContent.trim() !== 'A new tenant arrived.') return;
    played = true;

    const scare = document.createElement('div');
    scare.className = 'jumpscare';
    scare.setAttribute('role', 'status');
    scare.setAttribute('aria-label', 'The other tenant has found you.');
    scare.innerHTML = '<div class="jumpscare-face" aria-hidden="true"><i></i><i></i><b></b></div><strong>IT FOUND YOU</strong>';
    modal.append(scare);

    window.setTimeout(() => scare.remove(), 1500);
  });

  observer.observe(title, { childList: true, characterData: true, subtree: true });
})();
