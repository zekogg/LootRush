/* TEMPORARY, admin only: finds out why the app comes back with white boxes after the Tx page. Deleted once that is known.
   White is what the phone's browser shows for a part of the page whose picture it could not get from graphics memory. The first five
   ways (each took away one thing only) and drawing anew after the return did not help, so these four change more at once.
   What the phone reported is kept in localStorage and shown under the buttons the next time Payout proof is opened. */
(()=>{
const tg=window.Telegram&&Telegram.WebApp,KEY='lr_txtest3',$=s=>document.querySelector(s);
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(_){return []}},save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l.slice(-4)))}catch(_){}};
const NAMES=['','Light page','Plain page','Late','New window'];
let run=null;
const note=t=>{if(!run)return;run.log.push(((performance.now()-run.t0)/1000).toFixed(1)+' '+t);if(run.log.length>40)run.log.length=40;const l=read();l[l.length-1]={n:run.n,log:run.log};save(l)};
let show=0;
const late=ms=>{clearTimeout(show);show=setTimeout(()=>{note('shown');$('.phone').style.display=''},ms)};
const back=()=>{if(!run||run.done||performance.now()-run.t0<1500)return;run.done=true;note('touch');if(run.n===3)late(3000)};
const on=(o,e,f)=>o.addEventListener(e,f,true);
on(document,'visibilitychange',()=>note(document.hidden?'hidden':'visible'));
on(window,'resize',()=>note('resize '+innerWidth+'x'+innerHeight));
on(document,'pointerdown',back);
let lost=0,got=0,tell=0;const count=()=>{clearTimeout(tell);tell=setTimeout(()=>{note('lost '+lost+' restored '+got);lost=got=0},900)};
on(document,'contextlost',()=>{lost++;count()});on(document,'contextrestored',()=>{got++;count()});
const calm=()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;filter:none!important;will-change:auto!important;-webkit-mask:none!important;mask:none!important;box-shadow:none!important;text-shadow:none!important;isolation:auto!important}.meteor,#sky{display:none!important}';document.head.append(s)};
const plain=()=>{$('.phone').remove();const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#17202b;color:#fff;font:700 18px/1.5 sans-serif;padding:24px';
  d.innerHTML='<p>Plain page. The boxes change color every second. Tap for a new box.</p><div style="display:flex;flex-wrap:wrap;gap:10px"></div>';const w=d.lastChild;let n=0;
  const add=()=>{const b=document.createElement('i');b.style.cssText='width:80px;height:60px;border-radius:14px;display:grid;place-items:center;font-style:normal';w.append(b)};for(let i=0;i<6;i++)add();
  const paint=()=>{n++;[...w.children].forEach((b,i)=>{b.style.background=`hsl(${(n*47+i*60)%360} 70% 40%)`;b.textContent=n+i})};paint();setInterval(paint,1000);d.onclick=add;document.body.append(d)};
const start=(n,url)=>{const l=read();l.push({n,log:[]});save(l);run={n,t0:performance.now(),log:[],done:false};
  if(n===1){document.querySelectorAll('canvas').forEach(c=>c.remove());calm()}
  if(n===2)plain();
  if(n===3)$('.phone').style.display='none';
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{note('open');try{n===4?window.open(url,'_blank'):tg.openLink(url)}catch(e){note('error '+e.message)}},300)))};
const rows=$('#ppRows'),box=document.createElement('div');box.style.cssText='margin:0 0 10px;color:#fff;font:600 11px/1.45 var(--font)';
const draw=()=>{box.textContent='';const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;margin-bottom:8px';
  for(let n=1;n<5;n++){const b=document.createElement('button');b.type='button';b.textContent=n;b.style.cssText='flex:1;height:38px;border:0;border-radius:10px;background:#7b3fe4;color:#fff;font:800 15px var(--font)';
    b.onclick=()=>{const a=rows.querySelector('a.pp-tx');if(a&&!run)start(n,a.href)};bar.append(b)}
  box.append(bar);const say=t=>{const p=document.createElement('p');p.style.cssText='margin:0 0 6px;overflow-wrap:anywhere;color:#aab5c4';p.textContent=t;box.append(p)};
  for(const r of read())say(r.n+' '+NAMES[r.n]+': '+r.log.join(' · '));
  let old=[];try{old=JSON.parse(localStorage.getItem('lr_txtest2'))||[]}catch(_){}if(old.length)say('Tx: '+old.join(' · '))};
rows.before(box);draw();new MutationObserver(draw).observe(rows,{childList:true});
})();
