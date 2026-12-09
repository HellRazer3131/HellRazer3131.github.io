const rules = [
  { apartment: '14-A', title: 'Never look through the peephole', text: 'The door may remember your eye.', action: 'look' },
  { apartment: '8-C', title: 'Answer every phone call', text: 'Silence makes the caller impatient.', action: 'phone' },
  { apartment: '19-F', title: 'Keep the lights off', text: 'What is visible may notice you.', action: 'light' },
  { apartment: '2-B', title: 'Leave food outside the door', text: 'Do not remove it once placed.', action: 'food' }
];

const extraRooms = [
  { apartment: '—', title: 'The elevator obeys no panel', text: 'A floor from before the building existed.', action: 'memory' },
  { apartment: 'UNKNOWN', title: 'Name the tenant', text: 'The building has given you the wrong memories.', action: 'memory' }
];

let ruleIndex = 0;
let residentDistance = 8;
let nights = 0;
let lampOn = true;
let memoryFragments = 0;
let usedPhones = 0;

const els = {
  apartment: document.querySelector('#apartment'), ruleTitle: document.querySelector('#rule-title'),
  ruleText: document.querySelector('#rule-text'), notebook: document.querySelector('#notebook'),
  distance: document.querySelector('#distance'), distanceBar: document.querySelector('#distance-bar'),
  environment: document.querySelector('#environment'), ending: document.querySelector('#ending'),
  endingTitle: document.querySelector('#ending-title'), endingText: document.querySelector('#ending-text')
};

function write(text) {
  const p = document.createElement('p');
  p.textContent = text;
  els.notebook.prepend(p);
  while (els.notebook.children.length > 7) els.notebook.lastElementChild.remove();
}

function render() {
  const room = rules[ruleIndex];
  els.apartment.textContent = room.apartment;
  els.ruleTitle.textContent = room.title;
  els.ruleText.textContent = room.text;
  els.distance.textContent = `${residentDistance} floor${residentDistance === 1 ? '' : 's'}`;
  els.distanceBar.style.width = `${Math.max(8, residentDistance * 12.5)}%`;
  els.environment.classList.toggle('dark', !lampOn);
}

function breakRule(reason) {
  residentDistance = Math.max(1, residentDistance - 1);
  write(`Rule broken: ${reason}.`);
  if (nights > 1 && Math.random() > .55) write('I did not write that last line.');
  render();
  if (residentDistance === 1) setTimeout(() => endGame(false), 350);
}

function obeyRule(action) {
  const expected = rules[ruleIndex].action;
  if (action === expected) {
    memoryFragments++;
    write(`You obeyed the rule. A memory remains: ${['a red elevator', 'your original key', 'someone calling you tenant'][memoryFragments % 3]}.`);
  }
}

function endGame(escaped) {
  if (escaped) {
    els.endingTitle.textContent = 'You found 14-A';
    els.endingText.textContent = 'The original key turns. For the first time, the hallway is behind you. You remember that you have lived here for nineteen years—and that the resident moving closer was always you.';
  } else {
    els.endingTitle.textContent = 'A new tenant arrived';
    els.endingText.textContent = 'The hallway settles. A different apartment number appears on the door, and the building carefully removes another name from your memory.';
  }
  els.ending.showModal();
}

document.querySelector('#peephole').addEventListener('click', () => {
  breakRule('you looked through the peephole');
  write('There is no hallway outside. There is only your face, older than it should be.');
});

document.querySelector('#phone').addEventListener('click', () => {
  usedPhones++;
  obeyRule('phone');
  write(usedPhones === 1 ? 'A voice whispers: “Do not trust the number on the door.”' : 'The voice on the line knows your childhood home.');
});

document.querySelector('#light-switch').addEventListener('click', () => {
  lampOn = !lampOn;
  if (rules[ruleIndex].action === 'light') breakRule('you turned on a light');
  else obeyRule('light');
  render();
});

document.querySelector('#food').addEventListener('click', () => {
  obeyRule('food');
  write('A chipped plate waits outside 14-A. It was not in the apartment a moment ago.');
});

document.querySelector('#door').addEventListener('click', () => {
  if (rules[ruleIndex].action === 'look') breakRule('you opened the hallway door');
  else write('The hallway changes when you stop looking at it.');
});

document.querySelector('#sleep-button').addEventListener('click', () => {
  nights++;
  lampOn = true;
  ruleIndex = (ruleIndex + 1) % rules.length;
  if (nights === 3) write('You wake up knowing that you have always been alone here.');
  if (nights >= 5) {
    ruleIndex = extraRooms[Math.random() > .5 ? 0 : 1] === extraRooms[0] ? 4 : 5;
  }

  if (nights >= 5) {
    const hidden = extraRooms[nights % 2];
    els.apartment.textContent = hidden.apartment;
    els.ruleTitle.textContent = hidden.title;
    els.ruleText.textContent = hidden.text;
  }
  render();
  write(`You slept. The building assigned apartment ${els.apartment.textContent}.`);
  if (nights >= 7) {
    if (memoryFragments >= 4) endGame(true);
    else endGame(false);
  }
});

document.querySelectorAll('#elevator button').forEach(button => {
  button.addEventListener('click', () => {
    const floor = button.dataset.floor;
    const names = ['the basement service map', 'a tenant ledger', 'an apartment matching the one you grew up in', 'your missing younger sibling', 'a door numbered 14-A'];
    write(`Elevator discovery: ${names[floor]}.`);
    memoryFragments++;
  });
});

document.querySelector('#restart').addEventListener('click', () => location.reload());

render();
