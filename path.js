const picks=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[j],b[i]]=[b[i],b[j]]}return b}
for(let item of notes) lessons.push({...item,study:true,id:lessons.length})
const ordered=worlds.flatMap((name,w)=>{
 let arr=lessons.filter(l=>l.w===w),study=arr.filter(l=>l.study),code=arr.filter(l=>!l.study&&!l.project),projects=arr.filter(l=>l.project)
 let path=w===2?code.slice(0,9):[]
 if(w===2)code.splice(0,9)
 if(w===9)path.push(...code)
 else for(let i=0;i<study.length;i++){path.push(study[i]);path.push(...code.slice(Math.floor(i*code.length/study.length),Math.floor((i+1)*code.length/study.length)))}
 if(!study.length&&w!==9)path.push(...code)
 return [...path,...projects]
})
const snippets={
 py:'print("Hello, Python!")',
 sql:'SELECT * FROM items;\nSELECT * FROM sales;',
 c:'#include <stdio.h>\nint main(){\n    printf("Hello, world!");\n    return 0;\n}',
 html:'<!doctype html>\n<style>body{font:20px system-ui;color:#493a88}button{padding:12px}</style>\n<h1>My counter</h1>\n<button>Clicks: 0</button>\n<script>\nlet clicks=0;\nconst button=document.querySelector("button");\nbutton.onclick=()=>button.textContent="Clicks: "+(++clicks);\n</script>',
 js:'const scores=[12, 18, 23];\nconsole.log(scores.filter(x=>x>=15));'
}
const labNames={py:'Python',sql:'SQL',c:'C',html:'Web',js:'JavaScript'}
function workshop(){return '<div class=card><h3>'+icon('code-xml')+' Code playgrounds</h3><p>Experiment in a fresh workspace.</p><div class="flex actions">'+Object.keys(snippets).map(k=>button(labNames[k],"openLesson(-1,'"+k+"')","chip")).join('')+'</div></div>'}
function getLink(l){if(l.unit!=null)return chapterMedia(l);let a=guide(l.w);return '<a target=_blank rel=noopener class=link href="'+a[2]+'">Explore more · '+a[0]+' ↗</a>'+videoLink(l)}
function transfer(id){let l=lessons[id];openLesson(-1,l.lang||'py',l.study?l.example:state.draft[id]??l.code)}
let exam=null
function retry(l){if(exam){exam.miss++;if(exam.final){exam.errors.add(exam.pos);persistExam()}}if(l){state.misses[l.id]=(state.misses[l.id]||0)+1;save()}}
function bossCard(q){return '<div class=card><h3>'+icon('trophy')+' '+(state.badges[q]?'Badge earned':'Boss battle')+'</h3><p>Pass mixed checks and a rotating coding task on two different days without retries.</p>'+button('Start battle','startBoss('+q+')','btn wide')+'</div>'}
function notePage(l){
 let answers=picks([l.answer,...l.wrong])
 main.innerHTML=topbar(l)+stair(l)+'<div class="grid lesson"><div><section class=card><div class=tag>'+pad(l.w+1)+' · '+worlds[l.w]+'</div><h2 style="margin-top:15px">'+esc(l.title)+'</h2>'+(l.quiz!=null?'<p>Apply what you learned. Choose one answer. Only the first attempt counts.</p>':exam||tab===1?'<p>Use the example to answer the question.</p><pre>'+esc(l.example)+'</pre>':'<p>'+esc(l.body)+'</p><h3>Worked example</h3><pre>'+esc(l.example)+'</pre>'+deepPanel(l)+getLink(l))+'</section></div><section><div class=card><h3>Quick check</h3><p>'+esc(l.task)+'</p><div id=choices>'+answers.map((a,i)=>button(esc(a),'answerQuiz('+i+')','row option')).join('')+'</div><div role=status id=response></div></div><div id=result></div></section></div>'
 window.answerQuiz=i=>{
 let el=$('#choices').children[i]
 if(answers[i]!==l.answer){retry(l);el.disabled=true;el.classList.add('error');$('#response').innerHTML='<p>'+esc(l.hint)+'</p>';return}
 $('#choices').innerHTML='<p class=mint>Correct · '+esc(l.answer)+'</p>'
 $('#response').innerHTML='<p>'+esc(l.hint)+'</p>'
 if(exam||l.unit!=null||tab===1&&done(l)){finish(l);return}
 $('#result').innerHTML='<div class=card><h3>Try it yourself</h3><p>'+esc(l.challenge)+'</p><textarea aria-label="Your working" placeholder="Write your answer, steps or code here…" id=working>'+esc(state.work[l.id]||'')+'</textarea><p class=sub>This part is self-checked. Compare your reasoning with the worked answer.</p>'+button('Compare answers','compareWork()','btn primary')+'<div id=worked></div></div>'
 $('#working').oninput=e=>{state.work[l.id]=e.target.value;save()}
 window.compareWork=()=>{if(!$('#working').value.trim()){$('#worked').innerHTML='<p>Give it a try first, even if you’re unsure.</p>';return}
 $('#worked').innerHTML='<pre>'+esc(l.solution)+'</pre><div class="flex actions">'+button('Got it','finish(current)','btn primary')+button('Review later','flagReview()')+'</div>';$('#worked').scrollIntoView({block:'nearest'})}
 $('#result').scrollIntoView({block:'nearest'})
 }
 paint()
}
function flagReview(){retry(current);if(done(current))state.done[current.id].due=day();save();$('#result').innerHTML='<div class=card><h3>Saved for review</h3><p>No completion credit added. Find this in Priority review.</p>'+button('Practice','page(1)')+'</div>'}
function finish(l){
 let r=$('#result')
 if(exam){exam.pos++;persistExam();if($('#skipExam'))$('#skipExam').disabled=true;r.innerHTML+='<div class=card><h3>Check passed</h3><p>'+exam.pos+' / '+exam.items.length+' checks</p>'+button(exam.pos===exam.items.length?'See result':'Next check','nextBoss()','btn primary')+'</div>';return}
 delete state.misses[l.id]
 if(l.step===7||l.study&&l.unit==null)state.work['practice'+l.id]=true
 else state.work['verified'+l.id]=true
 let old=done(l),d=day(),step=old?Math.min(3,old.step+(old.due<=d?1:0)):0
 if(!old||old.due<=d)state.done[l.id]={step,due:d+[1,3,7,14][step]}
 let today=state.days[d]??=[];if(!today.includes(l.id))today.push(l.id)
 if(tab===0)state.w=w=l.w
 save();header()
 let next=ordered.slice(ordered.findIndex(item=>item.id===l.id)+1).find(a=>tab!==2||a.project)
 if(l.study||[1,2,7].includes(l.step)){r.innerHTML='';if(l.unit!=null)main.querySelectorAll('section.card button').forEach(b=>b.disabled=true)}
 r.innerHTML+='<div class=card><h3 class=mint>Mission complete! '+(old?'':'+'+points(l)+' XP')+'</h3><p>Explain what you learned in one sentence before moving on.</p>'+trackTime(l)+ (next&&tab!==1?button('Next · '+esc(next.title),'advance('+next.id+')','btn wide'):button('Back to '+navs[tab],'page(tab)'))+'</div>';paint();r.scrollIntoView({block:'nearest'})
}
function searchBox(){return '<div class=card><label for=search><h3>Find a lesson</h3></label><input id=search placeholder="Search Python, SQL, attention…" oninput="findLessons(this.value)"><div id=matches></div></div>'}
function topbar(l){return '<div class=between>'+(exam?.final&&exam.pos<23?button('Move to end','skipCheck()','chip').replace('<button','<button id=skipExam'):'')+button(icon('chevron-left')+(exam?(exam.final?'Exit exam':'Exit battle'):navs[tab]),'page(tab)','chip')+'<span class=tag>'+(exam?(exam.final?'EXAM ':'BATTLE ')+(exam.pos+1)+' / '+exam.items.length:l?'WORLD '+pad(l.w+1):'FREE PLAY')+'</span></div>'}
