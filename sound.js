/* Locally generated ambient sound and interface cues. Audio begins only after an explicit user gesture. */
(() => {
  'use strict';
  const STORE = 'night-signal-audio-v1';
  let context, master, ambient, enabled = false, scene = 'quiet', nodes = [];
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  function ensure() {
    if (!AudioContext) return false;
    if (context) return true;
    context = new AudioContext(); master = context.createGain(); master.gain.value = 0; master.connect(context.destination);
    ambient = context.createGain(); ambient.gain.value = .22; ambient.connect(master);
    // Soft, beating low tones and a filtered noise bed; all synthesized in-browser.
    [48, 48.7, 73.4].forEach((hz, i) => { const osc = context.createOscillator(), gain = context.createGain(), filter = context.createBiquadFilter(); osc.type = i === 2 ? 'sine' : 'triangle'; osc.frequency.value = hz; gain.gain.value = i === 2 ? .11 : .18; filter.type = 'lowpass'; filter.frequency.value = i === 2 ? 180 : 120; osc.connect(filter); filter.connect(gain); gain.connect(ambient); osc.start(); nodes.push(osc); });
    const length = context.sampleRate * 2, buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0); for (let i=0;i<length;i++) data[i] = (Math.random()*2-1)*.18;
    const noise = context.createBufferSource(), low = context.createBiquadFilter(), ng = context.createGain(); noise.buffer = buffer; noise.loop = true; low.type = 'lowpass'; low.frequency.value = 180; ng.gain.value = .12; noise.connect(low); low.connect(ng); ng.connect(ambient); noise.start(); nodes.push(noise);
    return true;
  }
  function start() { if (!ensure()) return; context.resume(); master.gain.cancelScheduledValues(context.currentTime); master.gain.setTargetAtTime(.42, context.currentTime, .7); setScene(scene); }
  function stop() { if (context) { master.gain.cancelScheduledValues(context.currentTime); master.gain.setTargetAtTime(0, context.currentTime, .2); } }
  function setScene(name) { scene = name || 'quiet'; if (!context) return; const base = scene === 'radio' ? [42,42.4,64] : scene === 'house' ? [52,52.8,78] : [48,48.7,73.4]; nodes.slice(0,3).forEach((osc,i)=>{ if (osc.frequency && base[i]) osc.frequency.setTargetAtTime(base[i],context.currentTime,.8); }); }
  function tone(freq, duration, type='sine', volume=.12) { if (!enabled || !ensure()) return; context.resume(); const osc=context.createOscillator(), gain=context.createGain(); osc.type=type; osc.frequency.setValueAtTime(freq,context.currentTime); gain.gain.setValueAtTime(.0001,context.currentTime); gain.gain.exponentialRampToValueAtTime(volume,context.currentTime+.015); gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration); osc.connect(gain); gain.connect(master); osc.start(); osc.stop(context.currentTime+duration+.03); }
  const sounds = { click:()=>tone(420,.055,'sine',.045), move:()=>{tone(105,.22,'triangle',.1);setTimeout(()=>tone(160,.12,'sine',.045),90)}, memory:()=>{tone(392,.35,'sine',.09);setTimeout(()=>tone(587,.55,'sine',.07),130)}, dread:()=>tone(58,.65,'sawtooth',.09), tune:()=>tone(760,.18,'sine',.06), answer:()=>{tone(220,.45,'triangle',.1);setTimeout(()=>tone(330,.55,'sine',.07),170)}, win:()=>{tone(330,.3,'sine',.08);setTimeout(()=>tone(494,.7,'sine',.08),180)} };
  function refreshButtons(){document.querySelectorAll('[data-sound-toggle],#sound-toggle').forEach(button=>{button.textContent=enabled?'SOUND ON':'SOUND OFF';button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'Turn sound off':'Turn generated ambient sound on';});}
  try { enabled=localStorage.getItem(STORE)==='true'; } catch (_) {}
  refreshButtons();
  document.addEventListener('click',event=>{const button=event.target.closest('[data-sound-toggle],#sound-toggle');if(button){enabled=!enabled;try{localStorage.setItem(STORE,String(enabled));}catch(_){}refreshButtons();enabled?start():stop();return;} if(event.target.closest('button,a,[role="button"]')) sounds.click();});
  window.NightAudio={setScene,play(name){(sounds[name]||sounds.click)();},get enabled(){return enabled;}};
  // Respect an earlier opt-in, but browsers will resume only after the next user gesture.
  if(enabled){document.addEventListener('pointerdown',function resume(){start();document.removeEventListener('pointerdown',resume);},{once:true});}
})();
