(() => {
  'use strict';

  const broadcasts = [
    {
      frequency: (round(Math.random()*205+875))/10, time: '12:14 AM', tag: 'WEATHER BULLETIN / 3 DAYS AHEAD',
      title: 'The water will come over the sea wall.',
      copy: 'A calm voice gives the exact hour of a storm surge, then the names of the streets that will flood. It says to move the boats inland and leave the school gym unlocked. The forecast says clear skies.',
      clue: 'A storm surge is coming. The voice knows the streets it will reach.',
      follow: 'The town boards the windows and opens the school as a shelter. The storm arrives exactly when the voice said it would, the water is darker than usual.',
      refuse: 'You tell the harbor master it is a hoax. Three days later, the sea climbs the steps of the town hall. No one is killed, but the lower street is lost, and strange shadows appear where nobody else sees them.',
      followTown: 'The harbor is boarded up. A few people ask how you knew.', refuseTown: 'The lower street is full of seawater. Nobody wants to talk about the forecast.',
      private: false
    },
    {
      frequency: (round(Math.random()*205+875))/10, time: '12:31 AM', tag: 'CIVIL DEFENSE / 2 DAYS AHEAD',
      title: 'The north bridge will split at its middle.',
      copy: 'The voice warns of a truck accident on the bridge. It gives the driver’s route and says to close the north road before sunrise. Then, softly: “You still keep the kitchen light on for your sibling. The cellar radio at No. 19 is already waiting.” You never told anyone they were missing.',
      clue: 'The voice knows a private detail about you. It also predicted the bridge.',
      follow: 'You close the road. A truck loses control at dawn and stops short of the barricade. No one asks why you were waiting.',
      refuse: 'You leave the road open. A truck jackknifes; the driver survives, but the bridge is damaged. The voice says nothing about it.',
      followTown: 'The north road is closed. The driver walks away.', refuseTown: 'The north bridge is marked unsafe. Someone has written your name on the barricade.',
      private: true
    },
    {
      frequency: (round(Math.random()*205+875))/10, time: '1:06 AM', tag: 'PERSONAL MESSAGE / NO DATE GIVEN',
      title: 'It says the thought before you think it.',
      copy: 'The voice predicts the exact sentence you are about to say. Then it repeats the last thing you thought about your sibling: the red raincoat, the flooded cellar, the door you did not open. “You can still make this right,” it says. Behind the words, a child counts to nineteen.',
      clue: 'The transmission is no longer only predicting events. It knows your thoughts.',
      follow: 'You read the voice’s instructions aloud to the town council. Nobody believes the part about the arrival. They do agree to move the children uphill.',
      refuse: 'You pull the plug. The radio keeps speaking for one breath after the lights go out. By morning, a second receiver is playing in the fire station.',
      followTown: 'The school is moved to higher ground. The town council keeps the broadcast secret.', refuseTown: 'Every radio in town is unplugged. The voice finds another way in.',
      private: true
    },
    {
      frequency: (round(Math.random()*205+875))/10, time: '1:42 AM', tag: 'EMERGENCY TEST / TOMORROW NIGHT',
      title: '“At 11:17, open every door facing the water.”',
      copy: 'No disaster follows the instruction. Instead, the voice lists preparations: leave the town hall doors open, lay a path of lamps down to the shore, and ring the church bell once. “Do not hide from what you asked to hear.” In the static, you hear pages turning.',
      clue: 'For the first time, the voice gives instructions without naming a disaster.',
      follow: 'You set the lamps out. In their light, the sea looks impossibly deep. Something beneath it answers the church bell.',
      refuse: 'You warn the town to stay indoors. At 11:17, every door facing the water swings open by itself.',
      followTown: 'The lamps make a bright path from the square to the shore.', refuseTown: 'The town is locked indoors. The doors facing the water stand open anyway.',
      private: false
    },
    {
      frequency: (round(Math.random()*205+875))/10, time: '2:03 AM', tag: 'ARRIVAL NOTICE / TRANSMITTING NOW',
      title: 'The broadcast is not a warning.',
      copy: '“You have prepared a place for us,” it says. “The storm cleared the harbor. The bridge emptied the road. You moved the children uphill. You laid out the lights.” The voice is using your own, now. “We are not coming ashore. We are coming through the story you made ready for us.” A final coordinate repeats: NOON, GREYHAVEN, THE ECLIPSE.',
      clue: 'The preparations were not for an arrival from the sea. They were making the town match a page that has not been written yet.',
      follow: 'You follow the lamps. There is no ship on the water—only a pale door standing upright in the tide. Beyond it, shelves climb into a dark sky.',
      refuse: 'You smash the receiver. Its paper-thin speaker keeps whispering. At dawn, the town map has a new building drawn at the waterline.',
      followTown: 'A pale doorway stands on the shore. Every radio is tuned to 106.1.', refuseTown: 'The town is quiet, but a new building has appeared on its map.',
      private: true
    }
  ];

  const storageKey = 'god-in-the-radio-save-v1';
  const initial = () => ({ day: -1, found: false, finished: false, followed: 0, tuned: [], clues: [], logs: ['Rain on the roof. Nothing on the dial.'], town: 'A few hundred people between the pines and the sea. No one else has reached the broadcast. Not yet.' });
  let state = loadState();
  const $ = (id) => document.getElementById(id);
  const frequency = $('frequency');
  const radioCard = document.querySelector('.radio-card');

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && Number.isInteger(saved.day) && saved.day >= -1 && saved.day <= broadcasts.length) return { ...initial(), ...saved };
    } catch (_) { /* Storage may be unavailable; the game still works for this visit. */ }
    return initial();
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); $('save-status').textContent = 'AUTOSAVED'; }
    catch (_) { $('save-status').textContent = 'SESSION ONLY'; }
  }
  function addLog(message) {
    const stamp = state.day < 0 ? '00:00' : broadcasts[Math.min(state.day, broadcasts.length - 1)].time;
    state.logs.unshift(`${stamp}|${message}`);
    state.logs = state.logs.slice(0, 12);
  }
  function updateDial() {
    const value = Number(frequency.value);
    $('frequency-output').value = value.toFixed(1);
    $('dial-needle').style.left = `${((value - 87.5) / (108 - 87.5)) * 100}%`;
    const item = broadcasts[state.day];
    const distance = item ? Math.abs(value - item.frequency) : 0;
    const strength = state.found ? 100 : item ? Math.max(0, Math.round(100 - (distance / 1.4) * 100)) : 0;
    $('signal-frequency').textContent = state.found ? item.frequency.toFixed(1) : '—.—';
    $('signal-progress').style.width = `${strength}%`;
    $('signal-caption').textContent = `SIGNAL STRENGTH: ${strength}%`;
    if (!state.found && item && distance <= 1.4) $('signal-status').textContent = 'CARRIER DETECTED';
    else if (!state.found) $('signal-status').textContent = 'NO CARRIER';
  }
  function render() {
    $('day-label').textContent = state.day < 0 ? 'NIGHT 00' : state.day >= broadcasts.length ? 'AFTER THE SIGNAL' : `NIGHT 0${state.day + 1}`;
    $('town-status').textContent = state.day < 0 ? 'ASLEEP' : state.day >= broadcasts.length ? 'CHANGED' : 'WAITING';
    $('town-note').textContent = state.town;
    $('clue-count').textContent = `${String(state.clues.length).padStart(2, '0')} / 05`;
    $('clue-list').innerHTML = state.clues.length ? state.clues.map((clue) => `<li>${escapeHTML(clue)}</li>`).join('') : '<li class="empty-clue">The notebook is empty.</li>';
    $('story-log').innerHTML = state.logs.map((entry) => {
      const split = entry.indexOf('|');
      return `<li><time>${escapeHTML(entry.slice(0, split))}</time><span>${escapeHTML(entry.slice(split + 1))}</span></li>`;
    }).join('');
    const item = broadcasts[state.day];
    const choices = $('choices');
    if (state.day < 0) {
      $('broadcast-tag').textContent = 'STATIC / UNLOCK THE SIGNAL';
      $('broadcast-title').textContent = 'The air is holding its breath.';
      $('broadcast-copy').textContent = 'The old radio in the town’s emergency room has been silent for nineteen years. A wet brass key rests beside it, stamped NO. 19. Tonight, a voice slips through the static. Find its frequency.';
      choices.innerHTML = '<button class="choice-button" id="start-button" type="button">POWER ON THE RECEIVER <span aria-hidden="true">↗</span></button>';
      $('start-button').onclick = beginGame;
      state.found = false;
    } else if (item && state.found) {
      $('broadcast-time').textContent = item.time;
      $('broadcast-tag').textContent = item.tag;
      $('broadcast-title').textContent = item.title;
      $('broadcast-copy').textContent = item.copy;
      choices.innerHTML = state.tuned.includes(state.day)
        ? '<p class="side-copy">You have already made your choice. The receiver is waiting for tomorrow night.</p>'
        : '<button class="choice-button" id="follow-button" type="button">TRUST THE VOICE <span aria-hidden="true">↗</span></button><button class="choice-button secondary" id="refuse-button" type="button">DO NOT FOLLOW</button>';
      if (!state.tuned.includes(state.day)) {
        $('follow-button').onclick = () => choose(true);
        $('refuse-button').onclick = () => choose(false);
      }
      radioCard.classList.add('is-tuned');
    } else if (item) {
      $('broadcast-time').textContent = '--:--';
      $('broadcast-tag').textContent = 'STATIC / FIND THE CARRIER';
      $('broadcast-title').textContent = 'A voice almost forms.';
      $('broadcast-copy').textContent = 'Turn the dial slowly. A thin tone rises and falls beneath the hiss. The signal is somewhere nearby.';
      choices.innerHTML = '<p class="side-copy">Tune within the signal window, then press CHECK SIGNAL.</p>';
      radioCard.classList.remove('is-tuned');
    } else {
      $('broadcast-tag').textContent = 'TRANSMISSION COMPLETE';
      $('broadcast-title').textContent = 'The carrier wave is still there.';
      $('broadcast-copy').textContent = 'Nothing else comes through. The receiver continues to hum, tuned to a station that has no name.';
      choices.innerHTML = '<button class="choice-button" id="ending-open" type="button">READ THE FINAL ENTRY <span aria-hidden="true">↗</span></button>';
      $('ending-open').onclick = showEnding;
      radioCard.classList.add('is-tuned');
    }
    if (state.day >= 0 && state.day < broadcasts.length) $('broadcast-time').textContent = state.found ? broadcasts[state.day].time : '--:--';
    $('listen-button').disabled = state.day < 0 || state.day >= broadcasts.length || state.found || state.tuned.includes(state.day);
    updateDial();
  }
  function choose(follow) {
    const item = broadcasts[state.day];
    state.tuned.push(state.day);
    if (follow) state.followed++;
    state.clues.push(item.clue);
    state.town = follow ? item.followTown : item.refuseTown;
    addLog(follow ? item.follow : item.refuse);
    state.day++;
    state.found = false;
    if (state.day >= broadcasts.length) state.finished = true;
    save(); render();
    if (state.finished) window.setTimeout(showEnding, 250);
    else frequency.value = String(broadcasts[state.day].frequency + (state.day % 2 ? 1.3 : -1.6));
    updateDial();
  }
  function showEnding() {
    const prepared = state.followed >= 3;
    $('ending-eyebrow').textContent = prepared ? 'THE TOWN WAS READY' : 'NO ONE WAS READY';
    $('ending-title').textContent = prepared ? 'Something answers from the shore.' : 'The signal outlives the town.';
    $('ending-copy').textContent = prepared
      ? 'You trusted the warnings often enough to prepare Greyhaven. When the tide draws back, there is no ship—only a pale doorway on the shore, its shelves visible through the frame. The voice says thank you in your own thoughts. “You taught the town how to become a place in the book.”'
      : 'You resisted the instructions, but the disasters still came, and the voice already knew the way into town. At dawn, the radios are silent. On every map, a new building has appeared at the waterline. Its name is written in your handwriting: THE PALE LIBRARY.';
    window.NightSignalChronicle?.complete('radio', prepared ? 'Greyhaven opened its doors to a pale library on the shore.' : 'You resisted the signal, but the Pale Library appeared on every map.');
    const actions = document.querySelector('#ending-modal .modal-actions');
    const next = document.createElement('a');
    next.className = 'chronicle-link';
    next.href = 'ThePaleLibrary.html';
    next.textContent = 'FOLLOW THE MAP → THE PALE LIBRARY';
    if (!actions.querySelector('.chronicle-link')) actions.append(next);
    $('ending-modal').showModal();
  }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
  function beginGame() {
    const startScreen = $('start-screen');
    state.day = 0;
    addLog('The receiver clicks on. A voice is hiding somewhere on the dial.');
    save();
    render();
    if (state.finished && !window.NightSignalChronicle?.snapshot().radio) window.NightSignalChronicle?.complete('radio', state.followed >= 3 ? 'Greyhaven opened its doors to a pale library on the shore.' : 'You resisted the signal, but the Pale Library appeared on every map.');
    if (startScreen.open) startScreen.close();
  }

  $('listen-button').addEventListener('click', () => {
    const item = broadcasts[state.day];
    if (!item || state.found) return;
    const distance = Math.abs(Number(frequency.value) - item.frequency);
    if (distance <= 0.35) {
      state.found = true;
      addLog(`A clear carrier at ${item.frequency.toFixed(1)} MHz. The voice is speaking.`);
      save(); render();
    } else {
      $('signal-status').textContent = distance < 1.4 ? 'WEAK CARRIER' : 'NO CARRIER';
      $('tuning-help').textContent = distance < 1.4 ? 'There it is—almost. Adjust the dial a little more.' : 'Only static. The signal is farther along the dial.';
      addLog('You check the dial. Only static answers.'); save(); render();
    }
  });
  frequency.addEventListener('input', updateDial);
  $('begin-game').addEventListener('click', beginGame);
  $('start-screen').addEventListener('cancel', (event) => event.preventDefault());
  $('clear-log').addEventListener('click', () => { state.logs = []; render(); save(); });
  $('restart-button').addEventListener('click', () => {
    if (!window.confirm('Start over and erase this receiver log?')) return;
    state = initial(); frequency.value = '98.0'; save(); render();
    $('start-screen').showModal();
  });
  $('modal-close').addEventListener('click', () => $('ending-modal').close());
  $('ending-restart').addEventListener('click', () => { $('ending-modal').close(); $('restart-button').click(); });
  render();
  if (state.day < 0) $('start-screen').showModal();
  if (state.day >= 0 && state.day < broadcasts.length && !state.found && !state.tuned.includes(state.day)) {
    frequency.value = String(broadcasts[state.day].frequency + (state.day % 2 ? 1.3 : -1.6));
  }
  updateDial();
})();
