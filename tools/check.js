// Checks the site in Chromium. Needs Playwright. Optional argument: the address to test.
const {chromium}=require('playwright');const path=require('path');const U=process.argv[2]||require('url').pathToFileURL(path.join(__dirname,'../index.html')).href;
let bad=0;const A=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
const open=async o=>{const p=await(await b.newContext(o)).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('requestfailed',r=>p.errs.push(r.url()));p.on('response',r=>r.status()>399&&p.errs.push(r.url()));await p.goto(U);await p.waitForTimeout(2600);return p};
const st=p=>p.evaluate(()=>{const s=Room.state();return document.body.classList.contains('is-case')?s.view+(['menu','page'].includes(s.view)?':'+s.section:':'+s.project):'hero'});
const is=async(p,want,m)=>{let s=await st(p);for(let i=0;s!==want&&i<30;i++){await p.waitForTimeout(100);s=await st(p)}A(s===want,m+(s===want?'':` (got ${s})`))};
const inside=(p,sel,box)=>p.evaluate(([s,b])=>{const o=document.querySelector(b).getBoundingClientRect(),r=document.querySelector(s).getBoundingClientRect();return r.left>=o.left-1&&r.right<=o.right+1&&r.top>=o.top-1&&r.bottom<=o.bottom+1},[sel,box]);
const lane=[Promise.resolve(),Promise.resolve()];   // phones run two at a time
await Promise.all([
(async()=>{const p=await open({viewport:{width:1440,height:900}}),w=t=>p.waitForTimeout(t),wh=async d=>{await p.mouse.wheel(0,d);await w(1300)};
 await p.mouse.move(720,480);await p.mouse.wheel(0,120);await w(2600);await is(p,'menu:projects','scroll dives into the laptop');
 await wh(120);await is(p,'menu:about','one scroll turns the ring once');await p.mouse.click(720,520);await w(1500);await is(p,'page:about','click opens a page');
 await wh(120);await is(p,'page:experience','scroll moves to the next page');A(await p.evaluate(()=>{const r=document.getElementById('room').getBoundingClientRect();return Math.abs(r.width-innerWidth)<2&&Math.abs(r.height-innerHeight)<2}),'the world fills the window');A(await inside(p,'.pagebox .thumbs','.room')&&await inside(p,'.pagetext h2','.room'),'the longest page fits the screen');
 await p.keyboard.press('Escape');await w(700);await is(p,'menu:experience','Escape goes up one level');
 await wh(-120);await wh(-120);await is(p,'menu:projects','scroll back');await p.keyboard.press('Enter');await w(1800);await is(p,'shelf:stadiumpulse','Projects opens the shelf');
 await wh(120);await is(p,'shelf:brics','scroll moves along the shelf');await p.mouse.click(720,420);await w(1500);await is(p,'detail:brics','click opens a project');
 for(let i=0;i<7;i++){A(await inside(p,'.dt','.detail')&&await p.$eval('.dt h2',e=>e.scrollWidth<=e.clientWidth),'project details fit '+await st(p));await p.keyboard.press('ArrowRight');await w(1100)}
 A(!p.errs.length,'no errors '+p.errs)})(),
(async()=>{const p=await open({viewport:{width:1280,height:720}}),w=t=>p.waitForTimeout(t);
 await p.click('#navContacts');await w(2700);await is(p,'page:contact','contacts goes straight to contact');await w(1600);
 const L=await p.$$eval('.pagetext a',e=>e.map(a=>a.href));A(/mailto:jay/.test(L)&&/linkedin/.test(L)&&/Jay2707/.test(L),'email, LinkedIn and GitHub links');
 A(await p.evaluate(()=>[...document.querySelectorAll('.pagetext a')].every(a=>{const r=a.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===a})),'contact links can be clicked');
 await p.click('.menubar .back');await w(500);await p.click('.mode');A(await p.evaluate(()=>!document.getElementById('room').classList.contains('dark')),'light mode');await p.click('.viewb');await w(700);
 await p.click('.thumbs button',{timeout:1}).catch(()=>{});await p.keyboard.press('ArrowRight');await w(1300);await p.mouse.click(640,360);await w(1900);await p.click('.burger');await w(700);await is(p,'index:stadiumpulse','project list');A(await inside(p,'.index ol','.room'),'the list fits');
 await p.click('.index li:nth-child(7) button');await w(1900);await is(p,'detail:jarvis','list opens the right project');
 await p.click('.archbar .back');await w(700);await p.click('.nx');await w(1200);await is(p,'shelf:stadiumpulse','the shelf loops round');
 const r=await p.evaluate(()=>{const b=document.getElementById('room').getBoundingClientRect();return[b.left,b.top,b.width,b.height]});
 await p.mouse.move(r[0]+r[2]*.7,r[1]+r[3]*.45);await p.mouse.down();await p.mouse.move(r[0]+r[2]*.5,r[1]+r[3]*.45,{steps:6});await p.mouse.up();await w(1300);await is(p,'shelf:brics','drag moves the shelf');
 for(let i=0;i<2;i++){await p.keyboard.press('Escape');await w(i?2300:900)}await is(p,'hero','Escape twice returns to the desk');
 await p.click('#lap');await w(2800);await is(p,'menu:projects','clicking the laptop dives in');await p.mouse.move(640,400);await p.mouse.wheel(0,-120);await w(2300);await is(p,'hero','scrolling up leaves');
 A(!p.errs.length,'no errors '+p.errs)})(),
(async()=>{const p=await open({viewport:{width:1536,height:730}});
 const L=await p.$$eval('nav a',e=>e.map(a=>a.href));A(L.some(u=>/github.com\/Jay2707/.test(u))&&L.some(u=>/linkedin.com\/in/.test(u)),'GitHub and LinkedIn tabs');await p.waitForTimeout(2500);
 for(const [w,h] of [[1536,730],[1440,900],[1024,768],[2560,1080]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);
  A(await p.evaluate(()=>{const c=document.querySelector('#badge .card').getBoundingClientRect(),t=document.getElementById('hint').getBoundingClientRect(),j=document.getElementById('jay').getBoundingClientRect();return c.right<=innerWidth&&c.bottom<t.top&&t.bottom<=innerHeight&&t.right<=innerWidth&&j.right<c.left+20&&j.bottom>=innerHeight}),`first screen fits ${w}x${h}`)}})(),
(async()=>{const p=await open({viewport:{width:1280,height:720}});await p.mouse.move(600,300);for(let i=0;i<45;i++){await p.mouse.wheel(0,i<30?40:8);await p.waitForTimeout(16)}await p.waitForTimeout(2500);await is(p,'menu:projects','a long trackpad swipe only dives in')})(),
(async()=>{const p=await open({viewport:{width:1280,height:720},reducedMotion:'reduce'});await p.keyboard.press('ArrowDown');await p.waitForTimeout(300);await is(p,'menu:projects','reduced motion: instant');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(200);await is(p,'page:about','reduced motion: page');A(!p.errs.length,'no errors '+p.errs)})(),
...[[360,640],[390,844],[390,664],[375,553]].map(([W,H],i)=>lane[i%2]=lane[i%2].then(async()=>{const p=await open({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),w=t=>p.waitForTimeout(t);const c=await p.context().newCDPSession(p);
 const swipe=async(x0,y0,x1,y1)=>{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});for(let i=1;i<6;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/5,y:y0+(y1-y0)*i/5}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const n=W+'x'+H+': ';await swipe(W/2,H*.7,W/2,H*.4);await w(2700);await is(p,'menu:projects',n+'swipe up dives in');await swipe(W*.7,H*.5,W*.35,H*.5);await w(1400);await is(p,'menu:about',n+'swipe turns the ring');
 await p.touchscreen.tap(W/2,H*.52);await w(1300);await is(p,'page:about',n+'tap opens');await p.waitForFunction(()=>Math.abs(Room.V.page.p-1)<.001&&Math.abs(Room.V.page.v)<.01,null,{timeout:9000});A(await p.evaluate(()=>{const r=[...document.querySelectorAll('.card3')[1].querySelectorAll('.strip')].map(e=>e.getBoundingClientRect()),h=document.querySelector('.pagetext h2').getBoundingClientRect().top,b=document.querySelector('.menubar .back').getBoundingClientRect().bottom;return Math.min(...r.map(x=>x.top))>=b&&Math.max(...r.map(x=>x.bottom))<=h}),n+'poster fits between the header and the text');A(await p.evaluate(()=>{const e=document.querySelector('.pagebox');e.scrollTop=9999;const a=document.querySelector('.thumbs').getBoundingClientRect();return a.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth}),n+'page scrolls to its end');
 await p.tap('.thumbs button');await w(1900);await is(p,'shelf:stadiumpulse',n+'thumbnail opens the shelf');await p.touchscreen.tap(W/2,H*.4);await w(1500);await is(p,'detail:stadiumpulse',n+'tap opens a project');
 A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+'no sideways overflow');await p.tap('.archbar .back');await w(500);await p.tap('.archbar .back');await w(500);await p.tap('.menubar .back');await w(2300);await is(p,'hero',n+'back to the desk');A(!p.errs.length,n+'no errors '+p.errs)}))
]);await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})()
