// The Last Tenant already loads this file. Keep its audio implementation shared so
// the existing SOUND OFF control also works without external audio assets.
(() => {
  const load = () => {
    if (window.HellRazerAudio) return;
    const script = document.createElement('script');
    script.src = 'audio.js';
    document.head.appendChild(script);
  };
  load();
})();
