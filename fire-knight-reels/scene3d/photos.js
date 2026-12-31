const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+__dirname+'/photos.html');
require('fs').mkdirSync(process.argv[2],{recursive:true});
for(const id of ['beach','wedding','swing','elders','hills','birthday','old']) await p.locator('#'+id).screenshot({path:process.argv[2]+'/'+id+'.png'});
await b.close()})();
