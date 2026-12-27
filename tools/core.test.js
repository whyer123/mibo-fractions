const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];
p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));
const r=await p.evaluate(()=>{const out={};
 // S1: 2 right 2 wrong, uniquely identifies rule
 for(const h of ['num','denBig','denSmall','gap']){const it=S1_ITEMS[h];
  const right=it.filter(e=>PRED[h](...e)===truth(...e)).length;
  const amb=['num','denBig','denSmall','gap'].filter(g=>g!==h&&it.every(e=>PRED[g](...e)===PRED[h](...e)));
  out['s1_'+h]={right,amb};}
 // S2 sim
 const all=[];for(let b=2;b<=12;b++)for(let d=2;d<=12;d++)for(let a=1;a<b;a++)for(let c=1;c<d;c++)if(!(a==c&&b==d))all.push([a,b,c,d]);
 function sim(start,policy){let post=priorFor(start),n=0,used=new Set(),path=[];
  while(!(post[4]>=0.7&&n>=4)&&n<60){const m=argmax(post),h=HYP[m];let e;
   if(policy==='random')e=all[Math.floor(Math.random()*all.length)];
   else if(policy==='counter'){const c=all.filter(x=>h==='ok'||PRED[h](...x)!==truth(...x));e=c[Math.floor(Math.random()*c.length)];}
   else {const c=all.filter(x=>truth(...x)==='=');e=c[Math.floor(Math.random()*c.length)];}
   const k=keyOf(...e);if(used.has(k))continue;used.add(k);post=teachMibo(post,...e);n++;path.push(HYP[argmax(post)]);}
  return {n,path};}
 for(const st of ['num','denBig','denSmall','gap'])for(const pol of ['random','counter','equal']){let s=0,mx=0;for(let i=0;i<300;i++){const r=sim(st,pol);s+=r.n;mx=Math.max(mx,r.n);}out[`sim_${st}_${pol}`]=(s/300).toFixed(1)+' max '+mx;}
 out.example=sim('num','counter');
 // claims truth check
 out.claims=CLAIMS.map(c=>c.ex.map(e=>truth(...e)));
 const pk=pickAdaptive(STU_PRIOR,new Set());out.pick=pk;
 out.opts=[s3opts(3,4),s3opts(6,9),s3opts(2,7),s3opts(4,6)];
 out.judge=[judgeExplain('因為分母不一樣的時候，每一塊的大小不一樣，通分以後就可以比分子'),judgeExplain('通分就好了啊'),judgeExplain('不知道耶哈哈哈')].map(x=>x.level);
 return out;});
console.log(JSON.stringify(r,null,1));console.log('errors',errs);await b.close();})();
