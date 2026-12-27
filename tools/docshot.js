const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:794,height:1123}});
await p.emulateMedia({media:'print'});
await p.goto('file://'+path.resolve(__dirname,'doc.html'));await p.addStyleTag({content:'body{padding:40px}'});await p.waitForTimeout(500);
const h=await p.evaluate(()=>document.body.scrollHeight);console.log(h);
await p.screenshot({path:'doc_a.png',fullPage:true,clip:{x:0,y:1500,width:794,height:1500}});
await b.close()})();
