// Isolated Electron window for touring a local development or preview build.
const {app,BrowserWindow}=require('electron')
let window
app.whenReady().then(()=>{
  window=new BrowserWindow({width:1440,height:850,useContentSize:true})
  window.loadURL('about:blank')
})
