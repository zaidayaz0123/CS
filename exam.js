const assessment=[
[74,'What is binary 10010 in decimal?','18','12','20','Use 16 + 2.'],[75,'A 24 MB download runs at 16 megabits/s. Ignoring overhead, how many seconds?','12','1.5','3','Convert bytes to bits first.'],
[86,'Entry needs a score above 12 AND a key. Which player qualifies?','13 with key','12 with key','14 without key','Both conditions must hold.'],[87,'A loop starts at 9 and subtracts 3 while positive. How many subtractions?','3','4','2','Trace the values before each subtraction.'],
[137,'a = [4], b = a, then b.append(5). What is a?','[4, 5]','[4]','[5]','Both names refer to one list.'],[143,'For the letters in BANANA, what is the count of A minus the count of B?','2','3','1','Build the counts separately.'],
[153,'A wrapper triples a function result. The original returns x − 1. What does the wrapped call at 5 return?','12','14','4','Evaluate the inner call first.'],[144,'A print is inside the main guard in a module. What does that print produce on import?','Nothing','The module name','True','The module is imported, not executed as the entry point.'],
[95,'How many bytes does the C string "Byte" need including its terminator?','5','4','8','Reserve space for the final zero.'],[92,'What is 17 / 5 in C with two positive int operands?','3','3.4','4','Discard the fractional part.'],
[101,'A nested full pair scan uses 36 visits for 6 values. How many for 18?','324','108','216','Each dimension triples.'],[106,'A FIFO queue receives P, R, T. Remove one and add S. Who is next?','R','T','S','Remove from the oldest end.'],
[171,'Differentiate (2x + 3)² at x = 2.','28','14','49','Multiply the outer slope by the inner slope.'],[166,'What is the length of vector (−5,12)?','13','17','169','Use the square root of the sum of squares.'],
[177,'A filter flags 18 genuine problems and 42 ordinary cases. What fraction of alerts are genuine?','30%','42%','70%','Use all alerts as the denominator.'],[183,'For 64 independent observations with common standard deviation 12, what is the standard error of the mean?','1.5','3','0.1875','Use the square root of sample size.'],
[118,'You stage version B and then edit the file to C. A plain commit records which version?','B','C','Both','A plain commit uses the index.'],[115,'In Bash, set x=42 and run echo \'$x\'. What appears?','$x','42','x','Single quotes suppress substitution.'],
[270,'One tutor teaches many lessons, each with one tutor. Where should tutor_id be stored as a foreign key?','Lessons','Tutors','Neither','Store the reference on the many side.'],[315,'Scores are 8, 8, 6, 4. What is the dense rank of 4 descending?','3','4','2','Count distinct higher scores.'],
[125,'A content-box has width 90px, padding 5px and border 2px on each side. Outer width before margins?','104px','97px','100px','Include both sides.'],[122,'A valid endpoint returns a created record. Which status specifically signals creation?','201','404','500','Creation is a successful response.'],
[195,'A left key appears twice and its matching right key appears three times. How many joined rows for this key?','6','5','3','Count every matching pair.'],[186,'What is the shape of four rows each containing two features?','(4, 2)','(2, 4)','(8, 1)','Rows come first.'],
[222,'There are 15 positives. A model flags 9 of them and 3 negatives. Recall?','60%','75%','80%','Recall uses actual positives.'],[211,'During cross-validation, which rows should determine a scaler in a fold?','That fold’s training rows','All folds together','Only validation rows','Keep validation observations unseen.'],
[234,'A dense layer maps five inputs to four outputs with one bias per output. Parameters?','24','20','9','Each output has five weights plus one bias.'],[238,'A batch has capacity 32. How many updates for 97 rows if you keep the final batch?','4','3','5','Count any remainder as another update.'],
[248,'With causal attention including self, how many positions may the third token see?','3','2','4','Count the prefix including the current token.'],[247,'Attention weights are 0.25 and 0.75. Values are 8 and 4. What is the result?','5','6','7','Multiply each weight by its own value.'],
[204,'Free delivery starts at ₹500. Which total reveals a strict > 500 bug?','₹500','₹501','₹499','Check equality.'],[203,'A test runs a route against an actual test database. Which type describes this interaction?','Integration','Isolated unit','Static analysis','The route and database work together.'],
[259,'A candidate must reduce error and respond within 150 ms. Error falls by 4% and latency reaches 149 ms. Decision under these rules?','Promote','Reject for latency','Reject for error','Test both inequalities.'],[259,'A rollout sends 4% of 750 requests to a candidate. How many is that?','30','3','300','Multiply by 0.04.'],
[264,'A series goes from 80 to 125 to 100. Largest drawdown magnitude?','20%','25%','0%','Use the preceding peak as the denominator.'],[441,'Exposure changes from −0.5 to +1. A fee of 2 per unit traded costs how much?','3','1','2','Multiply absolute position change by the fee.']
]
function promptItem(i){
 const [id,task,answer,b,c,hint]=assessment[i]
 return {id,w:Math.floor(i/2),title:worlds[Math.floor(i/2)]+' · application',study:true,example:'Solve this new case without the worked example.',task,answer,wrong:[b,c],hint,quiz:i}
}
function persistExam(){
 if(!exam?.final)return
 state.sitting={items:exam.items.map(l=>l.quiz==null?l.id:-1-l.quiz),pos:exam.pos,errors:[...exam.errors],drafts:exam.drafts}
 save()
}
function resumeFinal(){
 let s=state.sitting
 tab=1;header();exam={items:s.items.map(id=>id<0?promptItem(-1-id):lessons[id]),pos:s.pos,errors:new Set(s.errors),drafts:s.drafts,miss:s.errors.length,final:true}
 nextBoss()
}
function skipCheck(){
 if(worker?.busy||!exam?.final)return
 const k=exam.pos,items=exam.items
 if(k>=items.length-1)return
 const old=new Set([...exam.errors].map(i=>items[i]))
 items.push(...items.splice(k,1))
 exam.errors=new Set(items.flatMap((v,i)=>old.has(v)?[i]:[]))
 persistExam();nextBoss()
}
function examPanel(){
 let s=state.sitting
 return '<section class=card><h3>Final exam</h3><p>18 new cases and 6 coding tasks. Each first attempt counts. Your place and code save in this browser.</p><details><summary>What is tested?</summary><p>One case per world. Coding covers Python, algorithms, SQL, data or ML, neural networks and a rotating deployment or quantitative problem. You can move a question to the end.</p></details>'+(state.score!=null?'<p>Last result · '+state.score+' / 24</p>':'')+(s?button('Resume · '+s.pos+' / 24','resumeFinal()','btn primary')+' '+button('Discard','discardExam()','link'):button('Start exam','startFinal()','btn primary'))+'</section>'
}
function discardExam(){if(confirm('Discard the saved exam and its drafts?')){delete state.sitting;save();page(1)}}
function startFinal(){
 if(state.sitting)return resumeFinal()
 const n=state.rotation||0
 const tasks=[[1260,1261],[1263,units[69].start+8],chapterPath(9).map(u=>u.start+8),[1266,1267],[1268,1269],[1270,1271]].map(a=>lessons[a[n%a.length]])
 const concepts=worlds.map((_,q)=>promptItem(q*2+((n+q)%2)))
 state.rotation=n+1
 exam={final:true,items:[...picks(concepts),...picks(tasks)],miss:0,pos:0,errors:new Set(),drafts:{}}
 persistExam();nextBoss()
}
function startBoss(q=w){
 const pool=ordered.filter(l=>l.w===q)
 const cards=picks(pool.filter(l=>l.study&&![86,432,441].includes(l.id)&&!l.example.toLowerCase().includes(l.answer.toLowerCase()))).slice(0,3)
 const tasks=pool.filter(l=>l.assignment||l.step===8||l.unit==null&&!l.study)
 const n=state.work['battle'+q]||0
 state.work['battle'+q]=n+1;save()
 exam={q,items:[...cards,promptItem(2*q),promptItem(2*q+1),tasks[n%tasks.length]],pos:0,miss:0}
 nextBoss()
}
function nextBoss(){
 if(exam.pos>=exam.items.length&&exam.final){delete state.sitting;endFinal();return}
 if(exam.pos<exam.items.length){
  let l=exam.items[exam.pos]
  if(l.quiz!=null){clearTimeout(timer);worker?.terminate();worker=null;current=l;scrollTo(0,0);notePage(l)}
  else openLesson(l.id,'py',null,true)
  return
 }
 let q=exam.q,pass=exam.miss===0,key='clean'+q,earned=pass&&state.work[key]!=null&&state.work[key]<day()
 if(pass){state.work[key]??=day();if(earned)state.badges[q]=true;save()}
 exam=null;choose(q)
 modal(earned?'World badge earned':pass?'First pass complete':'Keep practising',pass?earned?'You passed on separate days.':'Pass again on another day to earn the recall badge.':'Review the missed topics and try again.')
}
