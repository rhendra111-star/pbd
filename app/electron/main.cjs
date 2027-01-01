const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const Database = require("better-sqlite3");
const express = require("express");
const crypto = require("node:crypto");

let db, lanServer, lanToken, networkConfig={mode:"standalone"};
let localSession=null, remoteSessionToken=null, remoteSessionUser=null;
const sessions=new Map();
const SESSION_TTL_MS=8*60*60*1000;
const ROLE_LABELS={admin:"Kepala Sekolah",operator:"Operator",treasurer:"Bendahara",teacher:"Tim PBD"};
const ROLE_PERMISSIONS={
 admin:["*"],
 operator:["dashboard","profil","input","analisis","benahi","rkt","ksp","monitor","validasi","perbandingan","network","backup","users"],
 treasurer:["dashboard","rkas","monitor","backup"],
 teacher:["dashboard","analisis","benahi","rkt","ksp","monitor"]
};
function dataDir(){const d=app.getPath("userData");fs.mkdirSync(d,{recursive:true});return d;}
function loadNetworkConfig(){try{networkConfig={...networkConfig,...JSON.parse(fs.readFileSync(path.join(dataDir(),"network-config.json"),"utf8"))};}catch{}}
function persistNetworkConfig(){fs.writeFileSync(path.join(dataDir(),"network-config.json"),JSON.stringify(networkConfig,null,2),"utf8");}
function openDatabase(){
 const dir=path.join(dataDir(),"database");fs.mkdirSync(dir,{recursive:true});
 db=new Database(path.join(dir,"school.sqlite"));db.pragma("journal_mode = WAL");db.pragma("foreign_keys = ON");db.pragma("busy_timeout = 5000");
 db.exec(`
 CREATE TABLE IF NOT EXISTS app_state(id INTEGER PRIMARY KEY CHECK(id=1),payload TEXT NOT NULL,updated_at TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,role TEXT,action TEXT NOT NULL,created_at TEXT NOT NULL,details TEXT);
 CREATE TABLE IF NOT EXISTS backup_history(id INTEGER PRIMARY KEY AUTOINCREMENT,file_name TEXT NOT NULL,created_at TEXT NOT NULL,kind TEXT DEFAULT 'manual');
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE NOT NULL,display_name TEXT NOT NULL,role TEXT NOT NULL,salt TEXT NOT NULL,password_hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);
 `);
 // Upgrade an older V0.x database safely.
 const cols=db.prepare("PRAGMA table_info(app_state)").all().map(x=>x.name);
 if(!cols.includes("version"))db.exec("ALTER TABLE app_state ADD COLUMN version INTEGER NOT NULL DEFAULT 1");
}
function hashPassword(password,salt){return crypto.scryptSync(password,salt,64).toString("hex");}
function validPassword(password){return typeof password==="string"&&password.length>=10&&password.length<=128;}
function userCount(){return db.prepare("SELECT COUNT(*) n FROM users").get().n;}
function publicUser(u){return {id:u.id,username:u.username,displayName:u.display_name,role:u.role,roleLabel:ROLE_LABELS[u.role]||u.role,active:!!u.active};}
function addUser({username,displayName,role,password}){
 username=String(username||"").trim().toLowerCase();
 displayName=String(displayName||"").trim();
 if(!/^[a-z0-9._-]{3,32}$/.test(username))throw new Error("Username 3–32 karakter: huruf kecil, angka, titik, garis bawah atau minus.");
 if(displayName.length<2)throw new Error("Nama pengguna minimal 2 karakter.");
 if(!Object.hasOwn(ROLE_LABELS,role))throw new Error("Peran pengguna tidak valid.");
 if(!validPassword(password))throw new Error("Password minimal 10 karakter.");
 const salt=crypto.randomBytes(16).toString("hex");
 db.prepare("INSERT INTO users(username,display_name,role,salt,password_hash,active,created_at) VALUES(?,?,?,?,?,1,?)")
 .run(username,displayName,role,salt,hashPassword(password,salt),new Date().toISOString());
 return publicUser(db.prepare("SELECT * FROM users WHERE username=?").get(username));
}
function authenticate(username,password){
 const u=db.prepare("SELECT * FROM users WHERE username=? AND active=1").get(String(username||"").trim().toLowerCase());
 if(!u||!validPassword(String(password||"")))return null;
 const got=Buffer.from(hashPassword(password,u.salt),"hex"),expected=Buffer.from(u.password_hash,"hex");
 if(got.length!==expected.length||!crypto.timingSafeEqual(got,expected))return null;
 return publicUser(u);
}
function makeSession(user){const token=crypto.randomBytes(32).toString("hex");sessions.set(token,{user,expires:Date.now()+SESSION_TTL_MS});return {token,user};}
function getSession(token){const s=sessions.get(token);if(!s)return null;if(s.expires<Date.now()){sessions.delete(token);return null;}s.expires=Date.now()+SESSION_TTL_MS;return s;}
function audit(action,details="",user=null){db.prepare("INSERT INTO audit_log(username,role,action,created_at,details) VALUES(?,?,?,?,?)").run(user?.username||"system",user?.role||"system",action,new Date().toISOString(),details);}
function getLocalState(){const r=db.prepare("SELECT payload,version,updated_at FROM app_state WHERE id=1").get();return r?{state:JSON.parse(r.payload),version:r.version,updatedAt:r.updated_at}:{state:null,version:0};}
function setLocalState(state,expectedVersion,user,action="save_state"){
 if(!state||typeof state!=="object")throw new Error("Data aplikasi tidak valid.");
 const tx=db.transaction(()=>{
  const current=db.prepare("SELECT version FROM app_state WHERE id=1").get();
  const currentVersion=current?.version||0;
  if(expectedVersion!==undefined&&expectedVersion!==null&&Number(expectedVersion)!==currentVersion)throw new Error("CONFLICT: Data telah diubah pengguna lain. Muat ulang data sebelum menyimpan.");
  const next=currentVersion+1;
  db.prepare(`INSERT INTO app_state(id,payload,updated_at,version) VALUES(1,?,?,?)
   ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at,version=excluded.version`)
   .run(JSON.stringify(state),new Date().toISOString(),next);
  audit(action,`version=${next}`,user);
  return {ok:true,version:next};
 });
 return tx();
}

function same(a,b){return JSON.stringify(a??null)===JSON.stringify(b??null);}
function stateForRole(state,role){
 if(!state)return null;
 const copy=JSON.parse(JSON.stringify(state));
 if(role==="treasurer"){copy.roots={};copy.ksp={};copy.snapshots=[];}
 if(role==="teacher"){copy.budgets=[];}
 return copy;
}
function mergeRoleState(before,incoming,role){
 if(!before||role==="admin"||role==="operator")return incoming;
 const merged=JSON.parse(JSON.stringify(before));
 if(role==="treasurer")merged.budgets=incoming.budgets||[];
 else if(role==="teacher"){merged.roots=incoming.roots||{};merged.rkt=incoming.rkt||[];merged.ksp=incoming.ksp||{};}
 return merged;
}
function validateRoleChange(before,after,role){
 if(role==="admin"||role==="operator")return;
 if(role==="treasurer"){
  const keys=["profile","indicators","roots","rkt","ksp","snapshots"];
  if(keys.some(k=>!same(before?.[k],after?.[k])))throw new Error("Akun Bendahara hanya boleh mengubah data RKAS/anggaran.");
  return;
 }
 if(role==="teacher"){
  const keys=["profile","indicators","budgets","snapshots"];
  if(keys.some(k=>!same(before?.[k],after?.[k])))throw new Error("Akun Guru/Tim PBD hanya boleh mengubah refleksi, RKT, KSP, dan monitoring.");
  return;
 }
 throw new Error("Peran tidak memiliki hak mengubah data.");
}
function startLanServer(){
 if(lanServer)return;
 const api=express();api.use(express.json({limit:"30mb"}));
 lanToken=networkConfig.token||crypto.randomBytes(24).toString("hex");networkConfig.token=lanToken;persistNetworkConfig();
 api.get("/api/health",(_q,r)=>r.json({ok:true,app:"PBD SMART SCHOOL",version:"3.0.0"}));
 api.get("/api/pairing-test",(req,res)=>{
  if(req.headers["x-pbd-token"]!==lanToken)return res.status(401).json({error:"Token pairing tidak valid."});
  res.json({ok:true,paired:true});
 });
 api.post("/api/bootstrap",(req,res)=>{
  if(req.headers["x-pbd-token"]!==lanToken)return res.status(401).json({error:"Token pairing tidak valid."});
  if(userCount()!==0)return res.status(409).json({error:"Akun awal sudah dibuat."});
  try{const user=addUser({...req.body,role:"admin"});audit("bootstrap_admin",user.username,user);res.json({ok:true,user});}
  catch(e){res.status(400).json({error:e.message});}
 });
 api.use("/api", (req,res,next)=>{
  if(req.path==="/login")return next();
  if(req.headers["x-pbd-token"]!==lanToken)return res.status(401).json({error:"Token pairing tidak valid."});
  const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
  const session=getSession(token);if(!session)return res.status(401).json({error:"Sesi berakhir. Silakan login kembali."});
  req.pbdSession=session;next();
 });
 api.post("/api/login",(req,res)=>{
  if(req.headers["x-pbd-token"]!==lanToken)return res.status(401).json({error:"Token pairing tidak valid."});
  const user=authenticate(req.body?.username,req.body?.password);
  if(!user)return res.status(401).json({error:"Username atau password salah."});
  const session=makeSession(user);audit("login",user.username,user);res.json({ok:true,...session});
 });
 api.post("/api/delete-rapor-data",async(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Hanya Administrator yang dapat menghapus data Rapor Pendidikan."});
  try{const result=await deleteRaporData(!!req.body?.clearSnapshots,req.pbdSession.user,req.body?.state);res.json(result);}
  catch(e){res.status(400).json({error:e.message});}
 });
 api.get("/api/state",(req,res)=>{
  const data=getLocalState();data.state=stateForRole(data.state,req.pbdSession.user.role);res.json(data);
 });
 api.put("/api/state",(req,res)=>{
  try{
   const before=getLocalState();
   const merged=mergeRoleState(before.state,req.body?.state,req.pbdSession.user.role);
   validateRoleChange(before.state,merged,req.pbdSession.user.role);
   const result=setLocalState(merged,req.body?.expectedVersion,req.pbdSession.user,"lan_state_save");res.json(result);
  }
  catch(e){res.status(e.message.startsWith("CONFLICT:")?409:400).json({error:e.message});}
 });
 api.get("/api/audit",(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Tidak berwenang."});
  res.json(db.prepare("SELECT username,role,action,created_at,details FROM audit_log ORDER BY id DESC LIMIT 100").all());
 });
 api.get("/api/users",(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Hanya Kepala Sekolah yang dapat mengelola akun."});
  res.json(db.prepare("SELECT id,username,display_name,role,active,created_at FROM users ORDER BY id").all());
 });
 api.post("/api/users",(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Tidak berwenang."});
  try{const u=addUser(req.body);audit("create_user",u.username,req.pbdSession.user);res.json({ok:true,user:u});}
  catch(e){res.status(400).json({error:e.message});}
 });
 api.patch("/api/users/:id/status",(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Hanya Administrator yang dapat mengubah status akun."});
  try{
   const target=db.prepare("SELECT id,username,role FROM users WHERE id=?").get(Number(req.params.id));
   if(!target)return res.status(404).json({error:"Akun tidak ditemukan."});
   if(target.id===req.pbdSession.user.id)throw new Error("Anda tidak dapat menonaktifkan akun sendiri.");
   if(target.role==="admin"&&req.body?.active===false&&db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin' AND active=1").get().n<=1)throw new Error("Tidak dapat menonaktifkan Administrator aktif terakhir.");
   db.prepare("UPDATE users SET active=? WHERE id=?").run(req.body?.active?1:0,target.id);
   audit(req.body?.active?"activate_user":"deactivate_user",target.username,req.pbdSession.user);res.json({ok:true});
  }catch(e){res.status(400).json({error:e.message});}
 });
 api.post("/api/users/:id/reset-password",(req,res)=>{
  if(req.pbdSession.user.role!=="admin")return res.status(403).json({error:"Hanya Administrator yang dapat reset password."});
  try{
   const target=db.prepare("SELECT id,username FROM users WHERE id=?").get(Number(req.params.id));
   if(!target)return res.status(404).json({error:"Akun tidak ditemukan."});
   if(!validPassword(req.body?.password))throw new Error("Password harus 10–128 karakter.");
   const salt=crypto.randomBytes(16).toString("hex");
   db.prepare("UPDATE users SET salt=?,password_hash=? WHERE id=?").run(salt,hashPassword(req.body.password,salt),target.id);
   audit("reset_user_password",target.username,req.pbdSession.user);res.json({ok:true});
  }catch(e){res.status(400).json({error:e.message});}
 });
 api.post("/api/logout",(req,res)=>{const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");sessions.delete(token);res.json({ok:true});});
 const port=Number(networkConfig.port||47831);
 lanServer=api.listen(port,"0.0.0.0",()=>console.log(`PBD Host listening on ${port}`));
 lanServer.on("error",e=>console.error("LAN server error",e));
}
function stopLanServer(){if(lanServer){lanServer.close();lanServer=null;}}
async function remoteRequest(method,route,body,auth=true){
 if(!networkConfig.host||!networkConfig.token)throw new Error("Alamat host atau token belum diatur.");
 const headers={"Content-Type":"application/json","X-PBD-Token":networkConfig.token};
 if(auth&&remoteSessionToken)headers.Authorization=`Bearer ${remoteSessionToken}`;
 const response=await fetch(`http://${networkConfig.host}:${Number(networkConfig.port||47831)}${route}`,{method,headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(7000)});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||`Host merespons ${response.status}.`);
 return data;
}
async function deleteRaporData(clearSnapshots,user,fallbackState=null){
 const current=getLocalState();
 // The renderer may have loaded the last valid state from localStorage when
 // this installation has no app_state row in SQLite yet. Use it only as a
 // fallback; an existing SQLite state always takes precedence.
 const sourceState=current.state || (fallbackState && typeof fallbackState === "object" ? fallbackState : null);
 if(!sourceState)throw new Error("Data aplikasi tidak ditemukan di SQLite maupun penyimpanan lokal. Muat ulang data aplikasi sebelum mencoba lagi.");
 const raporCount=(Array.isArray(sourceState.indicators)?sourceState.indicators.length:0)
  +(Array.isArray(sourceState.officialRecommendations)?sourceState.officialRecommendations.length:0)
  +(Array.isArray(sourceState.officialPriorityRecommendations)?sourceState.officialPriorityRecommendations.length:0);
 if(raporCount===0)throw new Error("Tidak ada data Rapor Pendidikan yang dapat dihapus. Impor data terlebih dahulu atau periksa sumber penyimpanan.");
 const backupDir=path.join(dataDir(),"backups");fs.mkdirSync(backupDir,{recursive:true});
 const stamp=new Date().toISOString().replace(/[:.]/g,"-");
 const backupPath=path.join(backupDir,`school-before-rapor-delete-${stamp}.sqlite`);
 await db.backup(backupPath);
 const stateBackupPath=path.join(backupDir,`school-state-before-rapor-delete-${stamp}.json`);
 fs.writeFileSync(stateBackupPath,JSON.stringify({format:"PBD_SMART_SCHOOL_STATE_BACKUP",createdAt:new Date().toISOString(),state:sourceState},null,2),"utf8");
 const next=JSON.parse(JSON.stringify(sourceState));
 const deleted={indicators:Array.isArray(next.indicators)?next.indicators.length:0,officialRecommendations:Array.isArray(next.officialRecommendations)?next.officialRecommendations.length:0,officialPriorityRecommendations:Array.isArray(next.officialPriorityRecommendations)?next.officialPriorityRecommendations.length:0,snapshots:clearSnapshots&&Array.isArray(next.snapshots)?next.snapshots.length:0};
 next.indicators=[];next.officialRecommendations=[];next.officialPriorityRecommendations=[];next.raporMetadata={};next.selectedPriorities=[];next.roots={};
 if(clearSnapshots)next.snapshots=[];
 const result=setLocalState(next,current.state ? current.version : 0,user,"delete_rapor_data");
 audit("delete_rapor_data",JSON.stringify({...deleted,clearSnapshots,backup:path.basename(backupPath)}),user);
 return {ok:true,state:next,version:result.version,backupPath,stateBackupPath,deleted};
}
function createWindow(){
 const win=new BrowserWindow({width:1440,height:940,minWidth:1024,minHeight:700,title:"PBD SMART SCHOOL 3.0",
 webPreferences:{preload:path.join(__dirname,"preload.cjs"),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.loadFile(path.join(__dirname,"../renderer/index.html"));
}
ipcMain.handle("pbd:auth-status",()=>({needsSetup:userCount()===0,mode:networkConfig.mode}));
ipcMain.handle("pbd:bootstrap",(_e,credentials)=>{
 if(networkConfig.mode==="client")throw new Error("Buat akun administrator pertama pada komputer Host.");
 if(userCount()!==0)throw new Error("Administrator awal sudah dibuat.");
 const user=addUser({...credentials,role:"admin"});localSession=makeSession(user);audit("bootstrap_admin",user.username,user);return {ok:true,user};
});
ipcMain.handle("pbd:login",async(_e,credentials)=>{
 if(networkConfig.mode==="client"){
  const result=await remoteRequest("POST","/api/login",credentials,false);remoteSessionToken=result.token;remoteSessionUser=result.user;return {ok:true,user:result.user};
 }
 const user=authenticate(credentials.username,credentials.password);if(!user)throw new Error("Username atau password salah.");
 localSession=makeSession(user);audit("login",user.username,user);return {ok:true,user};
});
ipcMain.handle("pbd:logout",async()=>{
 if(networkConfig.mode==="client"&&remoteSessionToken){try{await remoteRequest("POST","/api/logout",{},true);}catch{}remoteSessionToken=null;remoteSessionUser=null;}
 if(localSession)sessions.delete(localSession.token);localSession=null;return {ok:true};
});
ipcMain.handle("pbd:load-state",async()=>{
 if(networkConfig.mode==="client"){const r=await remoteRequest("GET","/api/state");return r;}
 const s=getSession(localSession?.token);if(!s)throw new Error("Silakan login kembali.");
 const data=getLocalState();data.state=stateForRole(data.state,s.user.role);return data;
});
ipcMain.handle("pbd:save-state",async(_e,state,expectedVersion)=>{
 if(networkConfig.mode==="client")return remoteRequest("PUT","/api/state",{state,expectedVersion},true);
 const s=getSession(localSession?.token);if(!s)throw new Error("Silakan login kembali.");
 const before=getLocalState();
 const merged=mergeRoleState(before.state,state,s.user.role);
 validateRoleChange(before.state,merged,s.user.role);
 return setLocalState(merged,expectedVersion,s.user);
});
ipcMain.handle("pbd:app-info",()=>({version:app.getVersion(),dataPath:app.getPath("userData"),mode:networkConfig.mode,host:networkConfig.host||"",port:Number(networkConfig.port||47831)}));
ipcMain.handle("pbd:network-config",()=>({mode:networkConfig.mode||"standalone",host:networkConfig.host||"",port:Number(networkConfig.port||47831),token:networkConfig.mode==="host"?(networkConfig.token||""):""}));
ipcMain.handle("pbd:configure-network",async(_e,c)=>{
 const mode=c?.mode;if(!["standalone","host","client"].includes(mode))throw new Error("Mode jaringan tidak dikenal.");
 if(mode==="client"){
  const host=String(c.host||"").trim(),port=Number(c.port||47831),token=String(c.token||"").trim();
  if(!host||!token||!Number.isInteger(port)||port<1||port>65535)throw new Error("Isi alamat IP host, port, dan token pairing.");
  const old=networkConfig;networkConfig={mode:"client",host,port,token};
  try{await remoteRequest("GET","/api/pairing-test",null,false);persistNetworkConfig();stopLanServer();remoteSessionToken=null;remoteSessionUser=null;return {ok:true,mode};}
  catch(e){networkConfig=old;throw e;}
 }
 if(mode==="host"){stopLanServer();networkConfig={mode:"host",port:Number(c.port||47831),token:crypto.randomBytes(24).toString("hex")};persistNetworkConfig();startLanServer();return {ok:true,mode,port:networkConfig.port,token:networkConfig.token};}
 stopLanServer();networkConfig={mode:"standalone"};persistNetworkConfig();return {ok:true,mode};
});
ipcMain.handle("pbd:audit-list",async()=>{
 if(networkConfig.mode==="client")return remoteRequest("GET","/api/audit",null,true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya Kepala Sekolah dapat melihat audit.");
 return db.prepare("SELECT username,role,action,created_at,details FROM audit_log ORDER BY id DESC LIMIT 100").all();
});
ipcMain.handle("pbd:users-list",async()=>{
 if(networkConfig.mode==="client")return remoteRequest("GET","/api/users",null,true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya Kepala Sekolah yang dapat mengelola akun.");
 return db.prepare("SELECT id,username,display_name,role,active,created_at FROM users ORDER BY id").all();
});
ipcMain.handle("pbd:user-create",async(_e,u)=>{
 if(networkConfig.mode==="client")return remoteRequest("POST","/api/users",u,true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Tidak berwenang.");
 const user=addUser(u);audit("create_user",user.username,s.user);return {ok:true,user};
});
ipcMain.handle("pbd:user-set-active",async(_e,{id,active})=>{
 if(networkConfig.mode==="client")return remoteRequest("PATCH",`/api/users/${Number(id)}/status`,{active:!!active},true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya Administrator yang dapat mengubah status akun.");
 const target=db.prepare("SELECT id,username,role FROM users WHERE id=?").get(Number(id));if(!target)throw new Error("Akun tidak ditemukan.");
 if(target.id===s.user.id)throw new Error("Anda tidak dapat menonaktifkan akun sendiri.");
 if(target.role==="admin"&&!active&&db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin' AND active=1").get().n<=1)throw new Error("Tidak dapat menonaktifkan Administrator aktif terakhir.");
 db.prepare("UPDATE users SET active=? WHERE id=?").run(active?1:0,target.id);audit(active?"activate_user":"deactivate_user",target.username,s.user);return {ok:true};
});
ipcMain.handle("pbd:user-reset-password",async(_e,{id,password})=>{
 if(networkConfig.mode==="client")return remoteRequest("POST",`/api/users/${Number(id)}/reset-password`,{password},true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya Administrator yang dapat reset password.");
 if(!validPassword(password))throw new Error("Password harus 10–128 karakter.");
 const target=db.prepare("SELECT id,username FROM users WHERE id=?").get(Number(id));if(!target)throw new Error("Akun tidak ditemukan.");
 const salt=crypto.randomBytes(16).toString("hex");db.prepare("UPDATE users SET salt=?,password_hash=? WHERE id=?").run(salt,hashPassword(password,salt),target.id);
 audit("reset_user_password",target.username,s.user);return {ok:true};
});
ipcMain.handle("pbd:delete-rapor-data",async(_e,options={})=>{
 if(networkConfig.mode==="client")return remoteRequest("POST","/api/delete-rapor-data",{clearSnapshots:!!options.clearSnapshots},true);
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya Administrator yang dapat menghapus data Rapor Pendidikan.");
 return deleteRaporData(!!options.clearSnapshots,s.user,options.state);
});
ipcMain.handle("pbd:backup",async()=>{
 const currentUser=networkConfig.mode==="client"?remoteSessionUser:getSession(localSession?.token)?.user;
 if(currentUser?.role!=="admin")throw new Error("Backup penuh hanya dapat dilakukan Kepala Sekolah.");
 const {canceled,filePath}=await dialog.showSaveDialog({title:"Backup PBD SMART SCHOOL",defaultPath:`PBD_backup_${new Date().toISOString().slice(0,10)}.json`,filters:[{name:"Backup JSON",extensions:["json"]}]});
 if(canceled||!filePath)return {canceled:true};
 let state;if(networkConfig.mode==="client")state=(await remoteRequest("GET","/api/state")).state;else state=getLocalState().state;
 const payload={format:"PBD_SMART_SCHOOL_BACKUP",version:2,createdAt:new Date().toISOString(),state};
 fs.writeFileSync(filePath,JSON.stringify(payload,null,2),"utf8");
 db.prepare("INSERT INTO backup_history(file_name,created_at,kind) VALUES(?,?,?)").run(path.basename(filePath),new Date().toISOString(),"manual");
 audit("backup",path.basename(filePath));return {canceled:false,filePath};
});
ipcMain.handle("pbd:restore",async()=>{
 const currentUser=networkConfig.mode==="client"?remoteSessionUser:getSession(localSession?.token)?.user;
 if(currentUser?.role!=="admin")throw new Error("Restore hanya dapat dilakukan Kepala Sekolah.");
 const {canceled,filePaths}=await dialog.showOpenDialog({title:"Pulihkan backup",properties:["openFile"],filters:[{name:"Backup JSON",extensions:["json"]}]});
 if(canceled||!filePaths.length)return {canceled:true};
 const parsed=JSON.parse(fs.readFileSync(filePaths[0],"utf8")),state=parsed.state||parsed;
 if(!state?.profile||!Array.isArray(state.indicators))throw new Error("Format backup tidak dikenali.");
 if(networkConfig.mode==="client")await remoteRequest("PUT","/api/state",{state,expectedVersion:null},true);
 else{const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Restore hanya boleh dilakukan Kepala Sekolah.");setLocalState(state,null,s.user,"restore");}
 audit("restore",path.basename(filePaths[0]));return {canceled:false,ok:true};
});
ipcMain.handle("pbd:auto-backup-settings",(_e,settings)=>{
 const s=getSession(localSession?.token);if(s?.user.role!=="admin")throw new Error("Hanya administrator dapat mengatur backup otomatis.");
 const safe={enabled:!!settings.enabled,intervalHours:Math.max(1,Math.min(168,Number(settings.intervalHours)||24))};
 fs.writeFileSync(path.join(dataDir(),"backup-settings.json"),JSON.stringify(safe));
 return safe;
});
let autoBackupTimer;
function scheduleAutoBackup(){
 try{
  const cfg=JSON.parse(fs.readFileSync(path.join(dataDir(),"backup-settings.json"),"utf8"));
  if(!cfg.enabled)return;
  autoBackupTimer=setInterval(()=>{
   try{
    if(networkConfig.mode==="client")return;
    const state=getLocalState().state;if(!state)return;
    const dir=path.join(dataDir(),"automatic-backups");fs.mkdirSync(dir,{recursive:true});
    const file=path.join(dir,`PBD_auto_${new Date().toISOString().replace(/[:.]/g,"-")}.json`);
    fs.writeFileSync(file,JSON.stringify({format:"PBD_SMART_SCHOOL_BACKUP",version:2,createdAt:new Date().toISOString(),state},null,2));
    db.prepare("INSERT INTO backup_history(file_name,created_at,kind) VALUES(?,?,?)").run(path.basename(file),new Date().toISOString(),"automatic");
    const files=fs.readdirSync(dir).filter(f=>f.endsWith(".json")).sort().reverse();
    for(const f of files.slice(30))fs.unlinkSync(path.join(dir,f));
   }catch(e){console.error("Automatic backup failed",e);}
  },Math.max(1,Number(cfg.intervalHours)||24)*60*60*1000);
 }catch{}
}
app.whenReady().then(()=>{loadNetworkConfig();openDatabase();if(networkConfig.mode==="host")startLanServer();scheduleAutoBackup();createWindow();app.on("activate",()=>{if(!BrowserWindow.getAllWindows().length)createWindow();});});
app.on("window-all-closed",()=>{stopLanServer();if(autoBackupTimer)clearInterval(autoBackupTimer);if(process.platform!=="darwin")app.quit();});
app.on("before-quit",()=>{stopLanServer();if(db)db.close();});
