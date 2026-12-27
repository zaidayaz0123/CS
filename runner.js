const loaded=new Set()
let py,SQL
async function loadPython(code){
 if(!py){importScripts('py/pyodide.js');py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'})}
 let packs=['xgboost','numpy','pandas','scipy','matplotlib','pytest','sqlite3','sklearn'].filter(k=>new RegExp('\\b(import|from) +'+k+'\\b').test(code)).map(k=>k==='sklearn'?'scikit-learn':k)
 let extra=[]
 if(/\b(import|from)\s+flask\b/.test(code)){
   packs.push('click','jinja2')
   extra.push('blinker-1.9.0','itsdangerous-2.2.0','werkzeug-3.1.5','flask-3.1.2')
 }
 if(/\b(import|from)\s+seaborn\b/.test(code)){
   packs.push('matplotlib','pandas','scipy')
   extra.push('seaborn-0.13.2')
 }
 if(/\b(import|from)\s+PIL\b/.test(code))packs.push('pillow')
 if(packs.length)await py.loadPackage(packs)
 for(let key of extra){
   if(loaded.has(key))continue
   const res=await fetch('py/'+key+'-py3-none-any.whl')
   if(!res.ok)throw Error('Package unavailable: '+key)
   py.unpackArchive(await res.arrayBuffer(),'zip',{extractDir:'/lib/python3.12/site-packages'})
   py.runPython('import importlib; importlib.invalidate_caches()')
   loaded.add(key)
 }
 return py
}
onmessage=async({data:{code,tests='',lang='py',input='',seed='',dataset='',sqlRef,exercise,variant}})=>{
try{
 if(lang==='sql'){
 if(!SQL){importScripts('sql-wasm.js');SQL=await initSqlJs({locateFile:f=>new URL(f,location.href).href})}
 let db=new SQL.Database();db.run(seed);postMessage({start:true})
 let data
 try{data=db.exec(code)}finally{db.close()}
 if(sqlRef){if(typeof verifySQL==='undefined')importScripts('sqlcheck.js');verifySQL(code,sqlRef,exercise,seed)}
 return postMessage({out:data.map(t=>t.values.slice(0,200).map(row=>row.map(v=>v===null?'NULL':v).join(' | ')).join('\n')).join('\n'),columns:data.map(t=>t.columns.join(' | ')).join('\n')})
 }
 if(lang==='c'){
 if(!self.JSCPP)importScripts('cc.js')
 let out='';postMessage({start:true})
 JSCPP.run(code,input,{stdio:{write:s=>{if(out.length<5000)out+=s}}})
 return postMessage({out})
 }
 await loadPython(code+(dataset?'\nimport pandas\nimport numpy':''))
 if(dataset){
  if(!/^[a-z]+$/.test(dataset))throw Error("Unknown dataset")
  const response=await fetch("data/"+dataset+".csv")
  if(!response.ok)throw Error("CSV unavailable. Please retry.")
  py.FS.writeFile(dataset+".csv",new Uint8Array(await response.arrayBuffer()))
 }
 postMessage({start:true})
 py.globals.set('_variant',JSON.stringify(variant||null));py.globals.set('_lesson',exercise??-1);py.globals.set('_source',code);py.globals.set('_tests',tests);py.globals.set('_stdin',input)
 let result=py.runPython(`import io,contextlib,traceback,json,sys,base64,os
os.environ['MPLBACKEND']='Agg'
class Limited(io.StringIO):
    def write(self,s):
        if self.tell()>5000: raise ValueError("Too much output. Check your loop.")
        return super().write(s)
def _execute():
    if 'matplotlib.pyplot' in sys.modules:
        sys.modules['matplotlib.pyplot'].close('all')
    env={"__name__":"__main__"}
    buf=Limited()
    error=img=file=""
    sys.stdin=io.StringIO(_stdin)
    with contextlib.redirect_stdout(buf):
        try:
            if _lesson==55 and os.path.exists("game.json"): os.remove("game.json")
            exec(compile(_source,"mission.py","exec"),env)
            def _targetWeight():
                import numpy as np
                x=np.array([-2.,-1.,1.,2.])
                w=0.
                for _ in range(60):w-=0.2*np.mean((1/(1+np.exp(-x*w))-(x>0))*x)
                return w
            env.update(_submitted=_source,_targetWeight=_targetWeight)
            alt=json.loads(_variant)
            if alt:
                import re
                old,new,expected=alt[:3]
                src=_source
                if old:
                    pattern=r'\\s*'.join(map(re.escape,old.split()))
                    if old in src:src=src.replace(old,new,1)
                    else:
                        src,count=re.subn(pattern,lambda m:new,src,count=1)
                        if not count:raise ValueError("Keep the starter input so it can be varied during testing.")
                sys.stdin=io.StringIO(alt[3] if len(alt)>3 else _stdin)
                other={"__name__":"__main__"}
                capture=Limited()
                with contextlib.redirect_stdout(capture):
                    exec(compile(src,"second sample","exec"),other)
                    if expected.startswith("assert "):exec(expected,other)
                    elif expected.isdecimal():
                        import math
                        assert math.isclose(float(capture.getvalue().strip()),float(expected),rel_tol=0,abs_tol=1e-8)
                    else:assert capture.getvalue().strip()==expected
            exec(compile(_tests,"checks","exec"),env)
            if isinstance(env.get("pdf"),io.BytesIO) and env["pdf"].getvalue().startswith(b"%PDF"):
                file=base64.b64encode(env["pdf"].getvalue()).decode()
            if 'matplotlib.pyplot' in sys.modules:
                import matplotlib.pyplot as plt
                if plt.get_fignums():
                    pic=io.BytesIO()
                    plt.savefig(pic,format='png',bbox_inches='tight')
                    img=base64.b64encode(pic.getvalue()).decode()
                    plt.close('all')
        except BaseException as e:
            if isinstance(e,AssertionError):
                error="A test failed. Check the example and try other inputs."
            else:
                error="".join(traceback.format_exception_only(type(e),e))
                frames=traceback.extract_tb(e.__traceback__)
                if frames and frames[-1].filename=="mission.py": error="Line "+str(frames[-1].lineno)+" • "+error
    return json.dumps([buf.getvalue()[:5000],error[:1500],img,file])
_execute()`)
 let [out,error,img,file]=JSON.parse(result);postMessage({out,error,img,file})
}catch(e){postMessage({error:String(e).slice(-600)})}}
