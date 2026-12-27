let caseID=0
const getCase=i=>state.work['project4_'+i]??={draft:null,memo:['','',''],extra:'',checked:false}
function caseList(){
 return '<div class="between head"><h2>Field projects</h2><span class=tag>06 DATASETS</span></div><p>Start with a question, work with the original observations and write a decision memo. Each project opens with a working data preview. You write the analysis.</p><div class=catalog>'+cases.map((c,i)=>'<button class=row onclick="casePage('+i+')"><div class=tile>'+icon(c.icon)+'</div><div class=grow><strong>'+esc(c.name)+'</strong><div class=sub>'+c.type+' · '+metrics[i].n.toLocaleString('en-US')+' rows</div><div class=sub>'+(getCase(i).reviewed?'✓ Memo self-reviewed':getCase(i).checked?'✓ Analysis checked':getCase(i).draft?'In progress':c.time)+'</div></div>'+icon('chevron-right')+'</button>').join('')+'</div><div style="height:36px"></div>'
}
const memoTitles=['Recommendation','Evidence and trade-offs','Limits and next experiment']
const rubrics=['Name a decision, the stakeholder and the cost of getting it wrong.','Compare at least two measured values with units. Describe one case where the aggregate hides the story.','Identify one concrete source of bias or failure and specify a test that could change your mind.']
function sourceLine(c){return c.source+' · UCI Machine Learning Repository · https://doi.org/10.24432/'+c.doi+' · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/'}
const prefix=c=>'import numpy as np\nimport pandas as pd\n\ndf = pd.read_csv("'+c.key+'.csv")\n'
const initial=c=>prefix(c)+'print(df.shape)\nprint(df.head(3).to_string(index=False))\n\ndef analyse(df):\n    # Replace this initial dictionary with your analysis.\n    return {\n'+c.outputs.map(s=>'        "'+s+'": None,').join('\n')+'\n    }\n\nprint(analyse(df.copy()))'
function auditCode(i){
 const c=cases[i]
 return `import pandas as pd, numpy as np
df=pd.read_csv("${c.key}.csv")
checks=${JSON.stringify(metrics[i].expected)}
for number,sample in enumerate([df.copy(),${c.stress},${edges[i]}]):
    got=analyse(sample)
    if not isinstance(got,dict): raise ValueError("Return a dictionary from analyse(df).")
    expected=checks[number]
    for key,value in expected.items():
        label=["Main dataset","Second sample","Controlled change"][number]
        if key not in got or got[key] is None:
            raise ValueError(label+" • Provide a number for "+key)
        if not np.isclose(float(got[key]),value,rtol=1e-7,atol=0.00005):
            raise ValueError(label+" • Check "+key+". Use only the passed rows and keep the full precision until the end.")
    print("Passed",len(expected),"metrics on",len(sample),"rows")`
}
function casePage(i){
 clearTimeout(timer);worker?.terminate();worker=null;caseID=i;tab=2;exam=null;current=null;header();scrollTo(0,0)
 const c=cases[i],d=getCase(i),m=metrics[i]
 main.innerHTML=`<div class=between>${button(icon('chevron-left')+' Projects','page(2)','chip')}<span class=tag>FIELD PROJECT ${pad(i+1)}</span></div>
 <section class=brief><h1>${c.name}</h1><p>${c.brief}</p><div class="flex actions"><span class=chip>${c.type}</span><small>${m.n.toLocaleString('en-US')} observations · ${c.time}</small></div></section>
 <div class="grid lesson field"><div>
 <section class=card><h3>01 · Inspect the data</h3><p>${c.data}</p><pre>${esc(c.fields)}</pre>
 <details><summary>First five rows</summary><pre class=tabledata>${esc(m.preview)}</pre></details>
 <div class="flex actions"><a class=btn download="${c.key}.csv" href="data/${c.key}.csv">Save CSV</a><a class=link href="https://doi.org/10.24432/${c.doi}" target=_blank rel=noopener>Source ↗</a></div><p class=sub>${c.source} · UCI · <a href="https://creativecommons.org/licenses/by/4.0/" target=_blank rel=noopener>CC BY 4.0 ↗</a></p></section>
 <section class=card><h3>02 · Build the analysis</h3><ol>${c.tasks.map(t=>'<li>'+t+'</li>').join('')}</ol><p>Return a dictionary from <code>analyse(df)</code> using these keys. Keep full precision.</p><pre>${c.outputs.join('\n')}</pre>
 ${c.hints.map((h,j)=>'<details><summary>Hint '+(j+1)+'</summary><p>'+h+'</p></details>').join('')}
 <details><summary>Worked approach</summary><p>${c.why}</p><pre>${esc(c.solution)}</pre><p class=sub>Use this to compare reasoning. Try the task independently before reading.</p></details>
 ${button('Review · '+esc(units[c.related].title),'openLesson('+units[c.related].start+')','link')}</section></div>
 <section><div class=editor><div class="between tools"><strong>${c.key}.py</strong>${button('Reset','restoreCase()','link')}</div><textarea spellcheck=false aria-label="Project code" id=source rows=22>${esc(d.draft??initial(c))}</textarea></div>
 <div class="flex actions">${button(icon('play')+' Run analysis','caseRun(false)','btn primary')}${button('Check results','caseRun(true)')}${button('Save Python','exportCase(0)','link')}</div><p class=sub>Check results tests your function on the dataset, a second sample and a controlled change. These test your implementation. Use held-out data to assess generalization. Edit the Python directly. Ctrl + Enter runs your analysis.</p>
 <div id=result aria-live=polite>${d.previousPass&&!d.checked?'<p>Earlier two-sample pass saved. Check the new requirements and run again.</p>':''}${d.checked?'<p class=mint>All three samples passed on your last check.</p>':''}</div>
 <div class=card><h3>03 · Stress test</h3><p>${c.extend}</p><p class=sub>Run this extension in your code above. Record a finding and how you tested it. This section and the memo are self-assessed.</p><textarea class=report aria-label="Extension findings" id=extra placeholder="What changed?">${esc(d.extra)}</textarea></div></section></div>
 <section class=card><h2>04 · Decision memo</h2><p>${c.decision}</p>${memoTitles.map((name,j)=>'<label class=memolabel>'+name+'<span class=sub>'+rubrics[j]+'</span><textarea class=report id=memo'+j+'>'+esc(d.memo[j])+'</textarea></label>').join('')}
 <div class="between actions">${button('Export research memo','exportCase(1)','btn primary')}<small>Draft saved in this browser</small></div>${memoPanel(i)}</section>`
 let t=$('#source')
 t.oninput=()=>{d.draft=t.value;d.checked=false;d.reviewed=false;invalidateMemo(d);d.output='';save();if(!worker?.busy)$('#result').innerHTML=''}
 t.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();caseRun(false)}if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();t.setRangeText('    ',t.selectionStart,t.selectionEnd,'end');t.oninput()}}
 $('#extra').oninput=e=>{d.extra=e.target.value;invalidateMemo(d)}
 memoTitles.forEach((_,j)=>$('#memo'+j).oninput=e=>{d.memo[j]=e.target.value;invalidateMemo(d)})
 paint()
}
function restoreCase(){let t=$('#source'),old=t.value;t.value=initial(cases[caseID]);t.oninput();$('#result').innerHTML=button('Undo reset','undoCase()','link');window.undoCase=()=>{t.value=old;t.oninput()}}
function exportCase(memo){
 const i=caseID,c=cases[i],d=getCase(i),src=$('#source').value
 const report=['# '+c.name,c.brief,'## Dataset',sourceLine(c),c.data,'## Method and results',d.checked?'The numeric checks passed on three samples.':'Numerical checks pending.',d.output?'\n```text\n'+d.output+'\n```':'Run the analysis to capture output.', '## Stress test',c.extend,d.extra,...memoTitles.map((t,j)=>'## '+t+'\n\n'+(d.memo[j]||'[Draft]')),'## Review',memoStatus(d),d.decisionOK?'Interpretation check passed.':'Interpretation check pending.','## Reproduction','Place the CSV beside this Python file and run with NumPy and pandas installed. Install any additional libraries you imported.','```python\n'+src+'\n```'].join('\n\n')
 const a=document.createElement('a');a.download=c.key+(memo?'-memo.md':'.py');a.href=URL.createObjectURL(new Blob([memo?report:'# '+sourceLine(c)+'\n# '+c.data+'\n'+src],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function caseRun(check){
 if(worker?.busy)return
 let i=caseID,c=cases[i],d=getCase(i),code=$('#source').value,r=$('#result')
 if(!worker){language='py';initWorker()}
 worker.busy=true;r.innerHTML='<pre>Preparing Python and the CSV…</pre>'+button('Stop','stop(&quot;Stopped.&quot;)','link')
 timer=setTimeout(()=>stop('Loading timed out. Try again.'),120000)
 worker.onmessage=({data:{out,error,start,img}})=>{
  clearTimeout(timer)
  if(start){timer=setTimeout(()=>stop('Execution exceeded 60 seconds. Check for long loops.'),60000);return}
  worker.busy=false
  if(code!==$('#source').value){r.innerHTML='<p>Code changed. Run again.</p>';return}
  if(check){d.checked=!error;d.auditVersion=5;if(error)invalidateMemo(d)}
  if(!error)d.output=out
  save()
  r.innerHTML=(check&&!error?'<h3 class=mint>All three data checks passed</h3>':'')+'<pre>'+esc(out||'No printed output.')+'</pre>'+(error?'<pre class=error>'+esc(error)+'</pre>':'')+(img?'<img class=wide alt="Project plot" src="data:image/png;base64,'+img+'">':'')
  r.scrollIntoView({block:'nearest'})
 }
 worker.postMessage({code,tests:check?auditCode(i):'',dataset:c.key})
}
