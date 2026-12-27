const {chromium}=require('playwright');const path=require('path');
const start=process.argv[2]||'num', shots=process.argv[3]!=='noshot', mobile=process.argv[3]==='mobile';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext(mobile?{viewport:{width:390,height:800},deviceScaleFactor:2}:{viewport:{width:1280,height:860},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));
const shot=async n=>{if(shots||mobile){await p.waitForTimeout(1100);await p.screenshot({path:`shots/${mobile?'m_':''}${start}_${n}.png`,fullPage:mobile});}};
const act=(a,extra='')=>p.click(`[data-act="${a}"]${extra}`);
await shot('0_intro');
await act('pickStart',`[data-h="${start}"]`);await act('begin');
// S1
const items=await p.evaluate(()=>S1_ITEMS[S.start].map(e=>PRED[S.start](...e)===truth(...e)));
await act('s1show','[data-i="1"]');
for(let i=0;i<4;i++)await act('s1mark',`[data-i="${i}"][data-m="${items[i]?'y':'n'}"]`);
await shot('1_s1_mark');
await act('s1check');
const wrongH=['num','denBig','denSmall','gap'].find(h=>h!==start);
await act('s1guess',`[data-h="${wrongH}"]`);await shot('1_s1_wrongguess');
await act('s1guess',`[data-h="${start}"]`);await shot('1_s1_found');
await act('toS2');
// S2
async function setFrac(a,bb,c,d){
 for(const [k,v] of [['b',bb],['a',a],['d',d],['c',c]]){
  for(let i=0;i<24;i++){const cur=await p.evaluate(k=>S.s2[k],k);if(cur===v)break;await act('stp',`[data-k="${k}"][data-d="${cur<v?1:-1}"]`);}
 }}
let n=0;
await act('s2hint');await act('s2hint');await act('s2hint');await shot('2_s2_hint');
while(n<30){
 const st=await p.evaluate(()=>({pass:S.post[4]>=0.7&&S.ex.length>=4,phase:S.s2.phase}));
 if(st.pass)break;
 let e;
 if(n===0) e=await p.evaluate(()=>{const o={num:[1,2,3,8],denBig:[1,2,1,8],denSmall:[1,3,5,6],gap:[2,3,3,4]}[S.start];return {a:o[0],b:o[1],c:o[2],d:o[3]}});
 else if(n===1) e=await p.evaluate(()=>{const o={num:[2,5,4,5],denBig:[2,3,7,9],denSmall:[1,4,1,7],gap:[2,3,4,9]}[S.start];return {a:o[0],b:o[1],c:o[2],d:o[3]}}); // confirming example
 else e=await p.evaluate(()=>{const h=HYP[argmax(S.post)];return h==='ok'?{a:3,b:5,c:S.ex.length+1,d:11}:findCounter(h,usedSet(),S.post)});
 await setFrac(e.a,e.b,e.c,e.d);
 if(n===0)await shot('2_s2_pick');
 await act('s2ask');
 if(n===0)await shot('2_s2_judge');
 const hasMibo=await p.evaluate(()=>!!S.s2.cur.mibo);
 if(hasMibo){const ok=await p.evaluate(()=>S.s2.cur.mibo===truth(S.s2.a,S.s2.b,S.s2.c,S.s2.d));await act('s2judge',`[data-v="${ok?'y':'n'}"]`);}
 else {const t=await p.evaluate(()=>truth(S.s2.a,S.s2.b,S.s2.c,S.s2.d));await act('s2direct',`[data-v="${t}"]`);}
 await shot('2_s2_reveal'+n);
 n++;
 const pass=await p.evaluate(()=>S.post[4]>=0.7&&S.ex.length>=4);
 if(pass)break; await act('s2next');
}
console.log('s2 examples',n,await p.evaluate(()=>S.post.map(x=>x.toFixed(2))));
await act('toS3');
// S3
for(let demo=0;demo<2;demo++){
 const pr=await p.evaluate(()=>S.s3.pairs[S.s3.demo]);
 const L=pr.b*pr.d/((g=>g)((function gg(a,b){return b?gg(b,a%b):a})(pr.b,pr.d)));
 if(demo===0){const bad=await p.evaluate(()=>{const pr=S.s3.pairs[0];return s3opts(pr.b,pr.d).find(x=>x%pr.b||x%pr.d)});await act('s3opt',`[data-x="${bad}"]`);await shot('3_s3_badopt');}
 await act('s3opt',`[data-x="${L}"]`);
 if(demo===0){await p.fill('#inA','5');await p.fill('#inB',String(pr.c*L/pr.d));await act('s3check');await shot('3_s3_badinput');}
 await p.fill('#inA',String(pr.a*L/pr.b));await p.fill('#inB',String(pr.c*L/pr.d));await act('s3check');
 if(demo===0)await shot('3_s3_step3');
 const t=pr.a*pr.d>pr.c*pr.b?'>':pr.a*pr.d<pr.c*pr.b?'<':'=';
 await act('s3cmp',`[data-v="${t}"]`);
 if(demo===0)await shot('3_s3_done');
 await act('s3nextDemo');
}
await p.fill('#expl','通分就好了');await act('explSend');await p.waitForTimeout(200);await shot('3_s3_expl1');
await p.fill('#expl','因為分母不一樣的時候，每一塊的大小不一樣，不能直接比分子。通分以後每一塊一樣大，就可以比分子。');await act('explSend');await p.waitForTimeout(200);await shot('3_s3_expl2');
await act('toS4');
// S4
for(let i=0;i<3;i++){const ans=await p.evaluate(()=>CLAIMS[S.s4.ci].ans);await act('claim',`[data-k="${i===1?'always':ans}"]`);if(i>=1)await shot('4_s4_claim'+i);await act('claimNext');}
for(let i=0;i<4;i++){const it=await p.evaluate(()=>({t:truth(S.s4.cur.a,S.s4.cur.b,S.s4.cur.c,S.s4.cur.d),g:PRED.gap(S.s4.cur.a,S.s4.cur.b,S.s4.cur.c,S.s4.cur.d),cur:S.s4.cur}));
 console.log('item',JSON.stringify(it.cur));
 if(i===0)await shot('4_s4_item_q');
 await act('item',`[data-v="${i===1?it.g:it.t}"]`);await shot('4_s4_item'+i);await act('itemNext');}
await shot('5_report');
if(!mobile)await p.screenshot({path:`shots/${start}_5_report_full.png`,fullPage:true});
await act('teacher');await shot('6_teacher');
// reload persistence
await p.reload();const stg=await p.evaluate(()=>S.stage);console.log('after reload stage',stg);
console.log('errors',errs);await b.close();})().catch(e=>{console.error(e);process.exit(1)});
