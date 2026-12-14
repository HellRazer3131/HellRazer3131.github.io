(() => {
  'use strict';

  const KEY = 'house-that-remembers-save-v1';
  const rooms = {
    hall: { name: 'The Entrance Hall', type: 'THE HOUSE / 12:04 AM', desc: 'The front door has no handle on this side. Dust lies everywhere except a narrow path leading upstairs. A family photograph hangs crookedly beside the stairs. On its back: 14-A, written in the same hand as your name.', options: ['The photograph is heavier than it should be.', 'You know the shape of this room. You have been trying not to.'], next: ['bedroom', 'kitchen'] },
    bedroom: { name: 'Your Childhood Room', type: 'UPSTAIRS / THE EAST WING', desc: 'The wallpaper is pale blue, though you remember green. A night-light glows in the socket. On the desk, a school drawing shows two children holding hands beneath a black sun.', options: ['Your name is written on the back of the drawing.', 'The second bed is made. It has never been slept in.'], next: ['hall', 'attic'] },
    kitchen: { name: 'The Kitchen', type: 'GROUND FLOOR / THE WARM ROOM', desc: 'A kettle cools on the stove. Two cups sit on the table; one is small enough for a child. An unplugged radio whispers 106.1 whenever the clock ticks backward.', options: ['Someone has scratched a height chart into the pantry door.', 'The second cup is still warm. You do not touch it.'], next: ['hall', 'cellar'] },
    attic: { name: 'The Attic', type: 'UPSTAIRS / UNDER THE ROOF', desc: 'The rafters bow like ribs. In a trunk you find birthday candles, a little red shoe, and a cassette labeled in your handwriting: “The night it rained.”', options: ['The tape begins with two children laughing.', 'You put the cassette back. The silence feels safer.'], next: ['bedroom', 'nursery'] },
    nursery: { name: 'The Room at the End', type: 'UPSTAIRS / NOT ON THE PLAN', desc: 'A narrow door has appeared where the wall used to be. Behind it, the smallest room in the house. The photograph on the dresser is no longer blurred.', options: ['You see your sibling’s face—and your own, older now.', 'The door closes by itself. You let it.'], next: ['attic', 'cellar'] },
    cellar: { name: 'The Cellar Stairs', type: 'BELOW THE HOUSE / THE NIGHT OF THE STORM', desc: 'Water marks stripe the stone wall. At the bottom, a red raincoat hangs from a nail. A radio beneath it crackles at 11:17. The house gives a long, wooden shudder. It is almost ready to show you.', options: ['The storm returns. You hear a child calling from the dark.', 'You turn away. The house keeps the door open for you.'], next: ['kitchen', 'nursery'] }
  };
  const initial = () => ({ room: 'hall', investigated: [], suppressed: [], log: [], ended: false, ending: '', lastChoice: '', started: false });
  let state = load();
  const $ = id => document.getElementById(id);
  const ui = { chapter: $('chapter-label'), save: $('save-status'), roomType: $('room-type'), roomName: $('room-name'), desc: $('scene-description'), time: $('time-label'), choices: $('memory-choice'), nav: $('navigation'), log: $('story-log'), count: $('memory-count'), fill: $('memory-fill'), status: $('memory-status'), photoStatus: $('photo-status'), photoFrame: $('photo-frame'), photoNote: $('photo-note'), notebook: $('notebook-entry'), kept: $('kept-count'), buried: $('buried-count'), modal: $('ending-modal'), start: $('start-screen') };

  function load() {
    try { const saved = JSON.parse(localStorage.getItem(KEY)); return saved && saved.version === 1 ? { ...initial(), ...saved.state } : initial(); }
    catch (_) { return initial(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ version: 1, state })); ui.save.textContent = 'AUTOSAVED'; }
    catch (_) { ui.save.textContent = 'NO SAVE'; }
  }
  function log(text, kind = '') {
    state.log.push({ text, kind });
    if (state.log.length > 12) state.log.shift();
    renderLog(); save();
  }
  function renderLog() {
    ui.log.replaceChildren();
    [...state.log].reverse().forEach((entry, index) => {
      const p = document.createElement('p'); p.className = `log-entry ${entry.kind || ''}`;
      const stamp = document.createElement('time'); stamp.textContent = `${String(12 + Math.floor(index / 3)).padStart(2, '0')}:${String((4 + index * 11) % 60).padStart(2, '0')}`;
      const text = document.createElement('span'); text.textContent = entry.text; p.append(stamp, text); ui.log.append(p);
    });
  }
  function choose(kind) {
    const room = rooms[state.room];
    if (state.investigated.includes(state.room) || state.suppressed.includes(state.room)) return;
    if (kind === 'investigate') {
      state.investigated.push(state.room);
      state.lastChoice = room.options[0];
      log(room.options[0], 'memory');
      state.notebook = `“${room.options[0]}”`;
      if (state.investigated.length === 2) log('The house has moved the stairs. You are certain they were on the other side.', 'ominous');
      if (state.investigated.length === 4) log('A second figure has appeared in every photograph. It is standing closer now.', 'ominous');
    } else {
      state.suppressed.push(state.room);
      state.lastChoice = room.options[1];
      log(room.options[1], 'buried');
      state.notebook = '“I do not need to know. I came here to leave.”';
      if (state.suppressed.length === 2) log('A door disappears behind you. The house is deciding what you are allowed to find.', 'ominous');
    }
    render(); save();
    if (state.investigated.length + state.suppressed.length >= 5) setTimeout(showFinalChoice, 250);
  }
  function move(id) {
    if (state.ended || !rooms[id]) return;
    state.room = id;
    const room = rooms[id];
    const altered = state.investigated.length >= 2;
    ui.desc.textContent = altered ? `${room.desc} ${state.investigated.length >= 4 ? 'The walls have shifted again. The way back is narrower.' : 'The hallway behind you seems longer than before.'}` : room.desc;
    render(); save();
  }
  function render() {
    const room = rooms[state.room] || rooms.hall;
    const total = state.investigated.length + state.suppressed.length;
    ui.chapter.textContent = total >= 5 ? 'THE LAST ROOM' : `MEMORY ${String(total + 1).padStart(2, '0')} / 05`;
    ui.roomType.textContent = room.type;
    ui.roomName.textContent = room.name;
    ui.desc.textContent = room.desc;
    ui.time.textContent = `${String(12 + Math.floor(total / 2)).padStart(2, '0')}:${String((4 + total * 13) % 60).padStart(2, '0')} AM`;
    ui.choices.replaceChildren();
    const done = state.investigated.includes(state.room) || state.suppressed.includes(state.room);
    const investigate = document.createElement('button'); investigate.type = 'button'; investigate.className = 'memory-investigate'; investigate.disabled = done || state.ended; investigate.innerHTML = '<strong>INVESTIGATE THE MEMORY</strong><span>Stay with what the room is showing you.</span>';
    investigate.addEventListener('click', () => choose('investigate'));
    const suppress = document.createElement('button'); suppress.type = 'button'; suppress.className = 'memory-suppress'; suppress.disabled = done || state.ended; suppress.innerHTML = '<strong>SUPPRESS THE MEMORY</strong><span>Look away. Let the house keep it.</span>';
    suppress.addEventListener('click', () => choose('suppress'));
    ui.choices.append(investigate, suppress);
    if (done) { const note = document.createElement('p'); note.className = 'room-complete'; note.textContent = state.investigated.includes(state.room) ? 'You have already looked.' : 'You chose not to remember.'; ui.choices.append(note); }
    ui.nav.replaceChildren();
    room.next.forEach(id => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'nav-button'; b.textContent = `GO TO ${rooms[id].name.toUpperCase()}  ›`; b.addEventListener('click', () => move(id)); ui.nav.append(b);
    });
    const remembered = state.investigated.length;
    ui.count.textContent = `${String(remembered).padStart(2, '0')} / 05`;
    ui.fill.style.width = `${Math.min(100, remembered * 20)}%`;
    ui.kept.textContent = remembered; ui.buried.textContent = state.suppressed.length;
    ui.status.textContent = remembered >= 4 ? 'The house is rebuilding the night you lost.' : remembered >= 2 ? 'The rooms are changing. Something is coming back.' : 'The rooms are waiting. You can look—or look away.';
    ui.photoStatus.textContent = remembered >= 3 ? 'CHANGING' : 'UNCHANGED';
    ui.photoFrame.classList.toggle('changed', remembered >= 2);
    ui.photoNote.textContent = remembered >= 4 ? 'There were two children. You came back alone.' : remembered >= 2 ? 'A second child is emerging from the blur. They are holding your hand.' : 'There is a child beside you. The sun has washed out their face.';
    $('photo-caption').textContent = remembered >= 3 ? 'The night the river rose.' : 'Summer, before the house was sold.';
    $('art-picture').classList.toggle('revealed', remembered >= 2);
    ui.notebook.textContent = state.notebook || '“I came here to sort out the estate. I don\'t remember this hallway.”';
    $('scene-card').classList.toggle('dread', remembered >= 4);
    renderLog();
    if (state.ended) { ui.choices.replaceChildren(); ui.nav.replaceChildren(); }
  }
  function showFinalChoice() {
    if (state.ended || ui.modal.open) return;
    $('ending-eyebrow').textContent = 'THE HOUSE REMEMBERS';
    $('ending-title').textContent = 'The night comes back.';
    $('ending-copy').textContent = 'Rain on the stairs. Your sibling’s hand in yours. You were children, alone in this house during the flood. You let go to reach the door—and came back after the water had taken them. As the memory settles, the dead radio speaks in your sibling’s voice: “Greyhaven. 106.1. The library opens when the shadow reaches the water.” The house is not keeping you in. It is the shape your guilt made around the place you left them.';
    const actions = $('ending-actions'); actions.replaceChildren();
    const face = document.createElement('button'); face.textContent = 'GO DOWN TO THEM'; face.addEventListener('click', () => finish(true));
    const leave = document.createElement('button'); leave.textContent = 'LEAVE THE HOUSE'; leave.addEventListener('click', () => finish(false));
    actions.append(face, leave); ui.modal.showModal();
  }
  function finish(reconcile) {
    state.ended = true; state.ending = reconcile ? 'reconciled' : 'left'; save(); ui.modal.close();
    $('ending-eyebrow').textContent = reconcile ? 'ENDING / WHAT YOU CARRY' : 'ENDING / WHAT YOU LEAVE';
    $('ending-title').textContent = reconcile ? 'You say their name.' : 'The door opens.';
    $('ending-copy').textContent = reconcile
      ? 'You descend into the water and take the small hand you let go of. The house exhales. At dawn, the rooms are only rooms. You leave with the memory—not forgiven, not forgotten, but finally yours. The radio in the kitchen gives one last burst of static: “Greyhaven. 106.1.”'
      : 'You step outside without looking back. By morning, the house is gone from the hill. In your pocket, the old photograph is warm. Behind you, someone calls your name through a radio that was never plugged in: “Greyhaven. 106.1.”';
    window.NightSignalChronicle?.complete('house', reconcile ? 'You faced the flood and took your sibling’s hand; the radio directed you to Greyhaven at 106.1.' : 'You left the house, but your sibling’s voice followed you on the radio to Greyhaven.');
    const actions = $('ending-actions'); actions.replaceChildren();
    const again = document.createElement('button'); again.textContent = 'PLAY AGAIN'; again.addEventListener('click', restart); actions.append(again); ui.modal.showModal(); render();
    const next = document.createElement('button'); next.textContent = 'FOLLOW THE SIGNAL →'; next.addEventListener('click', () => { location.href = 'TheGodInTheRadio.html'; }); actions.append(next); ui.modal.showModal(); render();
  }
  function beginGame() { state.started = true; save(); ui.start.close(); }
  function restart() { localStorage.removeItem(KEY); state = initial(); if (ui.modal.open) ui.modal.close(); render(); save(); ui.start.showModal(); }
  $('restart-button').addEventListener('click', () => { if (window.confirm('Start over and erase this house’s memory?')) restart(); });
  $('begin-game').addEventListener('click', beginGame);
  ui.start.addEventListener('cancel', event => event.preventDefault());
  $('clear-record').addEventListener('click', () => { state.log = []; renderLog(); save(); });
  $('modal-close').addEventListener('click', () => { if (!state.ended) ui.modal.close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && ui.modal.open && !state.ended) ui.modal.close(); });
  if (!state.log.length) state.log.push({ text: 'The key turns. The house opens the door before you touch it.', kind: '' });
  render(); save();
  if (state.ended && !window.NightSignalChronicle?.snapshot().house) window.NightSignalChronicle?.complete('house', state.ending === 'reconciled' ? 'You faced the flood and took your sibling’s hand; the radio directed you to Greyhaven at 106.1.' : 'You left the house, but your sibling’s voice followed you on the radio to Greyhaven.');
  if (!state.started && state.room === 'hall' && !state.investigated.length && !state.suppressed.length && !state.ended) ui.start.showModal();
})();
