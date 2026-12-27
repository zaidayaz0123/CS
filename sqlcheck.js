function verifySQL(code,ref,id,seed){
 const other=seed+"UPDATE items SET price=49 WHERE id=1; UPDATE items SET price=90 WHERE id=2;INSERT INTO items VALUES(4,'Juice',49),(5,'Cocoa',95);UPDATE sales SET city='Indore' WHERE id=4;INSERT INTO sales VALUES(5,2,5,NULL),(6,4,8,'Indore');"
 function probe(q,setup){
  const db=new SQL.Database()
  try{
   db.run(setup)
   const result=db.exec(q).map(t=>t.values.map(r=>JSON.stringify(r)))
   if([39,40,42,43,323].includes(id))result.forEach(rows=>rows.sort())
   const extra={
    44:"SELECT n FROM points",45:"SELECT price FROM items ORDER BY id",
    46:"SELECT COUNT(*) FROM local; SELECT name FROM pragma_index_info('by_city')",
    287:"SELECT product,tag FROM labels ORDER BY product,tag;SELECT [table],[from],[to] FROM pragma_foreign_key_list('labels')",
    296:"UPDATE items SET price=72 WHERE id=2;SELECT * FROM history",
    305:"SELECT id,xp FROM scores"
   }[id]
   if(extra)result.push(db.exec(extra).map(t=>t.values))
   const reject=statement=>{try{db.run(statement);return false}catch{return true}}
   if(id===44)result.push(reject('INSERT INTO points VALUES(-1)'),reject('INSERT INTO points VALUES(NULL)'))
   if(id===287)result.push(reject("INSERT INTO labels VALUES(1,'hot')"),reject("INSERT INTO labels VALUES(99,'x')"))
   if(id===305)result.push(reject('INSERT INTO scores VALUES(1,80)'),/on\s+conflict/i.test(q))
   if(id===45)result.push(/\bbegin\b/i.test(q)&&/\bupdate\b/i.test(q)&&/\brollback\b/i.test(q))
   return JSON.stringify(result)
  }finally{db.close()}
 }
 for(const s of [seed,other])if(probe(code,s)!==probe(ref,s))throw Error('Check your query on changed prices, extra sales and tied ranks. Required tables, constraints and changes are checked too.')
}
