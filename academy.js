const stages=['Learn the idea','Predict the output','Order the steps','Code · Part 1','Code · Part 2','Code · Part 3','Find the fault','Try a new case','Practical test']
const original=ordered.slice(),units=[]
function unitBuild(unit,k){
 const {w,code,gaps,tips,body,example,out,tests,title}=unit
 const start=lessons.length
 let group={...unit,start,k,items:[]}
 for(let step=0;step<9;step++){
   let l={...unit,id:lessons.length,w,unit:k,step,title:step===0?title:stages[step]+' · '+title,full:code,lang:unit.lang||'py',tests:tests||'',out:String(out).trim(),study:step===0}
   if(step>=3&&step<=5){
     const index=step-3
     l.code=code.replace(gaps[index],'...')
     l.hint=tips[index]+'\nLook at this line: '+code.split('\n').find(s=>s.includes(gaps[index].split('\n')[0])).trim().replace(gaps[index],'□')
     l.task='Replace the dots. '+tips[index]
   }
   if(step===8){
     l.title='Practical · '+title
     l.code=gaps.reduce((s,g)=>s.replace(g,'...'),code)
     l.hint=tips.join('\n')
     l.task='Complete all three missing parts.\n'+tips.map((t,i)=>(i+1)+'. '+t).join('\n')
     l.project=/portfolio app|PDF certificate|XGBoost|handwritten digits|TensorFlow.js|neural classifier|Iris field|PageRank|crossword|guessing game|spell checker|translator|forecast.*cost|Mad Libs|grayscale filter|price history|release a model/i.test(title)
   }
   lessons.push(l);group.items.push(l)
 }
 units.push(group)
}
chapters.forEach(unitBuild)
ordered.splice(0,ordered.length,...worlds.flatMap((n,q)=>[...original.filter(l=>l.w===q),...units.filter(g=>g.w===q).flatMap(g=>g.items)]))
const unitOf=l=>units[l.unit]
function outline(group,active=false){
 const n=group.items.filter(done).length
 return '<details class="module '+(active?'focus':'')+'" '+(active?'open':'')+'><summary><span class=tile>'+icon(n===9?'circle-check':'book-open')+'</span><strong class=grow>'+esc(group.title)+'</strong><small>'+n+' / 9</small>'+icon('chevron-down')+'</summary><div>'+group.items.map(l=>row(l,true)).join('')+'</div></details>'
}
function curriculum(a){
 const base=a.filter(l=>l.unit==null&&!l.assignment),next=now()
 return '<details class=foundation '+(next.unit==null?'open':'')+'><summary>Core lessons <small>'+base.filter(done).length+' / '+base.length+'</small></summary>'+base.map(l=>row(l)).join('')+'</details><div class="between head extra"><h3>In-depth chapters</h3><small>'+units.filter(g=>g.w===w).length+' chapters</small></div>'+chapterPath(w).map(g=>outline(g,g.k===next.unit)).join('')+a.filter(l=>l.assignment).map(l=>row(l)).join('')
}
function mapUnits(){
 modal('Chapter library','<p>Each chapter has nine activities. Jump to the explanation, coding practice or final test.</p>'+worlds.map((title,q)=>'<details class=foundation '+(q===w?'open':'')+'><summary>'+pad(q+1)+' · '+title+'</summary>'+chapterPath(q).map(u=>'<div class=jump><strong>'+esc(u.title)+'</strong><div class="flex actions">'+[0,3,8].map((s,i)=>button(['Study','Code','Test'][i],'dialog.close();advance('+(u.start+s)+')','chip')).join('')+'</div></div>').join('')+'</details>').join(''))
}
function stair(l){
 if(l.unit==null||exam)return ''
 let u=unitOf(l)
 return '<div class=steps><div class=between><small>'+esc(u.title)+'</small><small>'+ (l.step+1)+' / 9</small></div><div class=rail>'+u.items.map((s,i)=>'<button onclick="advance('+s.id+')" title="'+stages[i]+'" aria-label="'+stages[i]+'" class="'+(i===l.step?'current':done(s)?'passed':'')+'">'+(i+1)+'</button>').join('')+'</div></div>'
}
function openActivity(l){
 const u=unitOf(l), r=l.step
 let left='<h2>'+esc(u.title)+'</h2><p>'+esc(l.body)+'</p>'
 let right='<h3>'+stages[r]+'</h3>'
 const view=()=>{
 main.innerHTML=topbar(l)+stair(l)+'<div class="grid lesson"><section class=card>'+left+'<br>'+(exam?"":deepFold(l))+getLink(l)+'</section><section><section class=card>'+right+'<div id=respond role=status></div></section><div id=result></div></section></div>';paint()
 }
 if(r===1||r===7){
  left+='<pre>'+esc(u.code)+'</pre>'+(u.lang==='sql'?'<pre>'+esc(schema)+'</pre>':'')
  let ask=r===1?'Before running anything, predict the printed result. Keep each output on its own line. For SQL, put a vertical bar between columns.':u.challenge
  right+='<p>'+esc(ask)+'</p><textarea id=working aria-label="Your answer" placeholder="Write your answer here">'+esc(state.work[l.id]||'')+'</textarea>'+button(r===1?'Check prediction':'Compare answers','checkText()','btn primary')
  view()
  $('#working').oninput=e=>{state.work[l.id]=e.target.value;save()}
  window.checkText=()=>{
   let a=$('#working').value.trim(),target=r===1?u.out:u.solution,normalize=x=>String(x).trim().replaceAll('\r\n','\n')
   if(!a){$('#respond').innerHTML='<p>Make a prediction or write a first attempt.</p>';return}
   if(r===1&&matches(normalize(a),normalize(target))){$('#respond').innerHTML='<p class=mint>Correct prediction.</p>';finish(l);return}
   if(r===1)retry(l)
   $('#respond').innerHTML='<p>'+(r===1?'Check line breaks, spaces and punctuation. Numeric answers can use equivalent decimals.':'Self-check your reasoning against this solution.')+'</p><pre>'+esc(target)+'</pre><div class="flex actions">'+button(r===1?'Practise again':'My answer matches',r===1?'openLesson(current.id)':'confirmTransfer()')+button('Review later','flagReview()','link')+'</div>'
  };return
 }
 if(r===2){
  left+='<p>Rebuild the reference program by choosing the blocks in order. Some independent lines could run in other orders. Follow the chapter’s version here.</p><details><summary>Reference program</summary><pre>'+esc(u.code)+'</pre></details>'
  right+='<div id=placed></div><div id=bank></div>'
  view()
  let lines=u.code.split('\n').filter(s=>s.trim()),size=Math.max(1,Math.ceil(lines.length/6)),blocks=[]
  for(let i=0;i<lines.length;i+=size)blocks.push(lines.slice(i,i+size).join('\n'))
  let bank=picks(blocks),placed=[]
  if(bank.join()===blocks.join())bank.reverse()
  function render(){
   $('#placed').innerHTML='<pre>'+esc(placed.join('\n')||'Pick the first block below.')+'</pre>'
   $('#bank').innerHTML=bank.map((v,j)=>button(esc(v),'pickBlock('+j+')','blockpick')).join('')
  }
  window.pickBlock=j=>{
   if(bank[j]!==blocks[placed.length]){retry(l);$('#respond').innerHTML='<p>Check which values need to exist before this block. The next block starts with <b>'+esc(blocks[placed.length].trim().split(/\s+/)[0])+'</b>.</p>';return}
   placed.push(bank.splice(j,1)[0]);$('#respond').innerHTML='';render();if(!bank.length)finish(l)
  }
  render();return
 }
 if(r===6){
  let candidates=u.gaps.map((term,i)=>({term,i})).filter(x=>!x.term.includes('\n'))
  let {term,i}=candidates[0]||{term:u.gaps[0],i:0}
  const mistake=s=>{let swaps=[[/\bTrue\b/,'False'],[/\bFalse\b/,'True'],[/>=/,'<'],[/<=/,'>'],[/==/,'!='],[/\bsum\b/,'max'],[/\bmean\b/,'min'],[/\bmax\b/,'min'],[/\bmin\b/,'max'],[/\bSUM\b/,'AVG'],[/\b(desc|DESC)\b/,'ASC'],[/\bLEFT JOIN/,'INNER JOIN'],[/\bOLD\./,'NEW.'],[/\b1\b/,'0'],[/\b2\b/,'3'],[/\+/,'-'],[/[a-zA-Z_][\w]*/,v=>v.slice(0,-1)+v.slice(-1).repeat(2)]]
  for(let [re,rep] of swaps)if(re.test(s))return s.replace(re,rep);return s+'?'}
  let bad=mistake(term),badCode=u.code.replace(term,()=>bad),idx=u.code.slice(0,u.code.indexOf(term)).split('\n').length-1
  left+='<p>One expression was changed. Find the altered line, then repair the code. The intended output is shown below.</p><pre>'+esc(u.out)+'</pre>'
  right+=badCode.split('\n').map((s,j)=>s.trim()?button((j+1)+'  '+esc(s),'locateBug('+j+')','blockpick'):'').join('')
  view()
  window.locateBug=j=>{
   if(j!==idx){retry(l);$('#respond').innerHTML='<p>Check this clue. '+esc(u.tips[i])+'</p>';return}
   openEditor({...l,debug:true,code:badCode,task:'You found the changed line. Fix it and run the program. '+u.tips[i],hint:'The original fragment was '+term,full:u.code})
  }
 }
}
const clips={
 0:['HXV3zeQKqGY',13332],1:['HXV3zeQKqGY',14914],2:['HXV3zeQKqGY',12605],3:['HXV3zeQKqGY',0],
 15:['OtD8wVaFm6E'],22:['Q81RR3yKn30'],23:['NGf0voTMlcs'],24:['1dKRdX9bfIo'],27:['4jRBRDbJemM'],30:['i_LwzRVP7bg',5874],32:['J4Wdy0Wc_xQ'],34:['OtD8wVaFm6E'],35:['i_LwzRVP7bg',11593],36:['i_LwzRVP7bg',12226],43:['Ilg3gGewQ5U'],48:['eMlx5fFNoYc'],54:['rfscVS0vtbw',8421],56:['rfscVS0vtbw',10361],67:['D8RRq3TbtHU'],69:['WbzNRTTrX0g'],70:['WbzNRTTrX0g'],71:['HWQLez87vqM'],72:['HWQLez87vqM'],74:['QAZc9xsQNjQ'],75:['QAZc9xsQNjQ'],77:['2sjqTHE0zok'],82:['Ip3X9LOh2dk'],86:['P2LTAUO1TdA']}
function chapterMedia(l){
 let id=l.unit,[v,sec=0]=clips[id]||[['8mAITcNt710','8mAITcNt710','rfscVS0vtbw','e4fwY9ZsxPw','NKTfNv2T0FE','5NgNicANyqM','fNk_zzaMoSs','i_LwzRVP7bg','2sjqTHE0zok','HXV3zeQKqGY','1r-dFbPQ7Z8','r-uOLxNrNk8','i_LwzRVP7bg','Ilg3gGewQ5U','eMlx5fFNoYc','nLRL_NcnK-4','i_LwzRVP7bg','i_LwzRVP7bg'][l.w]]
 let url='https://www.youtube.com/watch?v='+v+'&t='+sec+'s'
 let link=guide(l.w)
 if(id===12)link=['Iris source · UCI','', 'https://archive.ics.uci.edu/dataset/53/iris']
 if(id===14)link=['Digits source · scikit-learn','','https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html']
 if(id===16||id===17)link=['TensorFlow.js','','https://www.tensorflow.org/js/guide/models_and_layers']
 if(l.w===10)link=['Flask testing','','https://flask.palletsprojects.com/en/stable/testing/']
 if(l.w===9)link=['MySQL reference','','https://dev.mysql.com/doc/refman/8.4/en/']
 return '<div class="flex actions"><a class=link href="'+url+'" target=_blank rel=noopener>'+icon('video')+' '+(sec?'Watch chapter':clips[id]?'Topic video':'Companion lecture')+' ↗</a><a class=link href="'+link[2]+'" target=_blank rel=noopener>'+link[0]+' ↗</a></div>'
}
function endFinal(){
 let missed=Array.from(exam.errors).map(i=>exam.items[i])
 state.score=24-missed.length;save();exam=null;page(1)
 modal('Your exam results','<h2>'+state.score+' / 24</h2>'+progress(state.score,24)+'<p>'+ (missed.length?'Review the tasks that took more than one attempt.':'Every answer passed on its first attempt.')+'</p>'+missed.map(l=>button(esc(l.title),'dialog.close();openLesson('+l.id+')','row option')).join(''))
}
const builds=[
 ['Newsroom spell checker',66,'Load two word lists and flag unknown words in short articles. Treat punctuation and letter case consistently.','Report total and unique unknown words separately.|Test empty input, punctuation and repeated errors.|Time a list lookup and a set lookup on the same sample.|Explain how memory use changes as your dictionary grows.'],
 ['Recover a photo contact sheet',65,'Create a binary archive of tiny images with a fixed header and a length field. Recover complete records and display a grayscale contact sheet.','Create three synthetic records and one truncated record.|Skip the incomplete record without reading past the end.|Verify dimensions and pixel values before showing images.|Explain how a misplaced length changes the next record.'],
 ['Campus library database',1,'Model books, authors, copies and loans. Start with an ER diagram. Translate it to SQLite, then describe what you would change in MySQL.','Handle books by multiple authors with a junction table.|Enforce a unique copy number and valid foreign keys.|Write a trigger that records returns.|List borrowers with overdue loans and test a rollback.'],
 ['Paper exchange',9,'Build on the Flask portfolio. Add a fictional opening cash balance, sales, trade history and an HTML holdings page. No broker or live funds are required.','Pass a valid buy and sell through the test client.|Reject overspending, negative amounts and excess sales.|Keep changes atomic across cash and holdings.|Reconcile ending cash and compare the web page with a direct SQL query.'],
 ['Campus route planner',69,'Represent buildings as vertices and travel times as edges. Compare a breadth-first search with a minimum-time search.','Show a map where fewer edges take longer.|Handle an unreachable building.|Confirm zero heuristic gives the same cost as Dijkstra.|Report both path cost and number of visited vertices.'],
 ['Train a digit recognizer',14,'Use the built-in digit data. Pick two classifiers and compare them on identical splits.','Keep a final test set outside the model selection loop.|Use validation data to choose model settings.|Plot the confusion matrix. Inspect the top two types of mistakes.|Write a one-paragraph account of who might be poorly represented.'],
 ['Regression under pressure',22,'Construct two highly correlated measurements. Compare linear, ridge, lasso and elastic net on a shared target.','Fix a random seed and record noise level.|Fit preprocessing on training rows only.|Tune with shared folds and compare held-out MAE.|Explain whether coefficient stability and prediction quality agree.'],
 ['Train a browser neural network',17,'Extend the TensorFlow.js classifier to a nonlinear problem. Build separate training and validation samples.','Compare one layer with a hidden nonlinear layer.|Track validation loss across epochs.|Test shuffled labels as a sanity check.|Report the smallest model that meets your predeclared threshold.'],
 ['Forecast research report',19,'Compare a naive forecast with one learned model using chronological data. Use the report notebook to record every assumption.','Reserve the latest observations for a single final evaluation.|Align every feature to the information available at decision time.|Compare errors and simulate at least two cost assumptions.|Describe a failure case and avoid claiming profitability from a toy test.']
]
function portfolio(){
 modal('Independent builds','<p>Choose a project. The checkpoints are self-assessed and saved in this browser.</p>'+builds.map(([name,k,desc,check],i)=>'<details class=foundation><summary>'+name+'</summary><p>'+desc+'</p>'+check.split('|').map((s,j)=>'<label class=todo><input type=checkbox '+(state.work['p'+i+'-'+j]?'checked':'')+' onchange="state.work[\'p'+i+'-'+j+'\']=this.checked;save()">'+esc(s)+'</label>').join('')+'<textarea placeholder="Record test results, reasoning and limitations" aria-label="Project notes" oninput="state.work.notes'+i+'=this.value;save()">'+esc(state.work['notes'+i]||'')+'</textarea>'+button('Open starter in playground','startProject('+i+')','btn wide')+'</details>').join(''))
}
function startProject(i){
 let u=units[builds[i][1]]
 dialog.close();openLesson(-1,u.lang||'py',state.work['src'+i]??u.code)
 draftKey='project'+i
 starter=u.code
 let t=$('textarea')
 t.oninput=()=>{state.work['src'+i]=t.value;save();$('#result').innerHTML=''}
 $('.lesson .card').innerHTML='<h2>'+esc(builds[i][0])+'</h2><p>'+esc(builds[i][2])+'</p><p>Start from the chapter example and adapt it. Changes save to this project separately.</p>'+button('View checklist','portfolio()','btn wide')+'<pre>'+esc(builds[i][3].split('|').join('\n\n'))+'</pre>'
}
