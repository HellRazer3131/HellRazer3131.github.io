/* Optional, synthesized ambient audio for the games. No external audio files needed. */
(() => {
  const button = document.getElementById('sound-toggle');
  if (!button) return;

  const STORAGE_KEY = 'hellrazer-games-sound-enabled';
  let context;
  let master;
  let oscillators = [];
  let enabled = false;

  function updateButton() {
    button.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Turn ambient sound off' : 'Turn ambient sound on';
  }

  function startSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);

      // A quiet, slowly shifting low drone with a soft upper harmonic.
      [55, 55.7, 82.4].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = index === 2 ? 'sine' : 'triangle';
        oscillator.frequency.value = frequency;
        gain.gain.value = index === 2 ? 0.12 : 0.24;
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start();
        oscillators.push(oscillator);
      });

      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 2.2;
      lfo.connect(lfoGain);
      lfoGain.connect(oscillators[0].frequency);
      lfo.start();
      oscillators.push(lfo);
    }

    context.resume();
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0.035, context.currentTime, 0.8);
  }

  function stopSound() {
    if (!context || !master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0, context.currentTime, 0.18);
  }

  try {
    enabled = localStorage.getItem(STORAGE_KEY) === 'true';
  } catch (_) {
    enabled = false;
  }
  updateButton();
  if (enabled) startSound();

  button.addEventListener('click', () => {
    enabled = !enabled;
    updateButton();
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch (_) {
      // Sound still works when storage is unavailable.
    }
    enabled ? startSound() : stopSound();
  });
})();
