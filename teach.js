function studyLinks(){
 return '<section class="card studytools"><h3>Go deeper</h3>'+button(icon('sigma')+' Maths lab · 12 derivations','mathIndex()','btn wide')+button(icon('briefcase')+' Field projects · 6 datasets','page(2)','btn wide')+'</section>'
}
function deepPanel(l){
 let d=depth[l.unit]||basics[l.id]
 if(!d)return ''
 let links=proofs.map((p,i)=>p.rel===l.unit?button(icon('sigma')+esc(p.title),'showProof('+i+')','btn wide'):'').join('')
 return '<div class=insight><div class=tag>UNDER THE HOOD</div><h3>Why it works</h3><p>'+esc(d[0])+'</p><h3>Follow the steps</h3><p class=trace>'+esc(d[1])+'</p><div class=trap><strong>Easy mistake</strong><p>'+esc(d[2])+'</p></div><h3>Change one thing</h3><p>'+esc(d[3])+'</p><details><summary>Compare your reasoning</summary><p class=trace>'+esc(d[4])+'</p></details>'+links+'</div>'
}
function deepFold(l){
 let s=deepPanel(l)
 return s?'<details class=deepfold><summary>Explore the reasoning</summary>'+s+'</details>':''
}
function mathsStart(){
 clearTimeout(timer);worker?.terminate();worker=null;exam=null;current=null;tab=1;header();scrollTo(0,0)
}
function mathIndex(){
 mathsStart()
 let n=proofs.filter((p,i)=>proofComplete(i)).length
 main.innerHTML='<div class=between>'+button(icon('chevron-left')+' Practice','page(1)','chip')+'<span class=tag>'+n+' / '+proofs.length+' SOLVED</span></div><section class=brief><h1>Maths lab</h1><p>Work through the reasoning one line at a time. Predict what will change, move the slider, then solve a fresh problem. Start with the mean if you’re new to equations.</p></section><div class=catalog>'+proofs.map((p,i)=>'<button class=row onclick="showProof('+i+')"><div class=tile>'+(proofComplete(i)?icon('check'):pad(i+1))+'</div><div class=grow><strong>'+esc(p.title)+'</strong><div class=sub>'+esc(p.topic)+'</div></div>'+icon('chevron-right')+'</button>').join('')+'</div>'
 paint()
}
function showProof(i){
 mathsStart()
 let p=proofs[i], [label,min,max,step,val]=p.slider
 main.innerHTML='<div class=between>'+button(icon('chevron-left')+' Maths lab','mathIndex()','chip')+'<span class=tag>'+pad(i+1)+' / 12 · '+p.topic+'</span></div><section class=brief><h1>'+esc(p.title)+'</h1><p>'+esc(p.hook)+'</p></section><div class="grid maths"><section class=card><h3>What we assume</h3><p>'+esc(p.defs)+'</p><details><summary>Read the symbols</summary><p>Σ means add the terms. A superscript ² squares a number. √ asks for its nonnegative square root. A subscript i picks an item. A bar over a letter means its average here. Δ means change. The derivative dL/dw tells you how fast L changes as w moves. ∂ holds the other variables fixed. E is an average weighted by probability. Var measures average squared distance from that average. A superscript T swaps rows and columns.</p></details>'+p.steps.map(([why,eq],j)=>'<div class=reason><span class=tag>STEP '+pad(j+1)+'</span><p>'+esc(why)+'</p><div class=formula>'+katex.renderToString(eq,{displayMode:true,throwOnError:false})+'</div></div>').join('')+'<div class=trap><strong>Where to be careful</strong><p>'+esc(p.limit)+'</p></div>'+button('Apply it · '+esc(units[p.rel].title),'tab=0;advance('+units[p.rel].start+')','btn wide')+'</section><aside><section class=card><h3>Try a different value</h3><p>Predict the direction of change first.</p><label for=variable>'+esc(label)+'</label><div class="flex actions"><input type=range id=variable min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" oninput="vary('+i+')"><output class=mint id=val></output></div><div id=statsLab></div></section><section class=card><div class=tag>YOUR TURN</div><p>'+esc(p.question)+'</p><form class="flex actions" onsubmit="solveProof('+i+');return false"><input required type=number step=any id=numeric placeholder="Your answer" aria-label="Numeric answer">'+button('Check','','btn primary')+'</form><p id=verdict role=status>'+(state.work['proof'+i]?'✓ Previously solved':'')+'</p><details id=reasoning><summary>Show worked solution</summary><p>'+esc(p.work)+'</p></details></section>'+reasonPanel(i)+button(i===11?'Return to maths lab':'Next · '+esc(proofs[i+1].title),i===11?'mathIndex()':'showProof('+(i+1)+')','btn wide')+'</aside></div>'
 vary(i);paint()
}
function vary(i){
 const x=Number($('#variable').value)
 $('#val').textContent=fmt(x)
 $('#statsLab').innerHTML=proofs[i].calc(x).map(([name,y])=>'<div class="between labrow"><small>'+esc(name)+'</small><strong>'+esc(typeof y==='number'?fmt(y):y)+'</strong></div>').join('')
}
function solveProof(i){
 let v=$('#numeric').value
 if(!v.trim())return
 const ok=Math.abs(Number(v)-proofs[i].answer)<1e-6
 $('#verdict').textContent=ok?'✓ Correct. Compare your steps, then complete the reasoning check.':firstHint(i,+v)
 if(ok){state.work['proof'+i]=true;save();$('#reasoning').open=true}
}
