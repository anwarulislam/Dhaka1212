const {app,BrowserWindow,Menu,protocol,net}=require('electron')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
protocol.registerSchemesAsPrivileged([{scheme:'dhaka',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}])
const root=path.join(__dirname,'dist')
app.whenReady().then(()=>{
  protocol.handle('dhaka',req=>{
    const url=new URL(req.url)
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname))
    if(url.host!=='city'||!file.startsWith(root+path.sep))return new Response(null,{status:404})
    return net.fetch(pathToFileURL(file).href)
  })
  const win=new BrowserWindow({
    title:'DHAKA 1212',width:1440,height:850,useContentSize:true,minWidth:900,minHeight:570,
    backgroundColor:'#07181a',show:false,webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false}
  })
  Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},{label:'View',submenu:[{role:'togglefullscreen'}]},{role:'windowMenu'}]))
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.once('ready-to-show',()=>win.show())
  win.loadURL('dhaka://city/')
})
app.on('window-all-closed',()=>app.quit())
