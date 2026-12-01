'use strict';
/* macOS integration (Mac version, 0.8.33): the standard application menu, which macOS needs for Copy, Paste,
   Undo and Select All shortcuts in text fields; reopening the window from the Dock; and the Dock badge for unread
   messages (set by desktop-shell.cjs). Windows behaviour is unchanged. */
function template({app,shell}){return [
 {role:'appMenu'},
 {role:'editMenu'},
 {label:'View',submenu:[{role:'reload'},{role:'forceReload'},{type:'separator'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{type:'separator'},{role:'togglefullscreen'}]},
 {role:'windowMenu'},
 {role:'help',submenu:[{label:'Nightlink on GitHub',click:()=>shell.openExternal('https://github.com/njsnowman/nightlink')},{label:'Releases',click:()=>shell.openExternal('https://github.com/njsnowman/nightlink/releases')}]}];}
function install({app,win,Menu,shell}){Menu.setApplicationMenu(Menu.buildFromTemplate(template({app,shell})));
 app.on('activate',()=>{if(win.isDestroyed())return;if(win.isMinimized())win.restore();win.show();win.focus();});}
module.exports={install,template};
