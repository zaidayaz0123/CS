onmessage=async({data:{code,tests}})=>{
 let result=[]
 try{
  if(/\btf\./.test(code)){
    if(!self.tf)importScripts('tf.min.js')
    await tf.setBackend('cpu');await tf.ready()
  }
  postMessage({start:true})
  const run=Object.getPrototypeOf(async()=>{}).constructor
  await new run('console',code+'\n'+(tests||''))({log:(...args)=>{if(result.length<300)result.push(args.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '))}})
  postMessage({out:result.join('\n').slice(0,8000)})
 }catch(e){postMessage({error:String(e)})}
}
