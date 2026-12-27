const reasoning5=[
 ['Why does the cross term vanish?','Deviations from the mean sum to zero.','Each deviation is zero.','Squaring preserves signs.','For 1 and 5, deviations −2 and 2 cancel even though neither is zero.','For 2, 6, 7, what extra squared loss comes from predicting 3? ',12,'The mean is 5. Multiply the squared gap by 3.'],
 ['Why may we cancel h?','The quotient uses nonzero h before taking a limit.','Division by zero gives zero.','h is always positive.','Take h = −1. A negative step is valid, but h = 0 makes the quotient undefined.','For x² at x = 4 with h = −0.5, find the secant slope.',7.5,'Use 2x + h. Keep the sign of h.'],
 ['What makes the fitted slope unique?','At least two inputs differ.','The outputs must all differ.','The intercept must vanish.','With x = [2,2] many lines pass through the same fitted point.','Fit an intercept and slope to (2,7) and (5,16). Give the slope.',3,'Use the rise 9 divided by the run 3.'],
 ['When can the projection formula divide by vᵀv?','v is nonzero.','v has two entries.','x must be nonzero.','For v = (0,0), every multiple lands at the origin and the coefficient is not unique.','Project (5,2) onto v = (1,1). Give the coefficient.',3.5,'The dot product is 7 and squared length is 2.'],
 ['Which area is preserved by a reflection?','The magnitude, with reversed orientation.','Signed area never changes.','Area becomes zero.','A horizontal reflection maps the unit square to another unit square and has determinant −1.','Give the signed determinant for rows [2,5] and [3,1].',-13,'Subtract 5 × 3 from 2 × 1. The sign matters.'],
 ['What is the denominator for precision?','All alerts','All real events','All records','If there are no alerts the denominator is zero, even when real events occur.','Among 200 alerts, 30 are genuine. Give precision as a percent.',15,'Compute 100 × 30 / 200.'],
 ['Why do the covariance terms disappear?','Independent observations have zero covariance here.','All measurements are equal.','The sample is large.','Copying one observation 100 times leaves the mean unchanged. The copies are dependent.','With independent samples, σ = 15 and n = 25, what is the standard error?',3,'Divide σ by √25.'],
 ['What contracts the error at each step?','The multiplier has magnitude below 1.','Any positive step works.','A negative multiplier always diverges.','At η = 2/a, the multiplier is −1. The error flips without shrinking.','For curvature 4 and step 0.4, find the signed error multiplier.',-0.6,'Use 1 − ηa. A negative sign means the error crosses zero.'],
 ['Why is the penalized denominator positive?','S + λ is assumed positive.','C has to be positive.','Any real penalty is safe.','If both S and λ are zero, the objective is flat in b.','For C = −18, S = 6 and λ = 3, compute the weight.',-2,'Divide the signed cross-product by 9.'],
 ['Which factor turns the score gradient into the weight gradient?','The input x','The label y','The bias b','If x = 0, changing the weight cannot change this score, even with a large prediction error.','With p = 0.25, y = 1 and x = 4, what is the weight gradient?',-3,'Multiply p − y by 4.'],
 ['Why use the original downstream weight?','Both gradients must describe the same forward pass.','Changing v cannot affect w’s gradient.','The loss is always zero.','If v = 0, the prediction is independent of w in this model. Updating v first could create a spurious gradient for that pass.','For h = wx, p = vh and half squared error, use x = 2, w = 1, v = 2, y = 5. Find the gradient for w.',-4,'Prediction is 4. Multiply the signed error by v and x.'],
 ['Why divide the score by √d?','Variance scales by the square of the divisor.','The dot product always equals d.','Scaling forces uniform attention.','If every coordinate repeats the same random product, the raw variance can grow like d² instead.','With key width 16 and a dot product of −6, give the scaled score.',-1.5,'Use the square root of key width, retaining the sign.']
]
function reasonPanel(i){
 const [question,...r]=reasoning5[i]
 return '<section class=card><div class=tag>REASONING CHECK</div><p>'+esc(question)+'</p>'+picks([0,1,2]).map(k=>button(esc(r[k]),'testReason('+i+','+k+')','row option')).join('')+'<p id=why5 role=status></p><div id=second5></div></section>'
}
function testReason(i,k){
 let a=reasoning5[i]
 $('#why5').textContent=(k?'Try again. ':'Correct. ')+a[4]
 if(!k)$('#second5').innerHTML='<h3>Try new numbers</h3><p>'+esc(a[5])+'</p><form class="flex actions" onsubmit="secondProof('+i+');return false"><input type=number required step=any id=answer5 aria-label="Second answer">'+button('Verify','','btn primary')+'</form><p id=result5 role=status></p>'
}
function secondProof(i){
 let a=reasoning5[i],v=$('#answer5').value
 if(!v.trim())return
 let ok=Math.abs(+v-a[6])<1e-6
 if(ok){state.work['reason'+i]=true;save()}
 $('#result5').textContent=ok?(state.work['proof'+i]?'✓ Both calculations and reasoning complete.':'✓ Reasoning passed. Finish the first calculation above.'):a[7]
}
function firstHint(i,x){
 if(i===5&&x===0.4)return 'That fraction is correct. Multiply it by 100 for a percentage.'
 if(i===5&&x===80)return '80% is recall here. Divide true alerts by all alerts to find precision.'
 if(x===-proofs[i].answer)return 'Your magnitude is right. Check the sign of each term.'
 return ['Use the mean 5 and multiply the squared gap by the sample size.','Use 2x + h for this finite step.','Centre the inputs and outputs before multiplying.','Divide by squared length, not length.','Set the determinant equal to zero.','Add true alerts and false alerts to form the denominator.','Square the ratio of standard deviation to standard error.','Set the multiplier to zero.','Rearrange C = b(S + λ).','Multiply the signed probability error by the input.','Multiply the prediction error by the downstream weight and the input.','Divide by the square root of key width.'][i]
}
const proofComplete=i=>!!(state.work['proof'+i]&&state.work['reason'+i])
