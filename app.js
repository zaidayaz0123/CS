const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),icon=n=>'<i data-lucide="'+n+'"></i>',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),paint=()=>lucide.createIcons()
const alien=['..a.....a..','...a...a...','..aaaaaaa..','.aaaaaaaaa.','aaa..a..aaa','aaaaaaaaaaa','a.aaaaaaa.a','a.a.....a.a','...aa.aa...'],chest=['.......y........','...y...o....y...','..kkkkkkkkkkk...','.kyyyyyyyyyyyk..','.kyooorroooryk..','.kyoorrroorryk..','.kyrrrrrrrrryk..','kyyyyyyyyyyyyyk.','kookkkwwwkkkook.','kyorroykyrror yk.','kyorroyyyrror yk.','kyorrrrrrrrrryk.','kyyyyyyyyyyyyyk.','.kkkkkkkkkkkkk..'].map(x=>x.replace(' ',''))
function pix(rows,cls='',a='#62edbf'){return '<svg class="pixel '+cls+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+rows.map((r,y)=>[...r].map((c,x)=>c=='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+({a,k:'#30162a',y:'#ffd449',o:'#ff9434',r:'#b5412a',w:'#fff9b1'})[c]+'"/>').join('')).join('')+'</svg>'}
$('#alien').innerHTML=pix(alien)
let state=JSON.parse(localStorage.getItem('byte3')||'{"done":{},"draft":{},"days":{},"w":0}'),tab=0,w=state.w,worker,timer
if(!state.v2){state.w=Object.keys(state.done).length||Object.keys(state.draft).length?oldWorlds[state.w]:0;w=state.w;state.v2=true}
state.work??={};state.badges??={};state.misses??={};state.inputs??={}
const save=()=>{try{localStorage.setItem('byte3',JSON.stringify(state))}catch{if(!$('#storageWarning'))document.body.insertAdjacentHTML('afterbegin','<p id=storageWarning>Browser storage is full. Progress will last for this tab only.</p>')}},day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000),done=l=>state.done[l.id],list=()=>ordered.filter(l=>l.w===w),points=l=>l.project?50:20,now=()=>list().find(l=>!done(l))||list()[0],navs=['Learn','Practice','Projects','Library'],ico=['map','swords','blocks','book-open'],symbols=['terminal','box','calculator','type','rocket','git-branch','repeat','braces','layers','brain']
function header(){
let streak=0,d=day();if(!state.days[d])d--;while(state.days[d--])streak++
$('nav').innerHTML=navs.map((n,i)=>'<button class="'+(i==tab?'sel':'')+'" onclick="page('+i+')">'+icon(ico[i])+n+'</button>').join('')
$('.stats').innerHTML='<button onclick="profile()" class="fire" title="Day streak">'+icon('flame')+' '+streak+'</button><button onclick="profile()">'+icon('zap')+' '+lessons.filter(done).reduce((s,l)=>s+points(l),0)+' XP</button><button class=avatar aria-label="My progress" onclick="profile()">'+pix(alien,'','#f3e5ff')+'</button>'
}
function modal(title,html){dialog.innerHTML='<div class="between head"><h3>'+title+'</h3><button aria-label="Close" onclick="dialog.close()">'+icon('x')+'</button></div>'+html;dialog.showModal();paint()}
const progress=(a,b)=>'<div class=track><div style="width:'+Math.min(100,100*a/b)+'%"></div></div>'
function worldsMenu(){modal('Choose a world',worlds.map((n,i)=>{let a=lessons.filter(l=>l.w==i);return '<button class="row '+(i===w?'active':'')+'" onclick="choose('+i+')"><span class=mint>'+pad(i+1)+'</span><strong class=grow>'+(state.badges[i]?'★ ':'')+n+'</strong><small>'+a.filter(done).length+' / '+a.length+'</small></button>'}).join(''))}
function choose(i){dialog.close();state.w=w=i;save();page(0)}
const button=(label,fn,cls='btn')=>'<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'
function row(l,compact=false){let active=l===now()&&!done(l)&&tab==0;return '<button class="row '+(done(l)?'done':active?'active':'')+'" onclick="openLesson('+l.id+')"><div class=tile>'+icon(done(l)?'check':l.project?'rocket':l.study?'book-open':symbols[l.id%10])+'</div><div class=grow><strong>'+esc(compact===true&&l.unit!=null?stages[l.step]:l.title)+'</strong><div class=sub>'+(tab?worlds[l.w]:l.assignment?'Problem set':l.unit!=null?(l.step===8?'Practical test':[3,4,5,6].includes(l.step)?labNames[l.lang||'py']+' exercise':'Interactive lesson'):l.project?'Project':l.study?'Interactive lesson':labNames[l.lang||'py']+' exercise')+' &nbsp;·&nbsp; '+(state.work['minutes'+l.id]|| (l.assignment?'20–45':l.project?'15–35':l.study?'5–12':l.step===1?'3–6':'8–18'))+' min</div></div><span class=xp>'+(done(l)?'Completed':'+'+points(l)+' XP')+'</span><span class=circle>'+icon(active?'play':done(l)?'circle-check':'chevron-right')+'</span></button>'}
function sandbox(){return labDeck()}
function page(i){exam=null;clearTimeout(timer);worker?.terminate();worker=null;tab=i;header();scrollTo(0,0)
let a=list(),n=a.filter(done).length,count=state.days[day()]?.length||0
if(!i){main.innerHTML=`<section class=hero><canvas width=560 height=156></canvas><div class=tag>${icon('flag')} WORLD ${pad(w+1)} / 18</div><h1>${worlds[w]}</h1><p>${intros[w]}</p>${button(icon('play')+(n===a.length?'Review world':n?'Continue learning':'Start learning'),'openLesson('+now().id+')','btn primary')}</section>
<div class=grid><section><div class="between head"><h2>Mission path</h2>${button(icon('map')+'All worlds'+icon('chevron-down'),'worldsMenu()','chip')}</div>${curriculum(a)}${w<17?button('Next world · '+worlds[w+1],'choose('+(w+1)+')','btn wide'):''}</section><aside>
<div class=card><div class=between><h3>${icon('crosshair')} Daily quest</h3><small>${icon('sun')} Today</small></div><div class="flex quest">${pix(chest,'chest')}<div><b>${count>=3?'Quest complete!':'Complete 3 missions'}</b><div class="sub xp">${count>=3?'Treasure unlocked':'Unlock a treasure chest'}</div></div></div>${progress(count,3)}<div class=between><small>${Math.min(3,count)} / 3 missions</small><small class=mint>${Math.floor(Math.min(3,count)*100/3)}%</small></div>${count>=3?button('Open treasure','treasure()','link'):''}</div>
<div class=card><div class=between><h3>${icon('orbit')} World progress</h3><small>${n} / ${a.length}</small></div>${progress(n,a.length)}<small>${n===a.length?'World complete!':'Up next · '+now().title}</small></div>${button(icon('library')+' Browse all chapters','mapUnits()','btn wide explore')}${studyLinks()}${bossCard(w)}${workshop()}${sandbox()}</aside></div>`;landscape()}
if(i===1){let due=ordered.filter(l=>state.misses[l.id]||(done(l)&&done(l).due<=day())).sort((a,b)=>(state.misses[b.id]||0)-(state.misses[a.id]||0)),past=lessons.filter(l=>done(l)&&!due.includes(l));main.innerHTML='<h2>Practice arena</h2><p>Recall a solution before revealing a hint. Reviews return after 1, 3, 7 and then 14 days.</p><div class=grid><section><h3 class=head>Priority review · '+due.length+'</h3>'+ (due.slice(0,24).map(row).join('')||'<p>All caught up. Try a fresh challenge below.</p>')+'<h3 class=head>Quick practice</h3>'+picks(past.length?past:list()).slice(0,10).map(row).join('')+'</section><aside>'+button('Problem sets','setMenu()','btn wide explore')+studyLinks()+examPanel()+workshop()+bossCard(w)+sandbox()+button('Random challenge','openLesson(Math.floor(Math.random()*lessons.length))','btn wide')+'</aside></div>'}
if(i===2)main.innerHTML=caseList()+'<h2>Project lab</h2><p>Build small programs and document your final experiment.</p>'+button('Independent builds','portfolio()','btn primary')+' '+button('Quant research notebook','reportLab()','btn primary')+'<br><br><div class=catalog>'+ordered.filter(l=>l.project).map(row).join('')+'</div><h3 style="margin-top:30px">Independent portfolio challenges</h3><p>Take these further in a notebook or VS Code. Use the Library for tools and longer courses.</p>'+['Audit a fictional portfolio|Read a CSV of trades with pandas. Check for duplicates and missing fees. Reconcile net profit with a hand calculation. Write three tests and publish a README with fake data only.','Test a demand forecast|Use a public daily sales dataset. Plot weekly patterns, hold back the final month, compare a seven-day baseline to a scikit-learn tree using MAE. Document where each fails.','Ship a classifier|Train a small neural network on handwritten digits. Save a validation set for tuning, inspect a confusion matrix, and test once on unseen digits. Build an API with input checks and log changes in accuracy.'].map(x=>'<div class=card><h3>'+x.split('|')[0]+'</h3><p>'+x.split('|')[1]+'</p></div>').join('')
if(i===3)main.innerHTML='<h2>Learning library</h2><p>Search the full curriculum or open a companion course.</p>'+button('Browse all chapters','mapUnits()','btn primary')+'<br><br>'+studyLinks()+searchBox()+'<div class=catalog>'+resources.map((r,j)=>'<a class=row target=_blank rel=noopener href="'+r[2]+'"><div class=tile>'+icon(j===0||j===4?'video':'book-open')+'</div><div class=grow><strong>'+r[1]+'</strong><div class=sub>'+r[0]+'</div></div>'+icon('external-link')+'</a>').join('')+'</div>'
paint()}
function treasure(){modal('Secret pixel pet',pix(alien,'',['#ffc155','#9af','#ff849d'][day()%3])+'<p>You found today’s pixel pet! Try this bonus puzzle in the playground. Can you print a staircase of five stars using one loop?</p><details><summary>Reveal a solution</summary><pre>for i in range(1, 6):\n    print("*" * i)</pre></details>')}
let current,starter,language,draftKey
function openLesson(id,lang='py',sample=null,battle=false){
if(!battle)exam=null
worker?.terminate();worker=null;clearTimeout(timer);scrollTo(0,0)
let l=current=lessons[id]
if(l?.study)return notePage(l)
if(l?.unit!=null&&[1,2,6,7].includes(l.step))return openActivity(l)
openEditor(l,lang,sample)
}
function openEditor(l,lang='py',sample=null){
current=l
let id=l?.id??-1
language=l?.lang||lang;draftKey=l?id:language==='py'?-1:'free'+language
starter=l?.code??sample??snippets[language]
let review=exam||l&&done(l)&&tab===1
let help={py:'Use print() for output. NumPy, pandas, Matplotlib, Seaborn, Flask (test client), XGBoost, scikit-learn and pytest load on demand. The first import can take a minute. Files last only in this session.',sql:'Run SQLite statements on a practice shop. Each run restores the two original tables. Separate statements with semicolons.',c:'A teaching interpreter for a subset of C syntax. Use stdio.h and printf. System libraries and full native C features are unavailable.',html:'Edit a self-contained page with HTML, CSS and JavaScript. Your preview is isolated and external resources are disabled.',js:'Try console.log(), or use tf. for TensorFlow.js on the CPU. For DOM practice, use Web.'}
main.innerHTML=topbar(l)+(l?stair(l):"")+`<div class="grid lesson"><section class=card><h2>${l?esc(l.title):labNames[language]+' playground'}</h2>${l?`${exam?(l.assignment?'<p>'+esc(l.body)+'</p>':''):'<p>'+esc(l.body)+'</p><h3>Example</h3><pre>'+esc(l.example)+'</pre>'}<h3>Your mission</h3><p>${esc(l.task)} ${esc(req5[checkID(l)]||"")} ${changed5[checkID(l)]?"Keep the starter inputs for the second test.":""}</p><small>Expected output</small><pre>${esc(l.out)}</pre>${exam?'':button(icon('lightbulb')+' Hint','reveal(1)')+'<br>'+button('Show solution','reveal(2)','link')+'<div id=hint></div><br>'+deepFold(l)+getLink(l)}`:'<p>'+help[language]+'</p>'}${language==='sql'?'<pre>'+schema+'</pre><small>Tables reset on every run.</small>':''}${l?'':workshop()}</section>
<section><div class=editor><div class="between tools"><strong>mission.${language} ${language==='sql'?'· SQLite':''}</strong>${button(icon('rotate-ccw')+' Reset','resetCode()','link')}</div><textarea spellcheck=false autocapitalize=off autocomplete=off aria-label="Code editor" rows="${Math.max(9,starter.split('\n').length+4)}">${esc(exam?.final?exam.drafts[id]??starter:review||sample?starter:state.draft[draftKey]??starter)}</textarea></div>${['py','c'].includes(language)?'<details '+(l?.input?'open':'')+'><summary>Program input · one line per response</summary><textarea id=stdin aria-label="Program input">'+esc(state.inputs[draftKey]??l?.input??'')+'</textarea></details>':''}<div class="between actions">${button(icon('play')+(language==='html'?'Preview':'Run code'),'run()','btn primary')}<small>Ctrl + Enter</small></div><div aria-live=polite id=result><pre>Output will appear here.</pre></div></section></div>`
let t=$('textarea');t.oninput=()=>{if(exam?.final){exam.drafts[id]=t.value;persistExam()}else if(!exam){state.draft[draftKey]=t.value;save()}$('#result').innerHTML=''}
if($('#stdin'))$('#stdin').oninput=e=>{state.inputs[draftKey]=e.target.value;save()}
t.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();t.setRangeText('    ',t.selectionStart,t.selectionEnd,'end');t.oninput()}if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}}
paint()
}
function resetCode(){if(document.querySelector("textarea").disabled)return;let t=$('textarea'),old=t.value;t.value=starter;t.oninput();$('#result').innerHTML=button('Undo reset','undo()','link');window.undo=()=>{t.value=old;t.oninput()}}
function reveal(n){$('#hint').innerHTML=!n?'':n===1?'<p>'+esc(current.hint)+'</p>':'<p>Read this, close it and try typing it from memory.</p><pre>'+esc(current.full||starter.replace('...',current.answer))+'</pre>'+button('Hide solution','reveal(0)','link')}
function initWorker(){worker=new Worker(language==='js'?'jsrunner.js':'runner.js');worker.onerror=()=>stop('Runtime could not load. Check your connection and try again.')}
function stop(msg){worker?.terminate();worker=null;clearTimeout(timer);$('#result').innerHTML='<pre>'+esc(msg)+'</pre>'}
function run(){
let t=$('textarea'),code=t.value,l=current,r=$('#result')
if(worker?.busy||t.disabled)return
if(l&&pendingDots(code,language)){r.innerHTML='<pre>Replace the three dots with your answer first.</pre>';return}
if(language==='html'){
 r.innerHTML='<iframe sandbox="allow-scripts" title="Web preview"></iframe>'
 r.firstChild.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'">'+code;return
}
if(!worker)initWorker()
worker.busy=true;r.innerHTML='<pre>Loading '+labNames[language]+' and imports…</pre>'+button('Stop','stop(&quot;Stopped.&quot;)','link')
timer=setTimeout(()=>stop('Loading timed out. Try again.'),120000)
worker.onmessage=({data:{out,error,start,columns,img,file}})=>{
clearTimeout(timer)
if(start){timer=setTimeout(()=>stop('Stopped after 30 seconds. Check whether your loop can end.'),30000);return}
worker.busy=false;if(code!==t.value)return
let output=String(out||'').trim()
r.innerHTML=(columns?'<small>'+esc(columns)+'</small>':'')+'<pre>'+esc(output||(error?'':'No text output.'))+'</pre>'+(img?'<img class=wide alt="Python chart" src="data:image/png;base64,'+img+'">':'')
if(file&&/^[A-Za-z0-9+/=]+$/.test(file))r.innerHTML+='<a class="btn wide" download="certificate.pdf" href="data:application/pdf;base64,'+file+'">Save certificate PDF</a>'
if(error){retry(l);r.innerHTML+='<pre class=error>'+esc(error)+'</pre>';return}
if(!l)return
if(l.debug&&code.trim()===starter.trim()){r.innerHTML+='<p>Find and change the faulty line first.</p>';return}
if(!matches(output,l.out)){retry(l);r.innerHTML+='<p>Compare your result with the target. Check spelling, order and the calculation.</p>';return}
if(exam){worker.terminate();worker=null;t.disabled=true;document.querySelector('[onclick="run()"]').disabled=true}
finish(l)}
worker.postMessage({code,...graded(l),lang:language,input:$('#stdin')?.value||'',seed})
}
function advance(id){if(tab===0){w=state.w=lessons[id].w;save()}openLesson(id)}
migrate5();save();page(0)
function modelLab(){
modal('Can you fit the line?',`<p>Each dot is a delivery. Distance is on the bottom axis and cost is on the left. Guess the cost per km. Move the slider until your line passes through the dots.</p><svg viewBox="0 0 320 180" style="width:100%;height:auto"><path d="M40 10V150H304" stroke="#888ba8" fill="none"/><g fill="#ddd" font-size="11">${[1,2,3,4].map(i=>'<text x="'+(37+i*60)+'" y="164">'+i+'</text><text x="14" y="'+(154-i*30)+'">'+i*3+'</text>').join('')}<text x="265" y="177">km</text><text x="3" y="10">₹</text></g><line id=fit x1=40 y1=150 x2=280 y2=110 stroke="#60efbf" stroke-width="3"/>${[1,2,3,4].map(i=>'<circle cx="'+(40+i*60)+'" cy="'+(150-i*30)+'" r="5" fill="#ffca58"/>').join('')}</svg><label>Cost per km <output id=cost></output><input class=wide style="accent-color:#63efc1" type=range min=0 max=5 step=.1 value=1 oninput="plot(this.value)"></label><p id=feedback></p>${button('Try the Python mission','dialog.close();openLesson(30)','btn wide')}`)
plot(1)
}
function plot(v){$('#fit').setAttribute('y2',150-40*v);$('#cost').textContent='₹'+Number(v).toFixed(1);$('#feedback').textContent='Average miss per delivery = ₹'+(2.5*Math.abs(3-v)).toFixed(2)+'. '+(v==3?'Perfect fit! Now predict the cost of 5 km. This toy rule will only work if the same rate continues.':v<3?'Your estimates are low. Try a steeper line.':'Your estimates are high. Try a flatter line.')}