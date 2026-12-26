// render.mjs — BẢN CHUẨN ĐỒNG BỘ GITHUB + LOCAL (chép nguyên file giữa hai nơi)
// Mở scene.html bằng Chrome headless qua máy chủ local, gọi renderFrame(t):
//   node render.mjs test 0.8,12.1   -> chụp ảnh kiểm tra vào checks/
//   node render.mjs                 -> chụp toàn bộ khung 30fps vào frames/
// Tự tìm Chrome ở đường dẫn Windows thông thường hoặc biến CHROME_PATH.
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import http from 'http';
import { fileURLToPath } from 'url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const mode=process.argv[2]||'frames';
const FPS=30,TOTAL=10;
const chromeCandidates=[
 process.env.CHROME_PATH,
 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
 process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'Google\\Chrome\\Application\\chrome.exe'):null,
 '/home/hatch/workspace/video-bach-dang/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
].filter(Boolean);
const executablePath=chromeCandidates.find(p=>fs.existsSync(p));
if(!executablePath)throw new Error('Không tìm thấy Chrome. Hãy đặt biến môi trường CHROME_PATH tới chrome.exe');
const browser=await puppeteer.launch({
 executablePath,
 headless:true,args:['--no-sandbox','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars']});
const page=await browser.newPage();
await page.setViewport({width:720,height:1280,deviceScaleFactor:1});
page.on('console',m=>console.log('[page]',m.text()));
page.on('pageerror',e=>console.log('[pageerror]',e.message));
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript'};
const server=http.createServer((req,res)=>{const p=path.join(dir,decodeURIComponent(req.url.split('?')[0]));
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end();}
 else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
await page.goto(`http://127.0.0.1:${server.address().port}/scene.html`,{waitUntil:'load'});
await page.waitForFunction('window.ready===true',{timeout:30000});
if(mode==='test'){
 const times=process.argv[3]?process.argv[3].split(',').map(Number):[0.8,5.6,8.8,12.1,18.3,21.9,27.5,36.4,42.1,49.5];
 for(const t of times){await page.evaluate(tt=>window.renderFrame(tt),t);
  await page.screenshot({path:path.join(dir,'checks',`t-${t}.png`)});console.log('shot',t);}
}else{
 const outDir=path.join(dir,'frames');fs.mkdirSync(outDir,{recursive:true});
 const n=Math.round(FPS*TOTAL);
 const start=Number(process.argv[3]||0), end=Number(process.argv[4]||n);
 for(let i=start;i<end;i++){const url=await page.evaluate(tt=>window.capture(tt),i/FPS);
  fs.writeFileSync(path.join(outDir,`f${String(i).padStart(5,'0')}.jpg`),Buffer.from(url.split(',')[1],'base64'));
  if(i%150===0)console.log('frame',i,'/',n);}
 console.log('done',n);}
await browser.close();server.close();
