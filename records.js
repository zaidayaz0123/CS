function migrate5(){
 if(state.version5)return
 for(let i=0;i<6;i++){
  let d=state.work['project4_'+i]
  if(d){if(d.checked)d.previousPass=true;d.checked=false;if(!d.draft)d.draft=null}
 }
 if(state.draft[0]!=null&&!state.draft[0].includes('message')){state.work.originalGreeting=state.draft[0];delete state.draft[0]}
 state.version5=true
}
function trackTime(l){
 return '<p class=sub>'+(l.step===7?'Writing self-assessed · variation verified':state.work['practice'+l.id]?'Written practice · self-assessed':'Checked exercise')+'</p><label class=duration>Time spent in minutes <input type=number min=1 max=1440 value="'+(Number(state.work['minutes'+l.id])||'')+'" onchange="timeSpent('+l.id+',this)"></label>'
}
function timeSpent(i,el){
 if(el.value==='')delete state.work['minutes'+i]
 else if(el.checkValidity())state.work['minutes'+i]=Number(el.value)
 else return el.reportValidity()
 save()
}
function profile(){
 pendingRestore=null
 const n=lessons.filter(done).length,verified=lessons.filter(l=>state.work['verified'+l.id]).length,manual=lessons.filter(l=>state.work['practice'+l.id]).length
 let stats=[
 ['Checked missions since update',verified],['Written practice · self-assessed',manual],['Earlier completions retained',Math.max(0,n-manual-verified)],
 ['Maths · first calculation',proofs.filter((p,i)=>state.work['proof'+i]).length+' / 12'],
 ['Maths · full checks',proofs.filter((p,i)=>proofComplete(i)).length+' / 12'],
 ['Field projects · data checks',cases.filter((c,i)=>getCase(i).checked).length+' / 6'],
 ['Earlier two-sample passes',cases.filter((c,i)=>getCase(i).previousPass).length],
 ['Memos · self-reviewed',cases.filter((c,i)=>getCase(i).reviewed).length+' / 6'],
 ['Independent builds · self-assessed',builds.filter((a,i)=>a[3].split('|').every((_,j)=>state.work['p'+i+'-'+j])).length+' / 9'],
 ['Logged minutes',lessons.reduce((s,l)=>s+(Number(state.work['minutes'+l.id])||0),0)]]
 modal('My progress','<h2>'+n+' / '+lessons.length+' missions</h2>'+progress(n,lessons.length)+stats.map(([a,b])=>'<div class="between labrow"><small>'+a+'</small><strong>'+b+'</strong></div>').join('')+'<p>XP and daily quests reward completed practice. Earlier records keep their credit. Recheck field projects on the new samples. Time ranges are estimates until you log minutes.</p>'+(state.work.originalGreeting?'<details><summary>Earlier greeting draft</summary><pre>'+esc(state.work.originalGreeting)+'</pre></details>':'')+'<h3>Progress backup</h3><p>Saved on this browser. Export your progress, code, exam and notes before clearing data. Only restore your own files.</p>'+button('Export backup','backup5()','btn primary')+' <label class=btn>Restore file<input type=file aria-label="Restore file" accept=".json" onchange="preview5(this.files[0])"></label><div id=restoreInfo role=status></div>')
}
function backup5(){
 const a=document.createElement('a')
 a.download='ByteQuest-progress-v5.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'ByteQuest-5',data:state})],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let pendingRestore
function parseBackup(raw){
 let b=JSON.parse(raw),s=b.data
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
 const valid=i=>Number.isInteger(i)&&!!lessons[i]
 const must=v=>{if(!v)throw Error('Invalid backup')}
 must(b.format==='ByteQuest-5'&&obj(s)&&s.version5&&Number.isInteger(s.w)&&!!worlds[s.w])
 for(let k of ['done','work','days','draft','inputs','badges','misses'])must(obj(s[k]))
 for(let [i,x] of Object.entries(s.done))must(valid(+i)&&obj(x)&&Number.isInteger(x.step)&&Number.isInteger(x.due))
 for(let a of Object.values(s.days))must(Array.isArray(a)&&a.every(valid))
 for(let x of Object.values(s.misses))must(Number.isInteger(x))
 for(let [k,x] of Object.entries(s.work)){
  if(k.startsWith('minutes'))must(Number.isInteger(x)&&x>0&&x<=1440)
  if(k.startsWith('project4_'))must(obj(x)&&Array.isArray(x.memo)&&x.memo.length===3&&x.memo.every(t=>typeof t==='string')&&typeof x.extra==='string'&&(!x.ratings||Array.isArray(x.ratings)&&x.ratings.every(n=>[0,1,2].includes(n))))
 }
 for(let [k,x] of Object.entries(s.work))if(k.startsWith("battle")||k.startsWith("clean"))must(Number.isInteger(x)&&x>=0)
 must(s.score==null||Number.isInteger(s.score))
 must(s.rotation==null||Number.isInteger(s.rotation)&&s.rotation>=0)
 if(s.sitting){
  let e=s.sitting
  must(e.items.length===24&&e.items.every(i=>Number.isInteger(i)&&(i<0?assessment[-1-i]:valid(i)))&&Number.isInteger(e.pos)&&e.pos>=0&&e.pos<=24&&obj(e.drafts)&&Array.isArray(e.errors)&&e.errors.every(i=>Number.isInteger(i)&&i>=0&&i<24))
 }
 return s
}
async function preview5(file){
 if(!file)return
 pendingRestore=null
 try{
  if(file.size>1e7)throw Error()
  let s=parseBackup(await file.text());pendingRestore=s
  $('#restoreInfo').innerHTML='<p>File contains '+Object.keys(s.done).length+' completed missions and '+Object.keys(s.draft).length+' code drafts. Restoring replaces this browser’s progress, including any saved exam. Export your current backup first.</p>'+button('Replace local progress','apply5()')+' '+button('Cancel','profile()','link')
 }catch{$('#restoreInfo').textContent='Could not read this ByteQuest v5 backup. Your current progress is unchanged.'}
}
function apply5(){
 if(!pendingRestore)return
 try{localStorage.setItem('byte3',JSON.stringify(pendingRestore))}catch{$('#restoreInfo').textContent='Storage is full. Current progress is unchanged.';return}
 state=pendingRestore;pendingRestore=null;w=state.w;dialog.close();page(0)
}
function findLessons(s){
 const q=s.toLowerCase().trim(),has=x=>JSON.stringify(x).toLowerCase().includes(q)
 if(!q){$('#matches').innerHTML='';return}
 const other=[]
 function addRow(label,fn){other.push(button(esc(label),fn,'row option'))}
 proofs.forEach((p,i)=>{if(has([p,reasoning5[i]]))addRow('Maths lab · '+p.title,'showProof('+i+')')})
 cases.forEach((c,i)=>{if(has([c,examples5[i]]))addRow('Field project · '+c.name,'casePage('+i+')')})
 builds.forEach((b,i)=>{if(has(b))addRow('Independent build · '+b[0],'startProject('+i+')')})
 const found=ordered.filter(l=>(l.unit==null||l.step===0)&&has([worlds[l.w],[l.title,l.body,l.task,l.challenge,l.solution,l.hint,l.code,l.full,l.example,l.answer],depth[l.unit],basics[l.id],transfer5[l.unit]]))
 $('#matches').innerHTML='<p>'+(found.length+other.length)+' matches</p>'+other.join('')+found.map(l=>row(l)).join('');paint()
}
