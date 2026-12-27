const edges=[
 'pd.concat([df,df.iloc[:1].assign(quantity=-3,price=9.25),df.iloc[:1].assign(quantity=200,price=0)])',
 'df.assign(rides=df.rides+31*(df.weekday==6),casual=df.casual+31*(df.weekday==6))',
 'df.assign(change=df.change*2+1,next_change=df.next_change*0.75)',
 'df.assign(duration=np.where(df.duration.between(290,310),300,df.duration))',
 'df.assign(heating=df.heating+df.height*0.75)',
 'df.assign(co=np.where(df.index<200,-200,np.where(df.index==200,0,df.co)))'
]
const examples5=[
 'Replace the gross headline with net invoice-line value. September credits reduce it by £38,902.55. Preserve repeats until a line identifier can distinguish duplicates. Reconcile cancellations to their original periods before interpreting this as sales performance.',
 'Pilot yesterday’s rule. Its mean miss is 840.08 rides versus 1,129.79 for the weekly rule. The weekly miss on six nonworking weekdays is about 1,804 rides. Collect more holidays before making a staffing rule for them.',
 'Keep the zero baseline for this comparison. Its MAE is 2.139 percentage points versus 2.160 for the line. Thirteen test weeks cannot establish stability. A new period and explicit turnover costs would be needed for a portfolio experiment.',
 'Do not target customers using call duration. It is unknown at selection time. The prior-success rule has 64.73% precision but only 18.49% recall. Test prospectively and check for repeat contacts before relying on it.',
 'Use the line to screen designs only if the team accepts a mean miss of 2.46 simulator units. The mean baseline misses by 7.12. Bias is about +2.46, so investigate systematic overestimation on new shapes.',
 'Display a coverage flag and publish the daily mean only for qualifying dates. The 18-hour gate keeps 314 days. A 173-hour gap in valid CO readings calls for investigation. Check transmission logs before naming a cause.'
]
const decisionChecks=[
 ['Can we identify duplicate products from identical retained lines?','No, product and line IDs are absent.','Yes, matching prices prove duplication.'],
 ['Which condition isolates weekends here?','weekday in {0, 6}','workingday equals 0'],
 ['Which statement follows from the test?','Zero has lower MAE in these weeks.','The model is profitable after costs.'],
 ['Which field leaks future information for pre-call targeting?','Call duration','Previous campaign outcome'],
 ['What has been measured?','Error on simulated designs','Error on household bills'],
 ['What does a −200 marker establish?','A missing reading','A confirmed hardware failure']
]
const memoGuide=[
 ['Decision','State a choice for a named user and a cost of a poor decision.'],
 ['Evidence','Use two measured results with units and identify the subgroup or exception that matters.'],
 ['Limit','Explain one source of uncertainty and a new check that could change your choice.']
]
function memoPanel(i){
 const d=getCase(i),q=decisionChecks[i]
 return '<div class=insight><h3>05 · Review the recommendation</h3><p>'+esc(q[0])+'</p><div class="flex actions">'+picks([1,2]).map(k=>button(esc(q[k]),'decisionTest('+k+')','btn')).join('')+'</div><p id=decisionResult role=status>'+(d.decisionOK?'Interpretation check passed.':'')+'</p><details><summary>Compare with a benchmark memo</summary><p>'+esc(examples5[i])+'</p></details><p>Score your own memo. Choose 0 for missing, 1 for partial and 2 for specific and supported.</p>'+memoGuide.map(([t,r],j)=>'<label class=memolabel>'+t+' · '+r+' <select aria-label="'+t+' score" onchange="scoreMemo('+j+',this.value)">'+[0,1,2].map(k=>'<option '+(k===(d.ratings?.[j]||0)?'selected':'')+'>'+k+'</option>').join('')+'</select></label>').join('')+'<p id=memoStatus role=status>'+memoStatus(d)+'</p>'+button('Complete self-review','reviewMemo()')+'</div>'
}
function memoStatus(d){return (d.reviewed?'Memo self-reviewed':'Memo review pending')+' · '+(d.ratings||[]).reduce((a,b)=>a+b,0)+' / 6'}
function invalidateMemo(d){d.reviewed=false;$('#memoStatus').textContent=memoStatus(d);save()}
function scoreMemo(j,v){let d=getCase(caseID);d.ratings??=[0,0,0];d.ratings[j]=+v;invalidateMemo(d)}
function decisionTest(k){let d=getCase(caseID);d.decisionOK=k===1;$('#decisionResult').textContent=d.decisionOK?'Interpretation check passed.':'Revisit the data limitations and try again.';invalidateMemo(d)}
function reviewMemo(){let d=getCase(caseID);d.reviewed=!!(d.checked&&d.decisionOK&&d.extra.trim()&&d.memo.every(m=>m.trim())&&d.ratings?.length===3&&d.ratings.every(x=>x>=1));save();$('#memoStatus').textContent=memoStatus(d)+(d.reviewed?'':' · Pass the data and interpretation checks, fill the stress test and memo, then score each criterion at least 1.')}
