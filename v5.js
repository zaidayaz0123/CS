Object.assign(lessons[0],{code:'message = "Hello, world!"\nprint(...)',task:'Print the message by putting its name inside the parentheses. Leave the first line unchanged.',answer:'message',hint:'Use message without quotes so Python reads its value.',full:'message = "Hello, world!"\nprint(message)'})

changed5[0]=['message = "Hello, world!"','message = "Welcome!"','Welcome!']
req5[0]='Use the variable so a different greeting works too.'
changed5[61]=['{"results":[{"name":"Orbit"}]}','{"results":[{"name":"Comet"}]}','Comet']
checks5[61]='assert data["results"][0]["name"]=="Orbit"'
lessons[0].body+=' A variable gives a value a name. After message = "Hi", print(message) displays Hi. Changing the value updates what that same line prints.'
lessons[218].title='Random forests · concept'
function updateUnit(i,changes){
 let u=units[i];Object.assign(u,changes)
 for(let l of u.items){
  if(changes.title)l.title=l.title.replace(chapters[i].title,changes.title)
  for(let k of ['body','example','challenge','solution'])if(k in changes)l[k]=changes[k]
 }
 Object.assign(chapters[i],changes)
}
updateUnit(32,{title:'Random forests · implementation'})
updateUnit(36,{body:units[36].body.replace('centres the rows','subtracts the training mean of each feature from that feature in every row')})
updateUnit(6,{challenge:'Add a triple route before making any requests. Check success and failure.',solution:'from flask import Flask\napp = Flask("learn", root_path="/")\n@app.get("/double/<int:n>")\ndef twice(n): return {"result": n*2}\n@app.get("/triple/<int:n>")\ndef triple(n): return {"result": n*3}\nclient = app.test_client()\nassert client.get("/triple/4").json["result"] == 12\nassert client.get("/triple/no").status_code == 404'})
updateUnit(3,{title:'Upserts · MySQL and SQLite',example:units[3].example+'\n\nSQLite · run this version in the editor\n'+units[3].code})
updateUnit(108,{example:'We interpolate at zero-based positions (n−1) × 0.25 and (n−1) × 0.75. '+units[108].example+' Excluding the middle value and taking medians of the two halves instead gives 2.5 and 10. That upper fence is 21.25, so 15 would lie inside it. Use the stated interpolation rule for this task.'})
lessons[179].body+=' Other rules interpolate between sorted values at fractional positions. Name your convention, especially with small samples.'
updateUnit(48,{challenge:'With equal allowed scores, calculate the causal outputs for values 3, 7 and 14.',solution:'The first token sees 3. The second averages 3 and 7 to get 5. The third averages all three to get 8.'})
for(let l of lessons)for(let k of ['body','task','hint','challenge','solution'])if(l[k])l[k]=l[k].replace(/initialise/gi,x=>x.replace('s','z'))
const priority=[20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,15,35,36,37,38,39,40,41,14,42,43,44,16,17,45,46]
const rankUnit=u=>priority.includes(u.k)?priority.indexOf(u.k):100+u.k
units.forEach(u=>u.order=rankUnit(u))
const chapterPath=q=>units.filter(u=>q===u.w).sort((a,b)=>a.order-b.order)
for(const q of [12,13]){
 const slots=ordered.map((l,i)=>l.w===q&&l.unit!=null?i:-1).filter(i=>i>=0)
 chapterPath(q).flatMap(u=>u.items).forEach((l,i)=>ordered[slots[i]]=l)
}
proofs[5].defs+=' Also assume 0 < P(A) < 1 so both groups exist. If there are no alerts, there is no denominator for precision. It is undefined.'
for(let p of proofs)for(let step of p.steps)step[1]=step[1].replaceAll('\\prime(','^{\\prime}(')
