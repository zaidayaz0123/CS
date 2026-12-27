const checks5={

7:'import ast\nassert any(isinstance(t,ast.For) for t in ast.walk(ast.parse(_submitted)))',
51:'import ast\nassert any(isinstance(t,ast.Call) and getattr(t.func,"id","")=="int" and len(t.args)==2 and getattr(t.args[0],"value","")=="1101" and getattr(t.args[1],"value",0)==2 for t in ast.walk(ast.parse(_submitted)))',
55:'import json\nwith open("game.json") as _f: assert json.load(_f)==d=={"xp":20}',
395:'assert len(plt.gca().patches)>=2 and df.groupby("group")["time"].median().tolist()==[4.,6.]',
413:'assert model.get_params()["max_depth"]==2',
485:'assert not model.fit_intercept',
620:'assert sorted(p["alpha"] for p in search.cv_results_["params"])==[0,1,10]',
674:'assert np.isclose(weight, _targetWeight())',
1007:'assert np.array_equal(R @ np.array([0,1]),[-1,0])'
}
const changed5={
2:['tickets = 3','tickets = 5','410'],3:['score = "15"','score = "27"','32'],5:['power = 80','power = 79','False'],6:['score = 59','score = 60','Go'],10:['prices = [8, 9, 12, 11]','prices = [3, 4, 5, 6, 8]','[6, 8]'],
24:['20,3','42,3','[42, 15]'],53:['','','Mira Das','  mIRA das  '],60:['/project/src','/a/b/src','/a/b/tests'],61:['Orbit','Comet','Comet'],
656:['bias = np.array([0.,0.])','bias = np.array([1.,2.])','assert np.allclose(raw,[[2,1],[-1,4]])'],
710:['K = np.ones((3,2))','K = np.array([[1.,1.],[2.,1.],[0.,0.]])','assert np.isclose(weights[1,1],1/(1+np.exp(-1/np.sqrt(2))))'],
1070:['A = np.diag([3., 1.])','A = np.array([[3.,0.],[0.,1.],[0.,0.]])','assert U.shape==(3,2) and Vt.shape==(2,2)'],
1079:['w, b = 1., 0.','w, b = 1., 1.','assert np.allclose([dw,db],[-2,-1])']
}
const req5={0:'Use a single print call with the quoted message.',7:'Use a for loop.',51:'Keep the int conversion and its base of 2.',46:'Create the by_city index on sales(city) and the local view.',413:'Limit tree depth to two.',485:'Fit without an intercept.',620:'Search precisely 0, 1 and 10.',656:'Add bias before applying ReLU.',674:'Use the sigmoid update for all 60 steps.',710:'Scale by the square root of key width.',1007:'Rotate both basis vectors by a counterclockwise quarter turn.',1070:'Use reduced SVD, including on rectangular inputs.',1079:'Use prediction minus target even when b is nonzero.',395:'Draw a box plot for both groups.'}
function checkID(l){return l?.unit!=null?units[l.unit].start+8:l?.id}
function graded(l){
 if(!l)return {}
 let id=checkID(l),tests=l.tests||''
 if(l.lang==='sql')return {sqlRef:l.full||l.code.replace('...',l.answer),exercise:id}
 if(checks5[id])tests+='\n'+checks5[id]
 return {tests,variant:changed5[id],exercise:id}
}
function matches(a,b){
 const number=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i
 return a===b || (number.test(a)&&number.test(b)&&Number.isFinite(+a)&&Math.abs(+a- +b)<1e-8)
}
function pendingDots(code,lang){
 return code.split('\n').some(line=>line.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'').split(lang==='py'?'#':lang==='sql'?'--':'//')[0].includes('...'))
}
