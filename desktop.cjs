const {app,BrowserWindow,ipcMain,screen,nativeTheme,shell,dialog}=require('electron');
const path=require('node:path');
// Windows uses the .ico set; macOS and Linux use the PNG (macOS takes the Dock icon from the app bundle).
const APP_ICON=path.join(__dirname,process.platform==='win32'?'icon.ico':'icon.png');
const windowLifecycle=require('./desktop-window.cjs');
if(process.platform==='win32')app.setAppUserModelId('local.meshline.desktop');
const nightlinkUpdates=require('./updates.cjs');
const fsBackup=require('node:fs/promises'),cryptoBackup=require('node:crypto');
app.setPath('userData',path.join(app.getPath('appData'),'Meshline'));
// Offline map library tiles (map-library.cjs) are served on nltiles: and loaded as images only.
require('electron').protocol.registerSchemesAsPrivileged([{scheme:'nltiles',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(async()=>{
 nativeTheme.themeSource='dark';
 const win=new BrowserWindow({show:!app.commandLine.hasSwitch('meshline-test'),icon:APP_ICON,width:1320,height:900,minWidth:760,minHeight:560,backgroundMaterial:'acrylic',backgroundColor:'#080b11',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),backgroundThrottling:false,contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.maximize();
 require('./corescope-chat-desktop.cjs').install(win);
 const security=await require('./security-desktop.cjs').install({app,win,ipcMain,safeStorage:require('electron').safeStorage});
 require('./corescope-health.cjs').install({win,ipcMain,net:require('electron').net});
 const startup=require('./startup-desktop.cjs').install({app,win,ipcMain});
 require('./serial-desktop.cjs').installSerial(win,ipcMain,startup);
 let select=null,pair=null,devices=new Set(),deviceDetails=new Map(),scanTimer,pairTimer;
 const trusted=e=>windowLifecycle.available(win)&&security.unlocked&&e.sender===win.webContents&&e.senderFrame===win.webContents.mainFrame;
 require('./codex-bridge-desktop.cjs').install({app,ipcMain,trusted});

 require('./internet-status.cjs').install({ipcMain,net:require('electron').net,trusted});
 require('./pc-location.cjs').install({ipcMain,trusted});
 ipcMain.handle('meshmapper:open',async(e,region='CVG')=>{if(!trusted(e))return false;try{const url=require('./meshmapper-region.js').base(region);await shell.openExternal(url);return true;}catch{return false;}});
 require('./voice-desktop.cjs').install({app,win,ipcMain,dialog,trusted});
 require('./offline-maps-desktop.cjs').install({win,ipcMain,dialog,trusted});
 const mapLibrary=require('./map-library.cjs').install({app,win,ipcMain,dialog,shell,protocol:require('electron').protocol,trusted});
 require('./map-download.cjs').install({app,win,ipcMain,trusted,library:mapLibrary,fetch:require('electron').net.fetch});
 let updateResult=null,updateCheck=null,updateCheckedAt=0;
 const updateMode=process.platform==='darwin'?'mac':process.env.PORTABLE_EXECUTABLE_DIR?'portable':'installer';
 ipcMain.handle('updates:info',e=>{if(!trusted(e))return null;return{version:app.getVersion(),mode:updateMode,releases:nightlinkUpdates.RELEASES};});
 ipcMain.handle('updates:check',async e=>{
  if(!trusted(e))return null;if(updateCheck)return updateCheck;
  if(updateResult&&Date.now()-updateCheckedAt<60000)return{...updateResult,checkedAt:updateCheckedAt,cached:true};
  updateCheck=nightlinkUpdates.check(app.getVersion(),updateMode).then(result=>{updateResult=result;updateCheckedAt=Date.now();return{...result,checkedAt:updateCheckedAt};}).finally(()=>updateCheck=null);return updateCheck;
 });
 ipcMain.handle('updates:open',async(e,download)=>{
  if(!trusted(e))return false;
  const url=download===true&&updateResult?.status==='available'?(updateResult.verification!=='mismatch'&&updateResult.download||updateResult.url):nightlinkUpdates.RELEASES;
  await shell.openExternal(url);return true;
 });
 ipcMain.on('layout:focus',e=>{if(!trusted(e))return;if(win.isMinimized())win.restore();win.show();win.focus();});
 ipcMain.on('backup:reload',e=>{if(trusted(e))win.webContents.reload();});
 ipcMain.handle('backup:save',async(e,text)=>{
  if(!trusted(e)||typeof text!=='string'||Buffer.byteLength(text,'utf8')>50*1024*1024)throw new Error('Invalid backup data.');
  const parsed=JSON.parse(text);if(parsed.format!=='nightlink-backup'||parsed.version!==1)throw new Error('Unsupported backup format.');
  const choice=await dialog.showSaveDialog(win,{title:'Save Nightlink backup',defaultPath:path.join(app.getPath('documents'),'nightlink-backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'),filters:[{name:'Nightlink backup',extensions:['json']}]});
  if(choice.canceled||!choice.filePath)return{saved:false,cancelled:true};
  const temporary=choice.filePath+'.'+cryptoBackup.randomUUID()+'.tmp';
  try{await fsBackup.writeFile(temporary,text,{encoding:'utf8',flag:'wx'});await fsBackup.rename(temporary,choice.filePath);return{saved:true};}catch(error){await fsBackup.unlink(temporary).catch(()=>{});throw new Error('Could not save backup: '+error.message);}
 });
 ipcMain.on('maps:attribution',e=>{if(trusted(e))shell.openExternal('https://www.openstreetmap.org/copyright');});
 let normalBounds=null,wasMaximized=false,compactWindow=false;
 ipcMain.on('layout:compact',(e,compact)=>{if(!trusted(e)||typeof compact!=='boolean'||compact===compactWindow)return;compactWindow=compact;if(compact){wasMaximized=win.isMaximized();normalBounds=win.getNormalBounds();if(wasMaximized)win.unmaximize();const area=screen.getDisplayMatching(win.getBounds()).workArea;const width=Math.min(920,area.width),height=Math.min(740,area.height);win.setBounds({width,height,x:Math.max(area.x,Math.min(normalBounds.x,area.x+area.width-width)),y:Math.max(area.y,Math.min(normalBounds.y,area.y+area.height-height))});}else if(normalBounds){win.setBounds(normalBounds);if(wasMaximized)win.maximize();normalBounds=null;}});
 const dmWindows=new Map();
 let ownerDialogOpen=false;
 ipcMain.on('dm:owner-dialog',(e,open)=>{
  if(!trusted(e)||typeof open!=='boolean'||open===ownerDialogOpen)return;
  ownerDialogOpen=open;
  // Windows keeps owned windows above their owner; release that relationship
  // while a workspace dialog is open, then restore normal DM ownership.
  for(const record of dmWindows.values())if(!record.window.isDestroyed())record.window.setParentWindow(open||win.isMinimized()||!win.isVisible()?null:win);
  if(open){if(win.isMinimized())win.restore();if(!app.commandLine.hasSwitch('meshline-test')){win.show();win.focus();}}
 });
 function presentDM(record){
  if(!record.showReady||!record.openRequested||app.commandLine.hasSwitch('meshline-test'))return;
  const popup=record.window;if(!windowLifecycle.available(popup)||!windowLifecycle.available(win))return;
  if(win.isMinimized()||!win.isVisible())popup.setParentWindow(null);
  else popup.setParentWindow(ownerDialogOpen?null:win);
  if(popup.isMinimized())popup.restore();
  if(record.focusRequested){popup.show();popup.focus();}else popup.showInactive();
  record.openRequested=false;record.focusRequested=false;
 }
 function clearDMs(){for(const record of dmWindows.values())if(!record.window.isDestroyed())record.window.close();dmWindows.clear();}
 ipcMain.on('dm:publish',(e,{data,open}={})=>{
  if(!trusted(e)||!data||!(/^[a-f0-9]{64}$/).test(data.radio)||!(/^[a-f0-9]{12,64}$/).test(data.key)||!Array.isArray(data.messages))return;
  const id=data.radio+'/'+data.key;let record=dmWindows.get(id);
  if(!record&&open){if(dmWindows.size>=8)dmWindows.values().next().value.window.close();const popup=new BrowserWindow({show:false,width:440,height:620,minWidth:340,minHeight:400,parent:ownerDialogOpen?undefined:win,backgroundMaterial:'acrylic',backgroundColor:'#080b11',autoHideMenuBar:true,title:String(data.name).slice(0,100)+' · Nightlink',icon:APP_ICON,webPreferences:{preload:path.join(__dirname,'dm-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,autoplayPolicy:'no-user-gesture-required'}});record={window:popup,data,ready:false,showReady:false,openRequested:!!open,focusRequested:!!data.focus};dmWindows.set(id,record);popup.webContents.setWindowOpenHandler(()=>({action:'deny'}));popup.webContents.on('will-navigate',event=>event.preventDefault());popup.on('focus',()=>windowLifecycle.send(popup,'dm:focus'));popup.on('closed',()=>{dmWindows.delete(id);if(!win.isDestroyed())windowLifecycle.send(win,'dm:closed',data.key);});popup.loadFile('dm.html');popup.once('ready-to-show',()=>{record.showReady=true;presentDM(record);});}
  if(record){record.data={...data,sound:data.sound||(!record.ready&&record.data.sound)};if(record.ready){windowLifecycle.send(record.window,'dm:update',record.data);record.data.sound=false;}if(open){record.openRequested=true;record.focusRequested||=!!data.focus;presentDM(record);}}
 });
 const childRecord=e=>[...dmWindows.values()].find(r=>windowLifecycle.available(win)&&windowLifecycle.available(r.window)&&r.window.webContents===e.sender&&e.senderFrame===r.window.webContents.mainFrame);
 require('./link-preview.cjs').install({ipcMain,shell,trusted:e=>security.unlocked&&(trusted(e)||!!childRecord(e))});
 ipcMain.on('dm:ready',e=>{const record=childRecord(e);if(record){record.ready=true;windowLifecycle.send(record.window,'dm:update',record.data);record.data.sound=false;}});
 ipcMain.on('dm:action',(e,data)=>{const record=childRecord(e);if(!record||!data||!['cancel','details','sound','retry','path'].includes(data.action)||(data.action!=='sound'&&!record.data.messages.some(m=>m.id===data.id&&(data.action==='path'||m.own))))return;if(data.action==='details'||data.action==='retry'||data.action==='path'){if(win.isMinimized())win.restore();if(!app.commandLine.hasSwitch('meshline-test'))win.show();}windowLifecycle.send(win,'dm:owner-action',{radio:record.data.radio,key:record.data.key,...data});});
 ipcMain.on('dm:read',(e,data)=>{const record=childRecord(e);if(!record||!record.window.isFocused()||typeof data?.through!=='string'||!record.data.messages.some(m=>m.id===data.through))return;const p=data.position;const position=p&&typeof p.anchor==='string'&&Number.isFinite(p.offset)?{anchor:p.anchor,offset:Math.max(-10000,Math.min(10000,p.offset)),bottom:p.bottom===true,manual:p.manual===true}:null;windowLifecycle.send(win,'dm:owner-read',{radio:record.data.radio,key:record.data.key,through:data.through,position});});
 ipcMain.on('dm:draft',(e,text)=>{const record=childRecord(e);if(record&&typeof text==='string'&&text.length<=4096)windowLifecycle.send(win,'dm:owner-draft',{radio:record.data.radio,key:record.data.key,text});});
 ipcMain.on('dm:reply',(e,text)=>{const record=childRecord(e);if(record&&typeof text==='string'&&text.length<=1024)windowLifecycle.send(win,'dm:owner-reply',{radio:record.data.radio,key:record.data.key,text});});
 ipcMain.on('dm:contact',e=>{const record=childRecord(e);if(record){if(win.isMinimized())win.restore();if(!app.commandLine.hasSwitch('meshline-test'))win.show();windowLifecycle.send(win,'dm:owner-contact',{radio:record.data.radio,key:record.data.key});}});
 ipcMain.on('dm:clear',e=>{if(trusted(e))clearDMs();});
 win.on('closed',clearDMs);
 if(process.platform==='darwin')require('./desktop-mac.cjs').install({app,win,Menu:require('electron').Menu,shell});
 require('./desktop-shell.cjs').install({app,win,ipcMain,...require('electron'),icon:process.platform==='darwin'?require('electron').nativeImage.createFromPath(path.join(__dirname,'trayTemplate.png')):path.join(__dirname,'icon.ico'),hideChildren:()=>{for(const record of dmWindows.values())record.window.hide();}});
 function cancelScan(){clearTimeout(scanTimer);scanTimer=null;const cb=select;select=null;devices.clear();if(cb)cb('');}
 function cancelPair(){clearTimeout(pairTimer);const cb=pair;pair=null;if(cb)cb({confirmed:false});}
 win.webContents.on('select-bluetooth-device',(event,list,callback)=>{event.preventDefault();select=callback;devices=new Set(list.map(d=>d.deviceId));deviceDetails=new Map(list.map(d=>[d.deviceId,d]));if(startup.select('bluetooth',list,id=>{clearTimeout(scanTimer);scanTimer=null;select=null;devices.clear();callback(id);})){if(select&&!scanTimer)scanTimer=setTimeout(cancelScan,12000);return;}if(!scanTimer)scanTimer=setTimeout(()=>{cancelScan();if(!win.isDestroyed())windowLifecycle.send(win,'ble:scan-ended');},60000);windowLifecycle.send(win,'ble:devices',list.map(({deviceId,deviceName})=>({deviceId,deviceName})));});
 ipcMain.on('ble:select',(e,id)=>{if(!trusted(e)||!select)return;if(id!==''&&!devices.has(id))return;clearTimeout(scanTimer);scanTimer=null;const cb=select;select=null;startup.selected('bluetooth',deviceDetails.get(id));devices.clear();cb(id);});
 win.webContents.session.setBluetoothPairingHandler((details,callback)=>{cancelPair();pair=callback;pairTimer=setTimeout(cancelPair,60000);windowLifecycle.send(win,'ble:pairing',details);});
 ipcMain.on('ble:pairing-response',(e,response)=>{if(!trusted(e)||!pair)return;const cb=pair;pair=null;clearTimeout(pairTimer);cb({confirmed:response?.confirmed===true,pin:typeof response?.pin==='string'?response.pin.slice(0,16):undefined});});
 win.webContents.on('will-navigate',e=>e.preventDefault());
 win.on('closed',()=>{cancelScan();cancelPair();ipcMain.removeAllListeners('ble:select');ipcMain.removeAllListeners('ble:pairing-response');});
 win.loadFile(security.unlocked?'index.html':'security-lock.html');win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
});
app.on('window-all-closed',()=>app.quit());
