const lectures=[
 ['CS50 · Computer science','8mAITcNt710'],['CS50 · Python','nLRL_NcnK-4'],['CS50 · AI','5NgNicANyqM'],['Python for beginners','rfscVS0vtbw'],['SQL fundamentals','HXV3zeQKqGY'],['Vectors · 3Blue1Brown','fNk_zzaMoSs'],['ML for Everybody','i_LwzRVP7bg'],['Transformer attention','eMlx5fFNoYc']]
function videoLink(l){
 let v=[0,0,3,1,0,0,5,null,null,4,0,null,6,6,7,1,null,null][l.w],sec=0
 if(l.w===12&&/search|heuristic|minimax|logic|proof|bayesian|constraint|reinforcement|optimiza/i.test(l.title))v=2
 if(v==null)return ''
 if(v===6)sec=/nearest/i.test(l.title)?2683:/logistic/i.test(l.title)?4762:/support vector/i.test(l.title)?5874:/k-means/i.test(l.title)?11593:/pca/i.test(l.title)?12226:/linear regression|straight line/i.test(l.title)?7812:l.w===13?5984:0
 if(v===3)sec=/tuple/i.test(l.title)?4737:/calculator/i.test(l.title)?3157:0
 let [title,id]=lectures[v]
 return '<br><br><a class=link target=_blank rel=noopener href="https://www.youtube.com/watch?v='+id+'&t='+sec+'s">'+icon('video')+' '+title+(sec?' · chapter':' · full video')+' ↗</a>'
}
function labDeck(){return '<section class=card><h3>'+icon('gamepad-2')+' Visual labs</h3><p>Change one thing and see what happens.</p>'+[['Light up a byte','byteLab()'],['Trace a Python loop','loopLab()'],['Sort the bars','sortLab()'],['Train a neuron','neuronLab()'],['Fit a line','modelLab()']].map(([label,fn])=>button(label,fn,'row option')).join('')+'</section>'}
function byteLab(goal=13,value=0){
 modal('Light up a byte','<p>Make '+goal+' by switching bits on and off. Each switch adds or removes its value.</p><div class=bits>'+[128,64,32,16,8,4,2,1].map(k=>button('<small>'+k+'</small><br><strong>'+Number(Boolean(k&value))+'</strong>','byteLab('+goal+','+(value^k)+')','tile '+(k&value?'lit':''))).join('')+'</div><pre>'+value.toString(2).padStart(8,'0')+' = '+value+'</pre><p>'+(goal===value?'Solved! The same byte has 256 possible patterns.':value<goal?'Add '+(goal-value)+' more.':'Remove '+(value-goal)+'.')+'</p>'+button('New target','byteLab(1+Math.floor(Math.random()*255))','btn primary'))
}
function loopLab(i=0){
 let steps=[[0,'—',0,'Set total to zero.'],[1,2,0,'Read 2. Predict the next total.'],[2,2,2,'0 + 2 becomes 2.'],[1,5,2,'Read 5. The old total stays in memory.'],[2,5,7,'2 + 5 becomes 7.'],[1,3,7,'Read 3.'],[2,3,10,'7 + 3 becomes 10.'],[3,3,10,'The loop ends. Python prints 10.']]
 let [line,x,total,msg]=steps[i]
 modal('Trace a Python loop','<p>Step '+(i+1)+' of 8</p><pre>'+['total = 0','for x in [2, 5, 3]:','    total += x','print(total)'].map((s,j)=>j===line?'<span class=highlight>'+s+'</span>':s).join('\n')+'</pre><pre>x = '+x+'     total = '+total+'</pre><p>'+msg+'</p><div class=flex>'+button('Back','loopLab('+Math.max(0,i-1)+')')+button(i===7?'Restart':'Next step','loopLab('+((i+1)%8)+')','btn primary')+'</div>')
}
function sortLab(arr=[5,2,4,1,3],j=0,pass=0,msg='Compare the two highlighted bars.'){
 let end=pass===4, a=arr.slice(),swap=a[j]>a[j+1]
 if(swap)[a[j],a[j+1]]=[a[j+1],a[j]]
 let advance='sortLab(['+a+'],'+(j===3-pass?0:j+1)+','+(pass+(j===3-pass?1:0))+',&quot;Correct. '+(swap?'The larger bar moved right.':'That pair was already ordered.')+'&quot;)',retry='sortLab(['+arr+'],'+j+','+pass+',&quot;Try again. Swap only if the left value is larger.&quot;)'
 modal('Bubble sort','<p>'+(end?'Sorted! Each pass fixed one more bar at the right.':msg)+'</p><div class=bars>'+arr.map((n,i)=>'<div style="height:'+n*31+'px;background:'+(!end&&(i===j||i===j+1)?'#ffcb65':'#63efc1')+'">'+n+'</div>').join('')+'</div><p>'+(end?'10 comparisons':'Pass '+(pass+1)+' of 4 · sort from smallest to largest')+'</p><div class=flex>'+(end?button('Shuffle','sortLab(picks([1,2,3,4,5]))'):button('Swap',swap?advance:retry,'btn primary')+button('Keep',swap?retry:advance))+'</div>')
}
function neuronLab(weight=0,lr=.1,step=0){
 let p=weight*2,error=p-6,g=4*error,fmt=n=>Number(n.toFixed(4))
 modal('Train a neuron','<p>One training example has input 2 and target 6. The prediction is 2 × weight. Try reducing the squared miss.</p><pre>Step '+step+'     Weight '+fmt(weight)+'\nPrediction '+fmt(p)+'\nSquared miss '+fmt(error**2)+'\nGradient '+fmt(g)+'</pre><label>Learning rate '+lr+'<input class=wide type=range min="0.01" max="0.4" step="0.01" value="'+lr+'" onchange="neuronLab('+weight+',Number(this.value),'+step+')"></label><p>Next weight = weight − rate × gradient. '+(Math.abs(error)<.01?'Close enough! Reset and compare a larger rate.':lr>=.25?'This rate can make the error oscillate or grow.':'Watch how the error changes.')+'</p><div class=flex>'+button('Reset','neuronLab()')+(Math.abs(weight)<10000?button('Train one step','neuronLab('+(weight-lr*g)+','+lr+','+(step+1)+')','btn primary'):'Reset to retry.')+'</div>')
}
function reportLab(){
 let rows=['Research question|What will you forecast? State the time of prediction and the information available then.','Dataset and quality|Record dates, missing values, duplicates, transformations and why the data is allowed for this use.','Method|List training dates, validation rules, final test period and a simple comparison model.','Results|Give both errors and a failed example. Include costs if discussing a trading rule.','Limitations|What might invalidate the result? What would you test next?']
 modal('Quant research notebook','<p>Document the forecast capstone using synthetic data. Saved in this browser.</p>'+rows.map((r,i)=>'<label>'+r.split('|')[0]+'<textarea class=report oninput="state.work.report'+i+'=this.value;save()" placeholder="'+r.split('|')[1]+'">'+esc(state.work['report'+i]||'')+'</textarea></label>').join('')+button('Export report','exportReport()','btn primary'))
 window.exportReport=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['# Forecast audit\n\n'+rows.map((r,i)=>'## '+r.split('|')[0]+'\n\n'+(state.work['report'+i]||'')).join('\n\n')],{type:'text/plain'}));a.download='forecast-audit.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
}
