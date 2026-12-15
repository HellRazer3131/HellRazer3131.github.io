(() => {
  'use strict';
  const KEY = 'pale-library-save-v1';
  const records = [
    { title: 'Apartment 14-A / The Tenant Ledger', chapter: 'tenant', copy: 'The ledger records a tenant who moved in nineteen years ago and never moved out. A key was found in the basement, stamped NO. 19 / GREYHAVEN.', answer: 'The building did not trap a tenant. It kept the room occupied until the child who left the house was old enough to come back.', correction: 'You never lived in Apartment 14-A.' },
    { title: 'No. 19 / The House in the Flood', chapter: 'house', copy: 'The family photograph shows two children. One wears a red raincoat. The back is marked 11:17, the minute the river entered the cellar.', answer: 'The house has not preserved the dead child. It has preserved the last moment before you let go—and the voice that called you back.', correction: 'The house at No. 19 was never yours.' },
    { title: 'Greyhaven / 106.1 MHz', chapter: 'radio', copy: 'A voice predicts the flood, the bridge, and the lamps on the shore. Its final instruction is written in a different ink: “Make room for the story.”', answer: 'The warnings prepared the town for the library’s arrival. The voice was not a god. It was a sentence trying to become real.', correction: 'No radio in Greyhaven ever received 106.1.' },
    { title: 'The Four Accounts / An Unwritten Ending', copy: 'Four books lie open: the apartment, the house, the radio station, and this reading room. A fifth volume is still blank. Its title is your sibling’s name, but the ink keeps running.', answer: 'The library has been replacing reality with its own records. Each story is a draft. Your searches are teaching it which details to keep.', correction: 'There was never a library on the shore.' },
    { title: 'The Sibling in the Margin', copy: 'A child is listed beneath your name, crossed out three times. Their handprint appears beside the page. They remember you leaving them at the river. They have been waiting in every story since.', answer: 'The library cannot tell whether your sibling survived. It only knows the last page you wrote together: a hand reaching through floodwater.', correction: 'You have always been an only child.' }
  ];
  const initial = () => ({ started:false, index:-1, searched:0, answers:0, awareness:0, finished:false, libraryEnding:'', past:['The rain began after you left the station.'], log:['The doors appear with the shadow of the eclipse.'] });
  let state = load();
  const $ = id => document.getElementById(id);
  function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Number.isInteger(s.index))return{...initial(),...s}}catch(_){ }return initial()}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$('save-status').textContent='AUTOSAVED'}catch(_){$('save-status').textContent='SESSION ONLY'}}
  function escape(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function addLog(text){state.log.unshift(text);state.log=state.log.slice(0,12);renderLog()}
  function renderLog(){ $('story-log').innerHTML=state.log.map((text,i)=>`<li><time>${String(i).padStart(2,'0')}:${String((i*7)%60).padStart(2,'0')}</time><span>${escape(text)}</span></li>`).join('') }
  function begin(){
    state.started=true;save();$('start-screen').close();
    addLog('You enter under the shadow of the eclipse.');
  }
  function search(){
    if(!state.started)return;
    const query=$('query').value.trim();
    if(!query){$('query').focus();return}
    if(state.finished)return;
    if(state.index>=records.length-1){showEnding();return}
    state.index++;
    state.searched++;
    state.awareness=Math.min(5,state.awareness+(state.index>=2?2:1));
    const record=records[state.index];
    $('result-number').textContent=`${String(state.index+1).padStart(3,'0')} / PALE`;
    $('result-title').textContent=record.title;
    const previousEnding=record.chapter&&window.NightSignalChronicle?.snapshot()?.[record.chapter]?.ending;
    $('result-copy').textContent=record.copy+(previousEnding?` Your earlier account records: ${previousEnding}`:'');
    const actions=$('record-actions');actions.innerHTML='';
    const read=document.createElement('button');read.textContent='READ THE ANSWER';
    const close=document.createElement('button');close.className='secondary';close.textContent='CLOSE THIS RECORD';
    read.onclick=()=>answer(record);
    close.onclick=()=>{addLog(`You leave “${record.title}” unread. The shelves rearrange behind you.`);state.awareness=Math.min(5,state.awareness+1);render()};
    actions.append(read,close);
    addLog(`Catalogue entry found: ${record.title}. Query: ${query}`);
    render();
  }
  function answer(record){
    state.answers++;
    state.past.unshift(record.correction);
    state.past=state.past.slice(0,5);
    state.awareness=Math.min(5,state.awareness+1);
    $('result-copy').textContent=record.answer;
    $('record-actions').innerHTML='';
    const leave=document.createElement('button');leave.textContent='CLOSE AND REMEMBER';
    leave.onclick=()=>{addLog(`The past changed: ${record.correction}`);if(state.index===records.length-1){showEnding();return}$('result-title').textContent='Another reader is breathing in the margins.';$('result-copy').textContent='The answer is gone, but the correction remains. Search again before the eclipse ends.';$('record-actions').innerHTML='<button id="next-button" type="button">SEARCH THE NEXT RECORD ↗</button>'; $('next-button').onclick=()=>{renderResultEmpty()};render()};
    $('record-actions').append(leave);
    render();
  }
  function renderResultEmpty(){
    $('result-number').textContent=`${String(state.index+2).padStart(3,'0')} / PALE`;
    $('result-title').textContent='The catalogue is waiting.';
    $('result-copy').textContent='Every title in the index now contains your name. Enter a question and a book will answer it.';
  }
  function render(){
    $('awareness-count').textContent=`${state.awareness} / 5`;
    $('change-count').textContent=`${String(state.answers).padStart(2,'0')} / 05`;
    $('clock-label').textContent=state.index<0?'NOON':`${12+state.index}:${String((state.index*11+20)%60).padStart(2,'0')}`;
    $('eclipse-label').textContent=state.index<0?'THE FIRST ECLIPSE':state.index<3?'THE SHADOW DEEPENS':'THE ECLIPSE HOLDS';
    $('reality-status').textContent=`REALITY: ${Math.max(20,100-state.answers*16)}%`;
    $('past-list').innerHTML=state.past.map(p=>`<li>${escape(p)}</li>`).join('');
    document.querySelectorAll('.shelf-map i').forEach((book,i)=>book.classList.toggle('awake',i<state.awareness));
    $('awareness-copy').textContent=state.awareness>=5?'The nearest shelf knows your name and has begun turning the pages for you.':state.awareness>=3?'The shelves tilt toward you. The books share what they learn.':'Most of the books remain asleep. One row has turned to face you.';
    document.getElementById('result-stage').classList.toggle('awake',state.awareness>=4);
    save();renderLog();
  }
  function showEnding(){
    const actions=$('ending-modal').querySelector('.modal-actions');
    if(state.finished){
      const rewrote=state.libraryEnding==='rewrite';
      $('ending-eyebrow').textContent=rewrote?'THE LIBRARY HAS YOUR NAME':'ENDING / THE LAST CORRECTION';
      $('ending-title').textContent=rewrote?'The world follows the sentence.':'The page comes away clean.';
      $('ending-copy').textContent=rewrote
        ?'You let the library complete its version. The apartment, the house, and Greyhaven settle into one history. Your sibling returns in every photograph, but all four accounts share one signature—yours. Somewhere in the new 14-A, a tenant finds a pale index card and turns it over.'
        :'You tear out the last page. The library loses its ending, and the eclipse withdraws from Greyhaven. Your sibling is still absent; the past is still changed. In your pocket, the page has become a key marked 14-A.';
      $('ending-restart').textContent='RETURN TO THE FIRST RECORD';
      $('ending-restart').hidden=false;
      actions.querySelectorAll('[data-final-choice]').forEach(button=>button.remove());
      if (!$('ending-modal').open) $('ending-modal').showModal();
      return;
    }
    $('ending-eyebrow').textContent='THE LAST PAGE';
    $('ending-title').textContent='The books are waiting for your ending.';
    $('ending-copy').textContent='Four accounts lie open: the tenant, the house, Greyhaven, and the library. Your sibling’s page is still wet with ink. You can let the archive finish its history—or tear out the page it has been writing toward.';
    $('ending-restart').hidden=true;
    actions.querySelectorAll('[data-final-choice]').forEach(button=>button.remove());
    const rewrite=document.createElement('button');rewrite.dataset.finalChoice='';rewrite.textContent='LET THE LIBRARY FINISH';rewrite.onclick=()=>finishLibrary('rewrite');
    const tear=document.createElement('button');tear.dataset.finalChoice='';tear.textContent='TEAR OUT THE LAST PAGE';tear.onclick=()=>finishLibrary('tear');
    actions.prepend(rewrite,tear);
    if (!$('ending-modal').open) $('ending-modal').showModal();
  }
  function finishLibrary(choice){
    state.finished=true;state.libraryEnding=choice;save();
    window.NightSignalChronicle?.complete('library',choice==='rewrite'?'You let the archive finish its version of the four linked stories.':'You tore out the final page, delaying the library’s rewrite of reality.');
    showEnding();
  }
  function restart(){
    localStorage.removeItem(KEY);state=initial();$('ending-modal').close();$('query').value='';$('result-number').textContent='000 / EMPTY';$('result-title').textContent='The library has no entrance.';$('result-copy').textContent='At noon, every window in the reading room turns black. Search for the answer you should not have wanted.';$('record-actions').innerHTML='';render();$('start-screen').showModal();
  }
  $('begin-game').onclick=begin;$('start-screen').addEventListener('cancel',e=>e.preventDefault());$('search-button').onclick=search;$('query').onkeydown=e=>{if(e.key==='Enter')search()};
  $('restart-button').onclick=()=>{if(confirm('Start over and erase every revised memory?'))restart()};
  $('clear-log').onclick=()=>{state.log=[];renderLog();save()};
  $('modal-close').onclick=()=>$('ending-modal').close();$('ending-restart').onclick=()=>{location.href='TheUnwrittenSibling.html'};
  render();
  if(!state.started)$('start-screen').showModal();
  if(state.finished){if(!state.libraryEnding)state.libraryEnding=state.awareness>=5?'rewrite':'tear';if(!window.NightSignalChronicle?.snapshot().library)window.NightSignalChronicle?.complete('library',state.libraryEnding==='rewrite'?'You let the archive finish its version of the four linked stories.':'You tore out the final page, delaying the library’s rewrite of reality.');showEnding()}
})();
