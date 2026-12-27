const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.setContent('<body style="font:40px sans-serif">米寶 🧠 🎯 💡 🔊 ⭕ ❌ <span style="font-family:\'Noto Color Emoji\'">🧠🎯</span></body>');
await p.screenshot({path:'smoke.png',clip:{x:0,y:0,width:900,height:80}});await b.close()})();
