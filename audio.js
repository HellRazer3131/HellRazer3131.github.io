/* Shared procedural audio for the games. No external assets or downloads are required. */
(() => {
  'use strict';

  const STORAGE_KEY = 'hellrazer-sound-enabled';
  let enabled = localStorage.getItem(STORAGE_KEY) !== 'off';
  let context;
  let master;
  let ambient;
  let ambientGain;

  function start() {
    if (!enabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    if (!ambient) {
      ambient = context.createOscillator();
      ambientGain = context.createGain();
      ambient.type = 'sine';
      ambient.frequency.value = 48;
      ambientGain.gain.value = 0.012;
      ambient.connect(ambientGain).connect(master);
      ambient.start();
    }
  }

  function tone(frequency, duration = 0.08, type = 'sine', volume = 0.08) {
    if (!enabled) return;
    start();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    if (ambientGain && context) ambientGain.gain.setTargetAtTime(enabled ? 0.012 : 0, context.currentTime, 0.04);
    updateButton();
  }

  function updateButton() {
    const button = document.querySelector('[data-sound-control]');
    if (button) {
      button.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
      button.setAttribute('aria-pressed', String(enabled));
    }
  }

  function addControl() {
    const existing = document.getElementById('sound-toggle');
    if (existing) {
      existing.addEventListener('click', () => setEnabled(!enabled), { once: false });
      existing.dataset.soundControl = 'true';
      updateButton();
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.soundControl = 'true';
    button.className = 'quiet-button';
    button.title = 'Toggle game sound';
    button.addEventListener('click', () => setEnabled(!enabled));
    document.querySelector('.topbar')?.append(button);
    updateButton();
  }

  document.addEventListener('pointerdown', event => {
    start();
    if (event.target.closest('button, a, input[type="range"]')) tone(180, 0.045, 'triangle', 0.035);
  }, { passive: true });
  document.addEventListener('click', event => {
    const text = (event.target.textContent || '').toLowerCase();
    if (/listen|power on|trust|leave|investigate|suppress|remember|open|go to|start over|play again/.test(text)) tone(260, 0.07, 'triangle', 0.05);
    if (/ending|lose|new tenant|signal outlives/.test(text)) tone(90, 0.35, 'sawtooth', 0.07);
  }, true);
  document.addEventListener('input', () => tone(120 + Math.random() * 80, 0.025, 'sine', 0.025), { passive: true });
  window.addEventListener('DOMContentLoaded', addControl);
  if (document.readyState !== 'loading') addControl();
  window.HellRazerAudio = { start, tone, setEnabled };
})();
