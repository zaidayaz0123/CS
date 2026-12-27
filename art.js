function landscape(){
let c=document.querySelector('canvas'),g=c.getContext('2d'),s=937,r=()=> (s=s*16807%2147483647)/2147483647,b=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))},W=c.width,H=c.height
let sky=g.createLinearGradient(0,0,0,125);['#171440','#45319a','#a44dd4','#fa829f','#ffbb78'].forEach((v,i)=>sky.addColorStop(i/4,v));b(0,0,W,H,sky)
for(let i=0;i<310;i++){let x=r()*W,y=r()*90;b(x,y,1,1,'#fff9');if(i%20==0){b(x-1,y,3,1,'#ffe4fb');b(x,y-2,1,5,'#ffe4fb')}}
for(let x of [292,458,385])for(let i=0;i<19;i++)b(x-i,13+x%30+i*.5,2,1,'rgba(255,242,255,'+(1-i/19)+')')
for(let i=0;i<34;i++){let x=r()*W,y=37+r()*56;for(let j=0;j<14;j++)b(x+r()*38,y+r()*6,4+r()*27,1+r()*2,'#ff99c437')}
for(let i=-23;i<=23;i++){let k=Math.round(Math.sqrt(529-i*i));if(i<9||i%4)b(349-k,78+i,2*k,1,i<0?'#fff5b1':'#ffcf8b')}
function ridge(pts,col,lit){
let drift=0
for(let i=1;i<pts.length;i++){let [x,y]=pts[i-1],[a,d]=pts[i];for(;x<a;x++){drift=drift*.78+r()*3-1.5;let h=y+(d-y)*(x-pts[i-1][0])/(a-pts[i-1][0])+drift;b(x,h,1,H,col);if((d-y)*(x-349)>0) b(x,h,1,r()*7+1,lit)}}
}
ridge([[0,60],[212,84],[252,52],[288,86],[306,71],[347,103],[391,63],[411,72],[454,42],[510,75],[560,46]],'#6438a0','#cc6bc4')
ridge([[0,72],[245,99],[272,77],[329,111],[350,105],[368,108],[418,81],[450,97],[560,63]],'#412a80','#8950b9')
b(0,110,W,55,'#8050b9');for(let i=0;i<480;i++){let x=r()*W;b(x,110+r()*50,r()*15,1,Math.abs(x-343)<r()*40?'#ffafac':'#ac6ad8')}
function pine(x,y,h,col){b(x-1,y-h,2,h,col);for(let i=2;i<h*.9;i++){let k=(.5+i% (h/4)/(h/4))*.22*i+r();b(x-k,y-h+i,k*2,1,col)}}
for(let j=0;j<2;j++)for(let x=0;x<W;x++){let y=124+j*21-Math.abs(x-343)*.28+5*Math.sin(x/17),col=j?'#161444':'#302265';b(x,y,1,160,col);if(r()<.28)pine(x,y+2,3+r()*(5+Math.abs(x-343)*.12),col)}
for(let x=363;x<W;x++){let h=117+Math.max(0,387-x)*.33+Math.sin(x*.09)*2+r()*2;b(x+Math.max(0,378-x)*.35,h,1,70,'#100e2c');b(x,h,1,r()*8+4,'#462476');b(x,h,1,r()*3+1,'#cc65af');if(r()<.4)b(x,h-3*r(),1,4,'#ef8eaa');if(r()<.25)b(x,h+11,2,r()*18,'#291854')}
for(let x of [485,498,514,530,552])pine(x,125,52+r()*60,'#0c0c28')
for(let x of [228,254,274,294,303])pine(x,164,16+r()*42,'#0f1032')
let palette={K:'#110e32',W:'#fff5e2',G:'#bfb9e8',B:'#685fa5',D:'#272452',V:'#3b4896',C:'#6cfafa',T:'#27a9e0',R:'#fc5247',O:'#ffab51'}
let sprite=[
'          KKKKKKKK','        KKW W WWWGKK','       KWWWWWWWWWWGGK','      KWWKKKKKKKKWWGBK','     KWWKTTTTVVVVKGGBK','     KWKCCCVD DDDDKGBBK','     KWKCCVDDDDDDDKGWWK','     KWKTVDDDDDDDDKGBGK','     KGKDDDDDDDDDVKBBBK','      KGKDDDDDDVVKBBBK','       KGGKKKKKKKBBBK','        KROOOOOORRKK   RRRR','       KWRRRRRRROORRRRROOOORR','      KWWGWWGGGBKGRRRRR    RRROO','      KWGKGWDDGGKGBKK','     KWWGKGGGGGBKWGBK','     KGGKKBBBBBBKGGBK','     KDDKWWWGGGBKBBBK','      KKKGGGKKGGBKKK','        KWGGKKWGBK','       KWWGBKKWGBBK','       KDDDKKKDDDDK','       KKKKK KKKKKK']
sprite.forEach((row,y)=>[...row.replace('W W W','WWWWW').replace('D D','DDD')].forEach((v,x)=>{if(v!=' ')b(395+x*2,71+y*2,2,2,palette[v])}))
}
