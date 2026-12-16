(() => {
  'use strict';

  const SAVE_KEY = 'last-tenant-save-v2';
  const rules = [
    { title: 'Never look through the peephole.', description: 'The door may remember your eye.', hint: 'The peephole looks wet in the dark.', good: 'You kept your eye from the door. Something on the other side exhales.', bad: 'An eye blinks back. It is your eye, but much older.', violation: 'You looked through the peephole.' },
    { title: 'Answer every phone call.', description: 'Silence makes the caller impatient.', hint: 'The phone rings twice. Then waits.', good: 'You answer. Your own voice says: “You still have time.”', bad: 'The caller stops speaking. Then your apartment phone rings from inside the wall.', violation: 'You let the phone ring unanswered.' },
    { title: 'Keep the lights off.', description: 'What is visible may notice you.', hint: 'The switch is warm, though the bulb is cold.', good: 'You leave the lights off. A shape passes across the window.', bad: 'The room lights up. The shape outside stops moving.', violation: 'You turned on the lights.' },
    { title: 'Leave food outside the door.', description: 'Do not bring the plate back inside.', hint: 'There is a chipped plate under the sink.', good: 'You leave the plate in the hall. In the morning, it is clean.', bad: 'The plate remains untouched. Something scratches the door from the hallway.', violation: 'You did not leave food outside.' }
  ];

  const rooms = {
    apartment: { name: 'Apartment 14-A', type: 'THE RESIDENTIAL WING', desc: 'A one-room apartment with a view of the neighboring wall. The wallpaper lifts in a corner near the bed. A damp line on the wall is exactly the height of a child. The door is locked from the inside, though you do not remember locking it.', exits: ['hall'], art: 'room' },
    hall: { name: 'Fourteenth-floor hallway', type: 'THE RESIDENTIAL WING', desc: 'A narrow corridor runs beneath weak amber bulbs. Identical doors line the walls. At the far end, the elevator indicator glows on a floor that does not exist.', exits: ['apartment', 'stairs', 'elevator'], art: 'hall' },
    stairs: { name: 'Stairwell', type: 'EMERGENCY EXIT', desc: 'The concrete stairs spiral down into darkness. The handrail is worn smooth, as if thousands of hands have gripped it while climbing up. No one seems to have walked down.', exits: ['hall', 'laundry', 'basement'], art: 'stairs' },
    elevator: { name: 'The elevator', type: 'BUILDING TRANSPORT', desc: 'The brass panel has five buttons. A sixth button has been scratched into the metal by hand. It is warm to the touch.', exits: ['hall'], art: 'elevator' },
    laundry: { name: 'Laundry room', type: 'LOWER LEVEL', desc: 'A single fluorescent tube flickers over the machines. One washer turns slowly, though its unplugged cord lies coiled on the floor.', exits: ['stairs', 'basement'], art: 'laundry' },
    basement: { name: 'Basement records', type: 'RESTRICTED ACCESS', desc: 'The basement smells of wet paper. Rows of mailboxes have been removed from the wall, leaving pale rectangles. A desk lamp burns without a cord. Beneath the tenant ledger, a card is stamped NO. 19 / GREYHAVEN.', exits: ['stairs', 'laundry'], art: 'basement' },
    original: { name: 'Apartment 14-A (again)', type: 'A FLOOR THAT WASN’T THERE', desc: 'The door opens on a copy of your apartment, but the furniture is arranged for someone smaller. A family photograph rests face down on the table.', exits: ['elevator'], art: 'original' }
  };

  const initial = () => ({ night: 1, room: 'apartment', distance: 8, memory: 0, evidence: { ledger: false, photograph: false, key: false }, ruleDone: false, ruleViolated: false, actionFlags: {}, log: [], notebook: '“I should write down the rules before I forget them.”', won: false, started: false });
  let state = load();
  const $ = id => document.getElementById(id);
  const ui = { night: $('night-label'), apartment: $('apartment-number'), doorNumber: $('art-door-number'), locType: $('location-type'), locName: $('location-name'), desc: $('scene-description'), time: $('time-label'), actions: $('actions'), nav: $('navigation'), ruleTitle: $('rule-title'), ruleDesc: $('rule-description'), ruleStatus: $('rule-status'), ruleHint: $('rule-hint'), ruleFill: $('rule-progress-fill'), distance: $('resident-distance'), residentFill: $('resident-fill'), residentNote: $('resident-note'), evidence: $('evidence-list'), notebook: $('notebook-entry'), log: $('story-log'), shadow: $('art-shadow'), scene: $('scene-card'), modal: $('modal'), start: $('tenant-start-screen') };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (saved && saved.version === 2) {
        const restored = { ...initial(), ...saved.state };
        if (restored.started === undefined) {
          restored.started = restored.night > 1 || restored.memory > 0 || restored.won || restored.room !== 'apartment' || restored.ruleDone || restored.ruleViolated || Object.keys(restored.actionFlags || {}).length > 0 || Object.values(restored.evidence || {}).some(Boolean);
        }
        return restored;
      }
    }
    catch (_) { return initial(); }
    return initial();
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 2, state })); $('save-status').textContent = 'AUTOSAVED'; }
    catch (_) { $('save-status').textContent = 'NO SAVE'; }
  }
  function log(text, kind = '') {
    const stamp = `${String(11 + (state.log.length % 8)).padStart(2, '0')}:${String((47 + state.log.length * 7) % 60).padStart(2, '0')}`;
    state.log.push({ text, kind, stamp }); if (state.log.length > 30) state.log.shift(); renderLog(); save();
  }
  function renderLog() {
    ui.log.replaceChildren();
    [...state.log].reverse().slice(0, 9).forEach(item => {
      const p = document.createElement('p'); p.className = `log-entry ${item.kind || ''}`;
      const time = document.createElement('time'); time.textContent = item.stamp;
      const span = document.createElement('span'); span.textContent = item.text;
      p.append(time, span); ui.log.append(p);
    });
  }
  function button(label, detail, icon, fn, disabled = false) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'action-button'; b.disabled = disabled;
    const strong = document.createElement('strong'); strong.textContent = label;
    const small = document.createElement('span'); small.textContent = detail;
    const mark = document.createElement('i'); mark.className = 'action-icon'; mark.textContent = icon;
    b.append(strong, small, mark); b.addEventListener('click', fn); ui.actions.append(b);
  }
  function moveButton(id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nav-button'; b.innerHTML = `GO TO <span>›</span> ${rooms[id].name.toUpperCase()}`;
    b.addEventListener('click', () => move(id)); ui.nav.append(b);
  }
  function setEvidence(key, label) {
    if (state.evidence[key]) { log(`You already took the ${label.toLowerCase()}.`); return false; }
    state.evidence[key] = true; state.memory++;
    log(`Memory recovered: ${label}. The memory feels borrowed.`, 'memory');
    state.notebook = `“${label}. I remember this now. I think.”`;
    showModal('A MEMORY RETURNS', label, evidenceCopy[key], [{ label: 'CLOSE', action: closeModal }]);
    return true;
  }
  const evidenceCopy = {
    ledger: 'Your name appears in the tenant ledger. The move-in date is nineteen years ago. Beside it: NO. 19, GREYHAVEN. Every year after that has been crossed out in your own handwriting.',
    photograph: 'The photograph shows you as a child beside a younger sibling in a red raincoat. The back is marked 11:17 and 106.1. In the dark window, the shape from the hallway stands behind you.',
    key: 'A brass key, worn smooth. The tag reads 14-A. On the back, someone has scratched: “You were never the new tenant. Find the house at No. 19.”'
  };
  function showModal(eyebrow, title, copy, choices) {
    $('modal-eyebrow').textContent = eyebrow; $('modal-title').textContent = title; $('modal-copy').textContent = copy;
    const wrap = $('modal-actions'); wrap.replaceChildren();
    choices.forEach(choice => { const b = document.createElement('button'); b.textContent = choice.label; b.addEventListener('click', choice.action); wrap.append(b); });
    if (!ui.modal.open) ui.modal.showModal();
  }
  function closeModal() { if (ui.modal.open) ui.modal.close(); }
  function violate(text) {
    if (state.ruleViolated) { log(text); return; }
    state.ruleViolated = true; state.distance = Math.max(0, state.distance - 2);
    log(`${text} The other tenant moves closer.`, 'ominous');
    ui.scene.classList.remove('shake'); void ui.scene.offsetWidth; ui.scene.classList.add('shake');
    if (state.distance === 0) setTimeout(() => lose(), 500);
  }
  function obey(text) {
    if (state.ruleDone) { log(text); return; }
    state.ruleDone = true; state.distance = Math.min(8, state.distance + 1);
    log(text, 'memory'); state.notebook = `“I followed the rule. The thing in the hall moved away.”`;
  }
  function tickDread(text) {
    state.distance = Math.max(0, state.distance - 1); log(text, 'ominous');
    if (state.distance === 0) setTimeout(() => lose(), 500);
  }
  function act(id) {
    const room = state.room;
    if (id === 'sleep') { sleep(); return; }
    if (id === 'peek') {
      if (state.night === 1 && !state.ruleViolated) violate(rules[(state.night - 1) % 4].violation);
      log('The hall is empty. In the glass, your reflection keeps looking after you turn away.', 'ominous'); state.actionFlags.peek = true;
    } else if (id === 'phone') {
      state.actionFlags.phone = true;
      if (state.night === 2 && !state.ruleDone) obey('You answered. A familiar voice says: “Find the photograph.”');
      else log(state.night > 2 ? 'The caller says your name, then the name of the sibling you cannot remember.' : 'The phone rings once. When you lift it, someone is breathing in time with you.');
      if (state.night === 1) log('The phone is not connected to a wall.');
    } else if (id === 'light') {
      state.actionFlags.lights = !state.actionFlags.lights;
      if (state.night === 3 && state.actionFlags.lights && !state.ruleDone) violate(rules[2].violation);
      else if (state.night === 3 && !state.actionFlags.lights) obey('You leave the lights off. A shape passes across the window.');
      else log(state.actionFlags.lights ? 'The light reveals a second shadow beside your own.' : 'The room sinks into darkness. Something in the wall stops scratching.');
    } else if (id === 'food') {
      state.actionFlags.food = true;
      if (state.night === 4 && !state.ruleDone) obey('You leave the plate outside. From the hall, something whispers “thank you.”');
      else log('You set the chipped plate outside the door. By the time you look again, it is clean.');
    } else if (id === 'bed') {
      if (!state.ruleDone && !state.ruleViolated) {
        violate('You are going to sleep without following tonight’s rule.');
        if (state.distance === 0) return;
      }
      sleep();
    } else if (id === 'door') {
      if (room === 'apartment') {
        if (state.night === 4 && !state.actionFlags.food) violate('You left the food inside.');
        state.actionFlags.door = true; move('hall');
      } else log('The apartment door is far behind you. You hear it open, but do not turn around.');
    } else if (id === 'ledger') {
      if (setEvidence('ledger', 'The tenant ledger')) state.notebook = '“Nineteen years. I have been here nineteen years.”';
    } else if (id === 'photo') {
      if (setEvidence('photograph', 'The family photograph')) state.notebook = '“My sibling was real. They were trying to reach me.”';
    } else if (id === 'key') {
      if (setEvidence('key', 'The original key')) state.notebook = '“I was never the new tenant. I need to remember why I stayed.”';
    } else if (id === 'washer') {
      log('The washer turns. Through its round glass you see a hallway, and someone standing at the far end.');
      if (!state.actionFlags.washer) { state.actionFlags.washer = true; state.memory++; }
    } else if (id === 'listen') {
      log('A child counts to nineteen behind the wall. On the twentieth number, the building goes quiet.', 'ominous');
      if (!state.actionFlags.listen) { state.actionFlags.listen = true; state.memory++; }
    } else if (id === 'panel') {
      if (state.evidence.key && state.evidence.ledger && state.evidence.photograph) {
        showModal('THE UNLISTED FLOOR', 'The elevator knows your name.', 'The brass key fits the scratched button. The elevator descends, though the indicator climbs. What do you want to do?', [
          { label: 'LEAVE ALONE', action: () => { closeModal(); win(false); } },
          { label: 'CALL FOR YOUR SIBLING', action: () => { closeModal(); win(true); } }
        ]);
      } else {
        log('The hidden button does not move. You need to remember why this floor matters.');
        tickDread('A slow footstep comes from inside the elevator.');
      }
    } else if (id === 'elevator') {
      log('You press the lobby button. The doors open on the same hallway.');
      if (!state.actionFlags.elevator) { state.actionFlags.elevator = true; state.memory++; }
      move('hall');
    }
    render(); save();
    if (state.won && !window.NightSignalChronicle?.snapshot().tenant) window.NightSignalChronicle?.complete('tenant', 'The apartment ledger and brass key point to No. 19 in Greyhaven.');
  }
  function actionsForRoom() {
    const room = state.room;
    if (room === 'apartment') {
      button('Look through the peephole', 'Check whether the hallway is empty', '◉', () => act('peek'));
      button('Answer the phone', 'The line is ringing', '⌁', () => act('phone'));
      button(state.actionFlags.lights ? 'Turn the lights off' : 'Turn the lights on', 'The switch is beside the door', '✳', () => act('light'));
      button(state.actionFlags.food ? 'Plate is in the hall' : 'Leave food outside', 'A chipped plate waits by the sink', '◌', () => act('food'), state.actionFlags.food);
      button('Inspect the wall', 'Something moves inside the plaster', '⋮', () => act('listen'));
      button('Go to sleep', 'The room changes when you wake', '⌁', () => act('bed'));
      button('Open the apartment door', 'Step into the fourteenth-floor hall', '↗', () => act('door'));
    } else if (room === 'hall') {
      button('Inspect the wall', 'Movement comes from apartment 14-A', '⋮', () => act('listen'));
      button('Check the elevator', 'The indicator is showing an impossible floor', '↕', () => act('elevator'));
      button('Look through 14-A', 'The key turns from this side too', '⌂', () => move('apartment'));
    } else if (room === 'stairs') {
      button('Look down the stairwell', 'A light is moving below', '↓', () => { log('The light stops when you stop. You take the stairs back up.'); tickDread('The stairwell repeats the same landing.'); });
      button('Go to sleep', 'You cannot sleep here', '⌁', () => log('You close your eyes. The building says your name.'));
    } else if (room === 'elevator') {
      button('Press the lobby button', 'Return to the residential floor', '↓', () => act('elevator'));
      button('Press the scratched button', 'A floor has been added to the panel', '▣', () => act('panel'));
      button('Read the panel', 'The scratched number looks familiar', '⌕', () => { log('Under the scratches: 14-A. Your handwriting.'); if (!state.actionFlags.panelRead) { state.actionFlags.panelRead = true; state.memory++; } });
    } else if (room === 'laundry') {
      button('Watch the washing machine', 'It has been running for years', '◉', () => act('washer'));
      button('Search the lost-property shelf', 'A small brass key might fit your door', '⌕', () => setEvidence('key', 'The original key'));
    } else if (room === 'basement') {
      button('Read the tenant ledger', 'The book is open to a familiar name', '▤', () => setEvidence('ledger', 'The tenant ledger'));
      button('Search the filing cabinet', 'A family photograph is wedged inside', '▧', () => setEvidence('photograph', 'The family photograph'));
      button('Read the wall', 'Names have been scratched into the plaster', '⌕', () => { log('Your name is here, written over and over. The oldest one is nineteen years old.'); if (!state.actionFlags.names) { state.actionFlags.names = true; state.memory++; } });
    } else if (room === 'original') {
      button('Look at the family photograph', 'Your sibling is looking directly at you', '▧', () => setEvidence('photograph', 'The family photograph'));
      button('Take the original key', 'The key has your initials', '⌕', () => setEvidence('key', 'The original key'));
    }
  }
  function move(id) {
    const current = rooms[state.room];
    if (!current.exits.includes(id)) return;
    if (state.room === 'apartment' && id === 'hall' && state.night === 4 && !state.actionFlags.food && !state.ruleViolated) violate(rules[3].violation);
    if (state.room === 'elevator' && id === 'original') { state.room = id; log('The elevator opens onto the apartment you have been trying to forget.', 'memory'); }
    else if (state.room === 'hall' && id === 'elevator' && state.evidence.key && state.evidence.ledger && state.evidence.photograph) { state.room = 'elevator'; log('The elevator panel recognizes the key in your pocket.'); }
    else state.room = id;
    if ((id === 'basement' || id === 'laundry') && !state.actionFlags.lowerLevel) { state.actionFlags.lowerLevel = true; log('A bell rings somewhere far above you. The resident is moving toward you.', 'ominous'); }
    render(); save();
  }
  function sleep() {
    if (state.night >= 7) { log('There is no more night left to spend.'); return; }
    state.night++;
    state.room = 'apartment'; state.distance = Math.max(1, state.distance - (state.ruleViolated ? 1 : 0));
    state.ruleDone = false; state.ruleViolated = false; state.actionFlags = {}; state.actionFlags.lights = false;
    const line = [
      'You wake in a different apartment. The number on the door is almost familiar.',
      'A phone rings somewhere in the walls. You wake before it stops.',
      'The light switch is down. You do not remember touching it.',
      'You wake to the smell of something warm outside your door.',
      'The apartment is your childhood bedroom, arranged as if you never left.',
      'A voice from the hallway calls you by your childhood name.',
      'The building is holding its breath. This is the last night.'
    ][Math.min(state.night - 2, 6)];
    state.notebook = state.night > 4 ? '“I have always lived here. I have always been trying to leave.”' : state.notebook;
    log(line, 'memory');
    if (state.night === 5 && !state.evidence.photograph) log('You hear your sibling on the phone: “Find the photograph. Then come home.”', 'ominous');
    if (state.night >= 7) { render(); showModal('THE LAST NIGHT', 'The hallway is waiting.', 'The elevator groans below. You have one last chance to remember what happened here.', [{ label: 'FACE THE BUILDING', action: closeModal }]); }
    render(); save();
  }
  function renderEvidence() {
    const entries = [['ledger', 'Tenant ledger'], ['photograph', 'Family photograph'], ['key', 'Original key']];
    ui.evidence.replaceChildren();
    entries.forEach(([key, label], index) => {
      const row = document.createElement('div'); row.className = `evidence ${state.evidence[key] ? 'found' : ''}`;
      const icon = document.createElement('i'); icon.textContent = state.evidence[key] ? '✓' : String(index + 1);
      const text = document.createElement('span'); text.textContent = state.evidence[key] ? label : '???'; row.append(icon, text); ui.evidence.append(row);
    });
  }
  function render() {
    const room = rooms[state.room] || rooms.apartment; const rule = rules[(state.night - 1) % rules.length];
    ui.night.textContent = `NIGHT ${String(state.night).padStart(2, '0')}`;
    ui.apartment.textContent = state.room === 'apartment' ? ['14-A', '8-C', '19-F', '2-B'][(state.night - 1) % 4] : room.name.match(/14-A/) ? '14-A' : '—';
    ui.doorNumber.textContent = ui.apartment.textContent; ui.locType.textContent = room.type; ui.locName.textContent = room.name; ui.desc.textContent = room.desc;
    ui.time.textContent = `${String(11 + Math.floor(state.log.length / 5) % 5).padStart(2, '0')}:${String((47 + state.log.length * 7) % 60).padStart(2, '0')} PM`;
    ui.ruleTitle.textContent = rule.title; ui.ruleDesc.textContent = rule.description;
    ui.ruleStatus.textContent = state.ruleDone ? 'KEPT' : state.ruleViolated ? 'BROKEN' : 'UNREAD';
    ui.ruleStatus.style.color = state.ruleDone ? '#b5a77f' : state.ruleViolated ? '#bd7668' : '';
    ui.ruleFill.style.width = state.ruleDone ? '100%' : state.ruleViolated ? '20%' : '0%'; ui.ruleHint.textContent = state.ruleDone ? 'The hallway is quiet. For now.' : state.ruleViolated ? 'Do not let it get any closer.' : rule.hint;
    ui.distance.textContent = state.distance; ui.residentFill.style.width = `${Math.max(3, (8 - state.distance) / 8 * 100)}%`;
    ui.residentNote.textContent = state.distance > 6 ? 'Somewhere above you, a door clicks shut.' : state.distance > 3 ? 'Footsteps cross the ceiling. They stop over your room.' : state.distance > 0 ? 'The breathing is on the other side of the door.' : 'It is standing in the room.';
    ui.shadow.classList.toggle('near', state.distance <= 3); $('scene-card').classList.toggle('dread', state.distance <= 3);
    ui.notebook.textContent = state.notebook; renderEvidence(); renderLog();
    ui.actions.replaceChildren(); ui.nav.replaceChildren(); actionsForRoom();
    room.exits.forEach(moveButton);
    if (state.room === 'hall') moveButton('stairs');
    if (state.room === 'stairs') { moveButton('laundry'); moveButton('basement'); }
    if (state.room === 'laundry') moveButton('basement');
    if (state.room === 'basement') moveButton('laundry');
    if (state.room === 'elevator' && state.evidence.key && state.evidence.ledger && state.evidence.photograph) moveButton('original');
    if (state.room !== 'apartment' && state.room !== 'elevator') { const b = document.createElement('button'); b.className = 'nav-button'; b.textContent = 'RETURN TO APARTMENT ›'; b.addEventListener('click', () => move(state.room === 'stairs' ? 'hall' : state.room === 'laundry' || state.room === 'basement' ? 'stairs' : 'hall')); ui.nav.append(b); }
    if (state.won) { ui.actions.replaceChildren(); ui.nav.replaceChildren(); }
  }
  function lose() {
    if (state.won) return;
    state.won = true; save();
    window.NightSignalChronicle?.complete('tenant', 'The building replaced you with a new tenant; the ledger still points to No. 19 in Greyhaven.');
    showModal('THE BUILDING RECORD', 'A new tenant arrived.', 'By morning, the hallway is quiet. A different apartment number appears on the door. In the basement, a pale library card slides under the ledger: NO. 19 / GREYHAVEN. Somewhere in the building, a phone begins to ring.', [{ label: 'BEGIN AGAIN', action: () => { localStorage.removeItem(SAVE_KEY); location.reload(); } }, { label: 'FOLLOW THE ADDRESS →', action: () => { location.href = 'TheHouseThatRemembers.html'; } }]);
  }
  function win(callSibling) {
    state.won = true; save();
    const title = callSibling ? 'Someone answers.' : 'The door opens.';
    const copy = callSibling ? 'You call your sibling’s name into the dark. A small hand finds yours. Behind you, the building shuts every door at once. Your sibling points to the old family photograph: No. 19, Greyhaven. “The house remembers the flood,” they whisper. Neither of you looks back.' : 'You step out into the morning. The building is still standing, but every window is dark. You remember nineteen years, and finally remember how to leave. In your pocket, the key tag has changed: NO. 19, GREYHAVEN. 11:17.';
    window.NightSignalChronicle?.complete('tenant', callSibling ? 'You found your sibling in the unlisted apartment; they asked you to return to the house at No. 19.' : 'You escaped 14-A carrying a key to No. 19, Greyhaven.');
    showModal(callSibling ? 'A VOICE IN THE DARK' : 'ENDING: THE TENANT LEAVES', title, copy, [{ label: 'PLAY AGAIN', action: () => { localStorage.removeItem(SAVE_KEY); location.reload(); } }, { label: 'FOLLOW THE ADDRESS →', action: () => { location.href = 'TheHouseThatRemembers.html'; } }]);
  }
  function beginTenant() {
    state.started = true;
    save();
    if (ui.start.open) ui.start.close();
  }

  $('modal-close').addEventListener('click', closeModal);
  $('begin-tenant').addEventListener('click', beginTenant);
  ui.start.addEventListener('cancel', event => event.preventDefault());
  $('clear-record').addEventListener('click', () => { state.log = []; renderLog(); save(); });
  $('restart-button').addEventListener('click', () => showModal('START OVER?', 'Forget what you learned?', 'Your current progress will be erased.', [{ label: 'KEEP PLAYING', action: closeModal }, { label: 'ERASE SAVE', action: () => { localStorage.removeItem(SAVE_KEY); location.reload(); } }]));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && ui.modal.open) closeModal();
  });

  if (!state.log.length) state.log.push({ text: 'The key is warm in your palm. The apartment door closes behind you.', kind: '', stamp: '11:47' });
  render(); save();
  if (!state.started) ui.start.showModal();
})();
