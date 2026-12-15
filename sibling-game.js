(() => {
  'use strict';

  const KEY = 'unwritten-sibling-save-v1';
  const fragments = [
    {
      label: 'MEMORY / 14-A',
      title: 'A red shape in the flood.',
      copy: 'The first missing page shows a child in a red raincoat, reaching upward from black water. The handprint on the page is too small for your hand.',
      choices: [
        ['REACH FOR THE HAND', 'Your fingers remember the shape.', 'reach', 2, 0],
        ['READ THE WET INK', 'The library has left one truthful line.', 'truth', 1, 2],
        ['TURN THE PAGE', 'Some memories are not yours to lift.', 'turn', 0, 0]
      ]
    },
    {
      label: 'MEMORY / NO. 19',
      title: 'Two children at the cellar door.',
      copy: 'The house has been rebuilt as a line drawing. One child holds the brass key. The other holds the string from the cellar radio.',
      choices: [
        ['TAKE THE KEY', 'You accept the room you abandoned.', 'reach', 2, 1],
        ['CUT THE RADIO STRING', 'Silence may be kinder than prophecy.', 'truth', 0, 2],
        ['LET YOUR SIBLING TAKE IT', 'The child in the drawing looks relieved.', 'bond', 3, 0]
      ]
    },
    {
      label: 'MEMORY / 106.1',
      title: 'The voice uses your name.',
      copy: 'The radio says it has never spoken with a god’s voice. It has only spoken with the words you buried when you stopped turning back.',
      choices: [
        ['ANSWER WITH YOUR TRUE NAME', 'The static separates into breathing.', 'reach', 2, 1],
        ['ANSWER WITH A LIE', 'The lie becomes another page.', 'turn', 1, 0],
        ['LISTEN WITHOUT ANSWERING', 'For once, the voice lowers itself.', 'truth', 1, 2]
      ]
    },
    {
      label: 'MEMORY / THE PALE LIBRARY',
      title: 'The false ending.',
      copy: 'The archive opens to the night you chose whether to rewrite the world or tear out the page. Both endings leave the same sentence in the margin.',
      choices: [
        ['READ THE MARGIN', 'It names the moment you let go.', 'truth', 1, 3],
        ['BLAME THE LIBRARY', 'The ink agrees, then hesitates.', 'turn', 0, 1],
        ['LEAVE YOUR SIBLING A WARNING', 'A sentence crosses the empty margin.', 'bond', 3, 1]
      ]
    },
    {
      label: 'MEMORY / THE BLANK PAGE',
      title: 'A name begins to appear.',
      copy: 'The final page is wet, but the ink is coming from inside your hand. Your sibling waits beyond the writing: not alive, not dead, but unfinished.',
      choices: [
        ['CALL THEM BY NAME', 'Their name stops hurting to say.', 'reach', 3, 1],
        ['WRITE THE TRUTH', 'You record what you did—and why.', 'truth', 1, 3],
        ['LET THE PAGE DECIDE', 'The library will finish the sentence for you.', 'turn', 0, 0]
      ]
    }
  ];

  const initial = () => ({
    started: false,
    index: 0,
    found: [],
    bond: 0,
    truth: 0,
    finished: false,
    ending: '',
    log: ['The fifth volume opens on a page with no title.']
  });

  let state = load();
  const $ = id => document.getElementById(id);

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Number.isInteger(saved.index)) return { ...initial(), ...saved };
    } catch (_) {}
    return initial();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      $('save-status').textContent = 'AUTOSAVED';
    } catch (_) {
      $('save-status').textContent = 'SESSION ONLY';
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  }

  function addLog(text) {
    state.log.unshift(text);
    state.log = state.log.slice(0, 12);
  }

  function renderLog() {
    $('story-log').innerHTML = state.log.map((text, index) =>
      `<li><time>${String(index + 1).padStart(2, '0')}</time><span>${escapeHTML(text)}</span></li>`
    ).join('');
  }

  function begin() {
    state.started = true;
    save();
    $('start-screen').close();
  }

  function render() {
    $('volume-label').textContent = state.finished
      ? 'FINAL VOLUME / CLOSED'
      : `FINAL VOLUME / PAGE ${String(state.index + 1).padStart(2, '0')}`;
    $('ink-count').textContent = `${String(state.found.length).padStart(2, '0')} / 05`;
    $('voice-fill').style.width = `${Math.min(100, state.bond * 7)}%`;
    $('voice-status').textContent = state.bond >= 10 ? 'CLOSE' : state.bond >= 5 ? 'ANSWERING' : 'DISTANT';
    $('voice-copy').textContent = state.bond >= 10
      ? 'The voice is saying only one word, and it is yours.'
      : state.bond >= 5
        ? 'The voice knows you are listening. It is trying to come back.'
        : 'The voice is close enough to hear, but not close enough to answer.';
    document.querySelectorAll('#fragment-list li').forEach((item, index) => item.classList.toggle('found', index < state.found.length));

    if (state.finished) {
      showFinishedEnding();
      return;
    }

    const fragment = fragments[state.index];
    if (!fragment) {
      renderFinalChoice();
      return;
    }

    $('fragment-label').textContent = fragment.label;
    $('fragment-title').textContent = fragment.title;
    $('fragment-copy').textContent = fragment.copy;
    $('memory-card').className = `memory-card fragment-${state.index + 1}`;

    const actions = $('memory-actions');
    actions.replaceChildren();
    fragment.choices.forEach(choice => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `<strong>${choice[0]}</strong><span>${choice[1]}</span>`;
      button.addEventListener('click', () => choose(choice));
      actions.append(button);
    });
    renderLog();
    save();
  }

  function choose(choice) {
    state.bond += choice[3];
    state.truth += choice[4];
    state.found.push(choice[2]);
    addLog(`${choice[0]} — ${choice[1]}`);
    state.index++;
    save();
    render();
  }

  function renderFinalChoice() {
    $('volume-label').textContent = 'FINAL VOLUME / THE LAST PAGE';
    $('fragment-label').textContent = 'THE OTHER SIDE / WAITING';
    $('fragment-title').textContent = 'They are waiting for your last sentence.';
    $('fragment-copy').textContent = state.bond >= 8
      ? 'Your sibling’s voice is close. You can finally reach the hand that waited on the other side, let the story become a new one, or leave the truth as something neither of you has to carry alone.'
      : 'The hand beyond the page is almost close enough to touch. The library wants an ending that it can repeat. You can rescue the voice, rewrite the past, or close the book before it invents another lie.';

    $('memory-card').className = 'memory-card final-fragment';
    const actions = $('memory-actions');
    actions.replaceChildren();

    const reach = document.createElement('button');
    reach.type = 'button';
    reach.innerHTML = '<strong>REACH THROUGH</strong><span>Bring your sibling out of the unfinished page.</span>';
    reach.addEventListener('click', () => finish('rescue'));
    actions.append(reach);

    const rewrite = document.createElement('button');
    rewrite.type = 'button';
    rewrite.innerHTML = '<strong>WRITE A NEW HISTORY</strong><span>Keep one truth, but give it a kinder ending.</span>';
    rewrite.addEventListener('click', () => finish('rewrite'));
    actions.append(rewrite);

    const close = document.createElement('button');
    close.type = 'button';
    close.innerHTML = '<strong>CLOSE THE VOLUME</strong><span>Leave the missing past unresolved.</span>';
    close.addEventListener('click', () => finish('close'));
    actions.append(close);

    renderLog();
    save();
  }

  function finish(choice) {
    if (choice === 'rescue' && state.bond < 8) choice = 'rewrite';
    if (choice === 'rewrite' && state.truth < 6) choice = 'close';

    state.finished = true;
    state.ending = choice;
    addLog(choice === 'rescue'
      ? 'You reached through the page and found a hand waiting for yours.'
      : choice === 'rewrite'
        ? 'You rewrote the ending without erasing the truth.'
        : 'You closed the volume and kept the last answer unresolved.');
    save();
    render();
  }

  function showFinishedEnding() {
    const chosen = state.ending;
    $('volume-label').textContent = 'FINAL VOLUME / CLOSED';
    $('fragment-label').textContent = chosen === 'rescue'
      ? 'ENDING / WHAT CAME BACK'
      : chosen === 'rewrite'
        ? 'ENDING / WHAT WAS CHANGED'
        : 'ENDING / WHAT REMAINS';
    $('fragment-title').textContent = chosen === 'rescue'
      ? 'One hand remains in yours.'
      : chosen === 'rewrite'
        ? 'The story becomes another truth.'
        : 'The page stays unfinished.';
    $('fragment-copy').textContent = chosen === 'rescue'
      ? 'You reach into the flood and feel a hand answering yours. It belongs to the child the library could not finish without you. At dawn, both of you leave the Pale Library. The apartment, the house, and Greyhaven remain standing, but each one becomes only a place. Somewhere, a radio begins counting backward—and for the first time, nineteen is followed by twenty.'
      : chosen === 'rewrite'
        ? 'You keep the truth of the flood and rewrite only the moment after it. Your sibling does not return fully, but their name is no longer a missing record. Their voice remains in the first four stories, not as a warning, but as a person asking you to remember. The library loses one book. The town gains an empty chair.'
        : 'You close the final volume before the library can choose for you. The pages remain wet, but your sibling’s name stays unread. You carry neither certainty nor forgiveness. The Pale Library watches you leave, while behind the walls, a child continues counting until you are gone.';

    const actions = $('memory-actions');
    actions.replaceChildren();
    $('memory-card').className = 'memory-card ending-fragment';

    const endingTitle = chosen === 'rescue'
      ? 'You do not come back alone.'
      : chosen === 'rewrite'
        ? 'A kinder lie, held by the truth.'
        : 'Some pages remain closed.';
    const endingCopy = chosen === 'rescue'
      ? 'Your sibling returns, but the other records no longer belong to the library. They belong to both of you.'
      : chosen === 'rewrite'
        ? 'The archive is repaired, not defeated. You and your sibling share the authorship of what happened next.'
        : 'The last page refuses an ending. At least it refused one that was written for you.';

    $('ending-eyebrow').textContent = $('fragment-label').textContent;
    $('ending-title').textContent = endingTitle;
    $('ending-copy').textContent = endingCopy;
    const endingActions = $('ending-actions');
    $('ending-restart').hidden = false;
    $('ending-restart').textContent = 'RETURN TO THE FIRST RECORD';
    $('ending-restart').onclick = () => { location.href = 'TheLastTenant.HTML'; };
    if (!$('ending-modal').open) $('ending-modal').showModal();

    window.NightSignalChronicle?.complete('sibling',
      chosen === 'rescue'
        ? 'You reached through the final page and brought your sibling back.'
        : chosen === 'rewrite'
          ? 'You rewrote the ending without erasing the truth of the flood.'
          : 'You closed the unwritten volume and left the past unresolved.');
    renderLog();
  }

  function restart() {
    if (!window.confirm('Start over and erase every recovered memory?')) return;
    localStorage.removeItem(KEY);
    state = initial();
    if ($('ending-modal').open) $('ending-modal').close();
    render();
    $('start-screen').showModal();
  }

  $('begin-game').addEventListener('click', begin);
  $('start-screen').addEventListener('cancel', event => event.preventDefault());
  $('restart-button').addEventListener('click', restart);
  $('clear-log').addEventListener('click', () => { state.log = []; renderLog(); save(); });
  $('modal-close').addEventListener('click', () => $('ending-modal').close());
  $('ending-restart').addEventListener('click', () => { location.href = 'TheLastTenant.HTML'; });

  render();
  if (!state.started) $('start-screen').showModal();
  if (state.finished) showFinishedEnding();
})();
