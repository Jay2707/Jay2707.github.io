const {chromium}=require('playwright');const {pathToFileURL}=require('url');const A=(c,m)=>console.log(c?'ok  ':'FAIL',m);
const U=process.argv[2]||pathToFileURL(require('path').join(__dirname,'../index.html')).href;
(async()=>{const b=await chromium.launch();
const open=async(n,o)=>{const p=await(await b.newContext(o)).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('requestfailed',r=>p.errs.push(r.url()));p.on('response',r=>r.status()>399&&p.errs.push(r.url()));await p.goto(U);await p.waitForTimeout(2600);return p};
const T=p=>p.evaluate(()=>document.body.classList.contains('is-case')?document.getElementById('tTitle').textContent:'HERO');
await Promise.all([
(async()=>{const p=await open('desk',{viewport:{width:1440,height:900}}),w=t=>p.waitForTimeout(t);
 await p.mouse.move(700,500);await p.mouse.wheel(0,200);await w(2700);A(await T(p)=='STADIUMPULSE','wheel dives in');
 await p.mouse.wheel(0,200);await w(1300);A(await T(p)=='BRICS CLIMATE','wheel next');await p.mouse.wheel(0,-200);await w(1300);await p.mouse.wheel(0,-200);await w(2300);A(await T(p)=='HERO','wheel back out');
 await p.click('#navContacts');await w(2700);A(await T(p)=='CONTACT','contacts from hero');
 A((await p.$$eval('.slide.on a',e=>e.map(x=>x.href))).join().match(/mailto:jay.*linkedin.*Jay2707/),'contact links');
 A(await p.evaluate(()=>{const a=document.querySelector('.slide.on a').getBoundingClientRect();return document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.closest('a')!=null}),'email link is reachable by click');
 await p.setViewportSize({width:1100,height:700});await w(400);const r=await p.evaluate(()=>{const a=document.getElementById('lap').getBoundingClientRect();return[a.left,a.right,a.top,a.bottom]});A(r[0]>=0&&r[1]<=1100&&r[2]>40&&r[3]<=700,'laptop fits after resize '+r.map(Math.round));
 await p.keyboard.press('Escape');await w(2300);A(await T(p)=='HERO','Escape');await p.click('#lap');await w(2700);A(await T(p)=='STADIUMPULSE','click laptop');
 await p.click('#next');await w(1200);await p.click('#next');await w(1200);await p.click('#next');await w(1200);await p.click('#next');await w(1200);A(await T(p)=='STADIUMPULSE','loops');await p.focus('#navStudio');await p.keyboard.press(' ');await w(2300);A(await T(p)=='HERO','space on a focused button');
 A(!p.errs.length,'no errors '+p.errs)})(),
(async()=>{const p=await open('rm',{viewport:{width:1280,height:720},reducedMotion:'reduce'});await p.keyboard.press('ArrowDown');await p.waitForTimeout(300);A(await T(p)=='STADIUMPULSE','reduced motion is instant');await p.keyboard.press('ArrowUp');await p.waitForTimeout(300);A(await T(p)=='HERO','reduced motion back');A(await p.evaluate(()=>+getComputedStyle(document.getElementById('badge')).opacity===1),'badge back');A(!p.errs.length,'no errors '+p.errs)})(),
(async()=>{const p=await open('ph',{viewport:{width:360,height:640},hasTouch:true,isMobile:true});const sw=(x0,y0,x1,y1)=>p.evaluate(([a,b,c,d])=>{const t=(x,y)=>new Touch({identifier:1,target:document.body,clientX:x,clientY:y});document.body.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[t(a,b)],changedTouches:[t(a,b)]}));document.body.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[t(c,d)]}))},[x0,y0,x1,y1]);
 await sw(180,500,180,300);await p.waitForTimeout(2700);A(await T(p)=='STADIUMPULSE','swipe up dives');await sw(300,400,100,400);await p.waitForTimeout(1300);A(await T(p)=='BRICS CLIMATE','swipe left next');
 A(await p.evaluate(()=>{const d=document.getElementById('desc').getBoundingClientRect(),l=document.getElementById('lap').getBoundingClientRect(),n=document.getElementById('next').getBoundingClientRect();return d.bottom<=l.top+6&&l.bottom<=n.top+8}),'text, laptop and arrows do not overlap');A(!p.errs.length,'no errors '+p.errs)})(),
...[[1920,1080,'w'],[1024,768,'t'],[844,390,'l'],[2560,1080,'u']].map(async([w,h,n])=>{const p=await open(n,{viewport:{width:w,height:h}});await p.keyboard.press('ArrowDown');await p.waitForTimeout(5200);A(!p.errs.length,n+' no errors '+p.errs)})
]);await b.close()})()
