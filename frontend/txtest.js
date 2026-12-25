/* TEMPORARY, admin only: checks the repair of the white boxes after the Tx page (index.html, "Coming back from a page opened over the app").
   Tx in Payout proof is opened as usual. What the phone reports is kept in localStorage and shown above the list; the three buttons
   repair the screen by hand, each in another way, for when white boxes are still there. Deleted once the repair is confirmed. */
(()=>{
const tg=window.Telegram&&Telegram.WebApp,KEY='lr_txtest2',$=s=>document.querySelector(s);
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(_){return []}};
let log=[],t0=0;try{localStorage.removeItem('lr_txtest')}catch(_){}
const note=t=>{if(!t0||log.length>40)return;log.push(((performance.now()-t0)/1000).toFixed(1)+' '+t);try{localStorage.setItem(KEY,JSON.stringify(log))}catch(_){}draw()};
const on=(o,e,f)=>o.addEventListener(e,f,true);
on(document,'visibilitychange',()=>note(document.hidden?'hidden':'visible'));
on(document,'contextlost',e=>note('lost '+(e.target.id||e.target.className)));
on(document,'contextrestored',e=>note('restored '+(e.target.id||e.target.className)));
try{tg.onEvent('activated',()=>note('activated'))}catch(_){}
let was='';new MutationObserver(()=>{const v=$('.phone').style.contentVisibility;if(v!==was){was=v;if(v)note('repair')}}).observe($('.phone'),{attributes:true,attributeFilter:['style']});
on(document,'click',e=>{if(e.target.closest('a.pp-tx')){t0=performance.now();log=[];note('Tx')}});
const lotties=()=>document.querySelectorAll('canvas[data-lottie]').forEach(async c=>{try{const p=await c._lottie;if(p)await p.resize()}catch(_){}});
const WAYS={
  /* the whole page is taken out for longer than the repair does */
  A(){const s=$('.phone').style;s.contentVisibility='hidden';setTimeout(()=>{s.contentVisibility=''},500)},
  B:lotties,
  /* no layers of their own for a moment */
  C(){const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;filter:none!important;will-change:auto!important}';document.head.append(s);setTimeout(()=>s.remove(),700)}};
const rows=$('#ppRows'),box=document.createElement('div'),bar=document.createElement('div'),out=document.createElement('p');
box.style.cssText='margin:0 0 10px;color:#aab5c4;font:600 11px/1.45 var(--font)';bar.style.cssText='display:flex;gap:6px;margin-bottom:8px';out.style.cssText='margin:0;overflow-wrap:anywhere';
for(const k in WAYS){const b=document.createElement('button');b.type='button';b.textContent=k;b.style.cssText='flex:1;height:38px;border:0;border-radius:10px;background:#2a3646;color:#fff;font:800 15px var(--font)';b.onclick=()=>{note('button '+k);WAYS[k]()};bar.append(b)}
box.append(bar,out);rows.before(box);
function draw(){out.textContent=(log.length?log:read()).join(' · ')}draw();
})();
