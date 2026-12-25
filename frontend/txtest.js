/* TEMPORARY, admin only: finds out why the app comes back with white boxes after the Tx page. Deleted once that is known.
   Buttons 1–5 above the list in Payout proof open the last Tx, each in another way; what the phone reported is kept
   in localStorage and shown under the buttons the next time Payout proof is opened. */
(()=>{
const tg=window.Telegram&&Telegram.WebApp,KEY='lr_txtest',$=s=>document.querySelector(s);
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(_){return []}},save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l.slice(-5)))}catch(_){}};
const NAMES=['','Empty page','Reload','No canvas','No effects','Browser'];
let run=null;
const note=t=>{if(!run)return;run.log.push(((performance.now()-run.t0)/1000).toFixed(1)+' '+t);if(run.log.length>40)run.log.length=40;const l=read();l[l.length-1]={n:run.n,log:run.log};save(l)};
/* the user is back: any of these, once the page has been left */
const back=why=>{if(!run||run.done||performance.now()-run.t0<1200)return;run.done=true;note('BACK '+why);
  if(run.n===1)requestAnimationFrame(()=>{$('.phone').style.display=''});
  if(run.n===2)location.reload()};
const on=(o,e,f)=>o.addEventListener(e,f,true);
on(document,'visibilitychange',()=>{note(document.hidden?'hidden':'visible');if(!document.hidden)back('visible')});
on(window,'blur',e=>{if(e.target===window)note('blur')});
on(window,'focus',e=>{if(e.target===window){note('focus');back('focus')}});
on(window,'resize',()=>note('resize '+innerWidth+'x'+innerHeight));
on(window,'pagehide',()=>note('pagehide'));
on(document,'pointerdown',()=>{if(run&&!run.done)back('touch')});
on(document,'contextlost',e=>note('lost '+(e.target.id||e.target.className)));
on(document,'contextrestored',e=>note('restored '+(e.target.id||e.target.className)));
for(const e of ['activated','deactivated'])try{tg.onEvent(e,()=>{note(e);if(e==='activated')back(e)})}catch(_){}
/* no frames drawn for a while means that the page was covered */
let last=0;const beat=t=>{if(run){const gap=t-last;if(last&&gap>700){note('no frames '+(gap/1000).toFixed(1)+'s');back('frames')}last=t;requestAnimationFrame(beat)}};
const start=(n,url)=>{const l=read();l.push({n,log:[]});save(l);run={n,t0:performance.now(),log:[],done:false};last=0;requestAnimationFrame(beat);
  note((navigator.userAgent.match(/Android [\d.]+/)||[''])[0]+' '+(navigator.userAgent.match(/Chrome\/[\d.]+/)||[''])[0]+' '+(navigator.userAgent.match(/Telegram-Android\/[\d.]+/)||['TG '+(tg&&tg.version)])[0]+' x'+devicePixelRatio);
  if(n===1)$('.phone').style.display='none';
  if(n===3)document.querySelectorAll('canvas').forEach(c=>c.remove());
  if(n===4){const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;filter:none!important;will-change:auto!important}';document.head.append(s)}
  /* two frames, so the phone has taken the change over before the page is covered */
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{note('open');try{n===5?tg.openLink(url,{try_browser:'chrome'}):tg.openLink(url)}catch(e){note('error '+e.message)}},60)))};
const rows=$('#ppRows'),box=document.createElement('div');box.style.cssText='margin:0 0 10px;color:#fff;font:600 11px/1.45 var(--font)';
const draw=()=>{box.textContent='';const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;margin-bottom:8px';
  for(let n=1;n<6;n++){const b=document.createElement('button');b.type='button';b.textContent=n;b.style.cssText='flex:1;height:38px;border:0;border-radius:10px;background:#2a3646;color:#fff;font:800 15px var(--font)';
    b.onclick=()=>{const a=rows.querySelector('a.pp-tx');if(a&&!run)start(n,a.href)};bar.append(b)}
  box.append(bar);for(const r of read()){const p=document.createElement('p');p.style.cssText='margin:0 0 6px;overflow-wrap:anywhere;color:#aab5c4';p.textContent=r.n+' '+NAMES[r.n]+': '+r.log.join(' · ');box.append(p)}};
rows.before(box);draw();new MutationObserver(draw).observe(rows,{childList:true});
})();
