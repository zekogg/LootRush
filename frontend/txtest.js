/* TEMPORARY, admin only: finds out which part of the page brings the white boxes after the Tx page. Deleted once that is known.
   Known so far: without drawings and effects together the app comes back clean; without only one of the two it does not.
   Start (Payout proof) makes the page light and opens the last Tx. After the return a bar at the top shows Earn with one part put
   back at a time; the user answers OK or White, and the bar goes on by itself. The answers are kept in localStorage */
(()=>{
const tg=window.Telegram&&Telegram.WebApp,KEY='lr_txtest4',$=s=>document.querySelector(s),root=document.documentElement;
/* a: animations, f: blur and drop shadows, m: masks and shadows, c: our own drawings, l: animated icons */
const ALL='afmcl',STEPS=[['Light',''],['Animations','a'],['Blur','f'],['Shadows','m'],['Drawings','c'],['Icons','l'],['Effects','afm'],['Drawings + icons','cl'],['No blur','amcl'],['All',ALL]];
const css=document.createElement('style');css.textContent=`.t-a *,.t-a *::before,.t-a *::after{animation:none!important;transition:none!important;will-change:auto!important}.t-a .meteor{display:none!important}
.t-f *,.t-f *::before,.t-f *::after{filter:none!important}.t-m *,.t-m *::before,.t-m *::after{-webkit-mask:none!important;mask:none!important;box-shadow:none!important;text-shadow:none!important}
.t-c canvas:not([data-lottie]),.t-l canvas[data-lottie]{display:none!important}`;
const parts=on=>{for(const k of ALL)root.classList.toggle('t-'+k,!on.includes(k))};
let log=[],lost=0,i=0,again=false;
document.addEventListener('contextlost',()=>{lost++},true);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(log))}catch(_){}};
const bar=document.createElement('div'),txt=document.createElement('b'),mk=(t,c)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText=`flex:none;height:40px;padding:0 16px;border:0;border-radius:10px;background:${c};color:#fff;font:800 14px sans-serif`;return b};
const ok=mk('OK','#1f9d57'),bad=mk('White','#c0392b');
bar.style.cssText='position:fixed;left:0;right:0;top:0;z-index:9999;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b1016;color:#fff;font:700 13px/1.3 sans-serif';txt.style.cssText='flex:1;min-width:0;overflow-wrap:anywhere';bar.append(txt,ok,bad);
let wait=0;
const show=()=>{const s=again?STEPS[0]:STEPS[i];lost=0;parts(s[1]);$('#earn').click();$('#scroll').scrollTop=0;ok.disabled=bad.disabled=true;ok.style.opacity=bad.style.opacity=.35;
  const name=(again?'Light again':i+1+'/'+STEPS.length+' '+s[0]);let n=4;clearInterval(wait);txt.textContent=name+' · '+n;wait=setInterval(()=>{n--;txt.textContent=name+(n>0?' · '+n:'');if(n<=0){clearInterval(wait);ok.disabled=bad.disabled=false;ok.style.opacity=bad.style.opacity=1}},1000)};
const answer=w=>{log.push((again?'Light again':i+1+' '+STEPS[i][0])+': '+(w?'WHITE':'ok')+(lost?' (lost '+lost+')':''));save();
  if(again)again=false,i++;else if(w&&i>0)again=true;else i++;
  if(i>=STEPS.length){ok.remove();bad.remove();txt.textContent='Done. Close the bot, open it again and open Payout proof.';parts(ALL);return}show()};
ok.onclick=()=>answer(false);bad.onclick=()=>answer(true);
const start=url=>{log=[(navigator.userAgent.match(/Chrome\/[\d.]+/)||[''])[0]];save();document.head.append(css);parts('');document.querySelectorAll('.ws.on [data-ws-close]').forEach(b=>b.click());
  setTimeout(()=>{document.body.append(bar);txt.textContent='Tap here when you are back';ok.style.display=bad.style.display='none';
    bar.onclick=()=>{bar.onclick=null;ok.style.display=bad.style.display='';show()};
    try{tg.openLink(url)}catch(e){txt.textContent=e.message}},700)};
const rows=$('#ppRows'),box=document.createElement('div'),go=mk('Start','#e67e22'),out=document.createElement('p');go.style.width='100%';box.style.cssText='margin:0 0 10px';out.style.cssText='margin:8px 0 0;color:#aab5c4;font:600 12px/1.5 sans-serif;white-space:pre-line;-webkit-user-select:text;user-select:text';
go.onclick=()=>{const a=rows.querySelector('a.pp-tx');if(a){go.disabled=true;start(a.href)}};
try{out.textContent=(JSON.parse(localStorage.getItem(KEY))||[]).join('\n')}catch(_){}box.append(go,out);rows.before(box);
})();
