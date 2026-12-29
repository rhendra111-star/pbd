const fs=require('node:fs');const path=require('node:path');
const dir=path.join(__dirname,'..','release');
if(fs.existsSync(dir))fs.rmSync(dir,{recursive:true,force:true});
fs.mkdirSync(dir,{recursive:true});
console.log('Release folder cleaned.');
