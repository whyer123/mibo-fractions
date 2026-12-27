const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+path.resolve(__dirname,'doc.html'));await p.waitForTimeout(800);
await p.pdf({path:path.resolve(__dirname,'../submission/作品說明書_換我當老師：教AI米寶比分數.pdf'),format:'A4',printBackground:true});
await b.close()})();
