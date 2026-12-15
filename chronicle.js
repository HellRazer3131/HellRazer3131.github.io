(() => {
  'use strict';

  const KEY = 'night-signal-chronicle-v1';
  const chapters = [
    { id: 'tenant', title: 'The Last Tenant', href: 'TheLastTenant.HTML', lead: 'The elevator stops at 14-A, a room crossed out of the building ledger nineteen years ago. The only other tenant is the child you failed to remember.', next: 'house' },
    { id: 'house', title: 'The House That Remembers', href: 'TheHouseThatRemembers.html', lead: 'The family photograph from 14-A bears an address: No. 19, Greyhaven. The house preserves the night the river took your sibling—and a radio call that came before it.', next: 'radio' },
    { id: 'radio', title: 'The Demon in the Radio', href: 'TheGodInTheRadio.html', lead: 'At No. 19, the dead radio spoke in your sibling’s voice. In Greyhaven, its warnings are preparing the town for something that arrives on paper.', next: 'library' },
    { id: 'library', title: 'The Pale Library', href: 'ThePaleLibrary.html', lead: 'The eclipse reveals the source of every impossible record: one library has been writing the tenant, the house, the voice, and your missing sibling into the same history.', next: 'sibling' },
    { id: 'sibling', title: 'The Unwritten Sibling', href: 'TheUnwrittenSibling.html', lead: 'The last unwritten volume opens onto the night you let go. Recover what remains of your sibling—and decide what kind of ending survives.', next: 'tenant' }
  ];
  const initial = () => ({ completed: {} });

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.completed && typeof saved.completed === 'object') return { ...initial(), ...saved };
    } catch (_) {
      // The chronicle is optional; the individual stories remain playable without storage.
    }
    return initial();
  }

  let state = read();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {
      // The current story continues if browser storage is unavailable.
    }
  }

  function render(id) {
    const currentIndex = chapters.findIndex(chapter => chapter.id === id);
    if (currentIndex < 0) return;
    const current = chapters[currentIndex];
    const previous = chapters[(currentIndex + chapters.length - 1) % chapters.length];
    const next = chapters.find(chapter => chapter.id === current.next);
    let panel = document.getElementById('chronicle-thread');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'chronicle-thread';
      panel.className = 'chronicle-thread';
      panel.setAttribute('aria-labelledby', 'chronicle-title');
      const footer = document.querySelector('footer');
      if (footer) footer.before(panel);
      else document.body.append(panel);
    }
    panel.replaceChildren();

    const eyebrow = document.createElement('p');
    eyebrow.className = 'chronicle-eyebrow';
    eyebrow.textContent = `THE NIGHT SIGNAL CHRONICLE / CHAPTER 0${currentIndex + 1} OF 05`;
    const title = document.createElement('h2');
    title.id = 'chronicle-title';
    title.textContent = 'One history. Five accounts.';
    const lead = document.createElement('p');
    lead.className = 'chronicle-lead';
    lead.textContent = current.lead;
    const trail = document.createElement('ol');
    trail.className = 'chronicle-trail';
    chapters.forEach((chapter, index) => {
      const item = document.createElement('li');
      item.textContent = `0${index + 1} ${chapter.title}`;
      if (chapter.id === id) item.className = 'current';
      if (state.completed[chapter.id]) item.classList.add('completed');
      trail.append(item);
    });

    const prior = state.completed[previous.id];
    const continuity = document.createElement('p');
    continuity.className = 'chronicle-continuity';
    continuity.textContent = prior
      ? `Last time in the chronicle: ${previous.title} — ${prior.ending}`
      : 'You can start here. Every chapter works on its own; together, their records tell the longer story.';
    const link = document.createElement('a');
    link.className = 'chronicle-link';
    link.href = next.href;
    link.textContent = current.id === 'sibling' ? 'RETURN TO THE FIRST RECORD' : current.id === 'library' ? 'CONTINUE TO THE FINAL VOLUME' : `CONTINUE TO ${next.title.toUpperCase()}`;
    panel.append(eyebrow, title, lead, trail, continuity, link);
  }

  function complete(id, ending) {
    if (!chapters.some(chapter => chapter.id === id)) return;
    state.completed[id] = { ending: String(ending).slice(0, 300) };
    save();
    render(id);
  }

  const currentId = document.body.dataset.story;
  if (currentId) render(currentId);
  window.NightSignalChronicle = {
    complete,
    snapshot: () => JSON.parse(JSON.stringify(state.completed)),
    render
  };
})();
