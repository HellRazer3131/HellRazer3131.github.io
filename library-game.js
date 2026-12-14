(() => {
  'use strict';
  const KEY = 'pale-library-save-v1';
  const records = [
    { title: 'The Rain at Platform 4', copy: 'On the evening of October 18, you waited under the station clock. The train arrived empty. You boarded it and, at the north tunnel, saw yourself standing in the rain.', answer: 'You found the train empty because you had taken it. Reality writes it as an accident of memory.', correction: 'The rain began before you reached the station.' },
    { title: 'The Sibling in the Margin', copy: 'A child is listed beneath your name, crossed out three times. Their handprint appears beside the page. They remember you leaving them at the river.', answer: 'The child was never unremembered. The library decides whether you were brave or left alone.', correction: 'You have always been an only child.' },
    { title: 'Greyhaven: The Open Door', copy: 'The town sits on a map that has not been printed. Every radio is facing the sea. At 11:17, every door opens toward the shore.', answer: 'The town record knows a future still arriving. Its first line is written in your handwriting.', correction: 'Greyhaven has never been on a map.' },
    { title: 'The House at No. 19', copy: 'A family estate stands on the eastern hill. The entrance hall is longer than the house. A second set of footprints returns upstairs after the flood.', answer: 'The house has copied your memory backward, making the survivor the visitor and the visitor the survivor.', correction: 'No. 19 was demolished before you were born.' },
    { title: 'The Last Tenant', copy: 'Apartment 14-A contains a key to every room you have ever lived in. The elevator has descended nineteen years, but the doors open in the present.', answer: 'You were never the new tenant. The library admits this only because you have been reading too long.', correction: 'You have never lived in Apartment 14-A.' }
  ];
  const initial = () => ({ started:false, index:-1, searched:0, answers:0, awareness:0, finished:false, past:['The rain began after you left the station.'], log:['The doors appear with the shadow of the eclipse.'] });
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
    if(state.index>=records.length-1){showEnding(false);return}
    state.index++;
    state.searched++;
    state.awareness=Math.min(5,state.awareness+(state.index>=2?2:1));
    const record=records[state.index];
    $('result-number').textContent=`${String(state.index+1).padStart(3,'0')} / PALE`;
    $('result-title').textContent=record.title;
    $('result-copy').textContent=record.copy;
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
    leave.onclick=()=>{addLog(`The past changed: ${record.correction}`);$('result-title').textContent='Another reader is breathing in the margins.';$('result-copy').textContent='The answer is gone, but the correction remains. Search again before the eclipse ends.';$('record-actions').innerHTML='<button id="next-button" type="button">SEARCH THE NEXT RECORD ↗</button>'; $('next-button').onclick=()=>{renderResultEmpty()};render()};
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
  function showEnding(survived){
    if(state.finished)return;
    state.finished=true;save();
    const aware=state.awareness>=5;
    $('ending-eyebrow').textContent=aware?'THE LIBRARY HAS YOUR NAME':'ENDING / THE LAST RECORD';
    $('ending-title').textContent=aware?'You leave in a world that has always existed.':'The eclipse ends before the correction does.';
    $('ending-copy').textContent=aware
      ?'By the time you close the final volume, the city outside is written on the same pale paper. Cars become margin notes. Doors open onto revised rooms. You remember a life that begins in the library—and, in the corner of the final book, your name is crossed out in your own hand.'
      :'You carry the revised memories into the street. The eclipse is over, but one detail keeps returning: an only sibling, an unbuilt tower, a door that never opened. Behind you, the library folds into shadow. It is gone until the next eclipse.';
    $('ending-modal').showModal();
  }
  function restart(){
    localStorage.removeItem(KEY);state=initial();$('ending-modal').close();$('query').value='';$('result-number').textContent='000 / EMPTY';$('result-title').textContent='The library has no entrance.';$('result-copy').textContent='At noon, every window in the reading room turns black. Search for the answer you should not have wanted.';$('record-actions').innerHTML='';render();$('start-screen').showModal();
  }
  $('begin-game').onclick=begin;$('start-screen').addEventListener('cancel',e=>e.preventDefault());$('search-button').onclick=search;$('query').onkeydown=e=>{if(e.key==='Enter')search()};
  $('restart-button').onclick=()=>{if(confirm('Start over and erase every revised memory?'))restart()};
  $('clear-log').onclick=()=>{state.log=[];renderLog();save()};
  $('modal-close').onclick=()=>$('ending-modal').close();$('ending-restart').onclick=restart;
  render();
  if(!state.started)$('start-screen').showModal();
  if(state.finished)showEnding(true);
})();
