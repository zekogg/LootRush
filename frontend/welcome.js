/* Welcome gift: a full screen shown over the app. The user taps the gift, it shakes while gold light grows under the lid,
   the lid lifts off, the coins come out one after another and +500 Gold appears.
   UI ONLY for now: Collect adds no Gold, it only remembers on this phone (lr_gift_<user id>) that index.html must not load this file again.
   When the backend is ready it must say who still gets the gift and pay it once per account.
   Everything that moves uses transform/opacity only; the rays stay still. */
(function(){
const ph=document.querySelector('#phone');if(!ph||document.querySelector('.wg'))return;
const tg=window.Telegram&&window.Telegram.WebApp,v=x=>!!(tg&&tg.isVersionAtLeast&&tg.isVersionAtLeast(x)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=`
.wg{position:absolute;inset:0;z-index:850;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:40px 24px calc(28px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#fff;text-align:center;font-family:var(--font);-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;
 background:radial-gradient(75% 44% at 50% 47%,rgba(150,84,255,.62),rgba(84,38,170,.34) 52%,transparent 100%),linear-gradient(180deg,#150f2c,#1d1240 50%,#120d24)}
.wg.bye{opacity:0;transition:opacity .3s;pointer-events:none}
.wg svg{display:block;overflow:visible}
.wg-t{position:relative;z-index:4;display:grid;justify-items:center}.wg-k{margin-bottom:12px;padding:6px 14px;border-radius:14px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);color:#e4d3ff;font:800 11.5px var(--font);letter-spacing:.12em}
.wg h2{margin:0;font:800 31px/1.15 var(--font);letter-spacing:-.02em}
.wg-1,.wg-2{grid-area:2/1;transition:opacity .16s,visibility .16s}.wg-2{opacity:0;visibility:hidden}.wg.op .wg-1{opacity:0;visibility:hidden}.wg.op .wg-2{transition:opacity .25s .1s}.wg.op .wg-2{opacity:1;visibility:visible}
.wg-s{position:relative;z-index:2;flex:1;min-height:0;width:100%;display:grid;place-items:center}
.wg-r{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-450px 0 0 -450px;pointer-events:none;transition:opacity .5s;-webkit-mask:radial-gradient(circle,#000 12%,transparent 64%);mask:radial-gradient(circle,#000 12%,transparent 64%)}.wg-r.b,.wg.op .wg-r.a{opacity:0}.wg.op .wg-r.b{opacity:1}
.wg-g{position:relative;z-index:2;display:block;padding:0;border:0;background:none;height:min(100%,310px);aspect-ratio:208/206;transform:translateY(7%);transition:transform .8s cubic-bezier(.4,0,.15,1);will-change:transform}.wg.op .wg-g{transform:translateY(11%) scale(.7)}
.wg-g svg{position:absolute;inset:0;width:100%;height:100%}.wg-w{position:absolute;inset:0;transform-origin:50% 92%}
.wg-w,.wg-ld{will-change:transform}
.wg-bm,.wg-gl,.wg-hl{opacity:0}.wg.op .wg-bm{opacity:1}.wg-sh{transition:opacity .3s}.wg.op .wg-sh{opacity:0}
.wg-hl{position:absolute;left:50%;top:50%;width:460px;height:460px;margin:-250px 0 0 -230px;pointer-events:none;background:radial-gradient(closest-side,rgba(255,214,102,.62),rgba(255,190,70,.24) 48%,transparent)}
.wg-h{transition:opacity .2s}.wg.sh .wg-h{opacity:0}
.wg-ld{transform-origin:50% 30.6%}.wg.op .wg-ld{transform:translate(33.9%,-50.5%) rotate(24deg) scale(.8)}
.wg-f{position:absolute;inset:0;pointer-events:none;visibility:hidden}.wg.op .wg-f{visibility:visible}.wg-f>*{position:absolute;display:block;z-index:3}.wg-f>i{z-index:1}
.wg-b{position:relative;z-index:4;width:100%;display:grid;align-items:end;justify-items:center}.wg-b .wg-1,.wg-b .wg-2{grid-area:1/1}
.wg-h{display:flex;align-items:center;gap:10px;height:54px;padding:0 24px;border:0;border-radius:27px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22);color:#fff;font:800 16.5px var(--font);white-space:nowrap}.wg-h svg{width:23px;height:23px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wg-a{width:100%}.wg-a b{display:block;padding:0 .08em;font:800 clamp(56px,20vw,82px)/1 var(--font);letter-spacing:-.045em;background:linear-gradient(180deg,#fff6c8 8%,#ffd34d 48%,#f59b1a 92%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 rgba(120,60,0,.55))}
.wg-a span{display:block;margin:7px 0 20px;font:800 15px var(--font);letter-spacing:.16em;color:#ffe08a}
.wg-c{display:block;width:100%;height:54px;border:0;border-radius:17px;color:#4a2800;font:800 17.5px var(--font);background:linear-gradient(180deg,#ffe680,#ffb92b 60%,#f79c17);box-shadow:0 5px 0 #a85c05,0 14px 26px rgba(255,170,40,.28),inset 0 1.5px 0 rgba(255,255,255,.75);transition:transform .1s,box-shadow .1s}.wg-c:active{transform:translateY(4px);box-shadow:0 1px 0 #a85c05,inset 0 1.5px 0 rgba(255,255,255,.75)}
`;
const S='<svg viewBox="16 30 208 206" aria-hidden="true"',DEFS='<defs><linearGradient id="wgt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cf9bff"/><stop offset="1" stop-color="#8a4df2"/></linearGradient><linearGradient id="wgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b4df0"/><stop offset="1" stop-color="#4a1fa8"/></linearGradient><linearGradient id="wgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a34d0"/><stop offset="1" stop-color="#34107f"/></linearGradient><linearGradient id="wgrt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#ffcf3f"/></linearGradient><linearGradient id="wgrl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf3f"/><stop offset="1" stop-color="#f2a11c"/></linearGradient><linearGradient id="wgrr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a11c"/><stop offset="1" stop-color="#b8690a"/></linearGradient><linearGradient id="wgb1" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f2a11c"/></linearGradient><linearGradient id="wgb2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcf3f"/><stop offset="1" stop-color="#b8690a"/></linearGradient><radialGradient id="wggl" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd44d"/><stop offset="1" stop-color="#e88a12"/></radialGradient><linearGradient id="wgbm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe58a" stop-opacity=".62"/><stop offset="1" stop-color="#ffd44d" stop-opacity="0"/></linearGradient><linearGradient id="wgg1" gradientUnits="userSpaceOnUse" x1="0" y1="97" x2="0" y2="147" gradientTransform="skewY(22.04)"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset=".3" stop-color="#ffd75e" stop-opacity=".5"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></linearGradient><linearGradient id="wgg2" gradientUnits="userSpaceOnUse" x1="0" y1="194" x2="0" y2="244" gradientTransform="skewY(-22.04)"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset=".3" stop-color="#ffd75e" stop-opacity=".5"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></linearGradient></defs>';
const BACK='<path d="M36 112L120 78L204 112L120 146Z" fill="url(#wggl)" stroke="#cf9bff" stroke-width="6" stroke-linejoin="round"/>',BEAM='<path d="M44 112L-4 -30H244L196 112L120 144Z" fill="url(#wgbm)"/>',GLOW='<path d="M34 111L120 146V196L34 161Z" fill="url(#wgg1)"/><path d="M206 111L120 146V196L206 161Z" fill="url(#wgg2)"/>',BODY='<path d="M36 112L120 146L120 226L36 192Z" fill="url(#wgl)" stroke="url(#wgl)" stroke-width="5" stroke-linejoin="round"/><path d="M120 146L204 112L204 194L120 228Z" fill="url(#wgr)" stroke="url(#wgr)" stroke-width="5" stroke-linejoin="round"/><path d="M67.9 124.9L88.1 133.1L88.1 214.7L67.9 206.5Z" fill="url(#wgrl)"/><path d="M151.9 133.1L172.1 124.9L172.1 208.6L151.9 216.7Z" fill="url(#wgrr)"/><path d="M120 148V228" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/><g class="wg-sh"><path d="M36 112L120 146L120 162L36 128Z" fill="#000" opacity=".22"/><path d="M120 146L204 112L204 128.4L120 162.4Z" fill="#000" opacity=".26"/></g>',LID='<path d="M28 93L120 130L120 154L28 117Z" fill="url(#wgl)" stroke="url(#wgl)" stroke-width="6" stroke-linejoin="round"/><path d="M120 130L212 93L212 117L120 154Z" fill="url(#wgr)" stroke="url(#wgr)" stroke-width="6" stroke-linejoin="round"/><path d="M120 56L212 93L120 130L28 93Z" fill="url(#wgt)" stroke="url(#wgt)" stroke-width="6" stroke-linejoin="round"/><path d="M63 105.9L85 114.7L85 141.9L63 133Z" fill="url(#wgrl)"/><path d="M155 114.7L177 105.9L177 133L155 141.9Z" fill="url(#wgrr)"/><path d="M155 70.1L177 78.9L85 115.9L63 107.1Z" fill="url(#wgrt)"/><path d="M85 70.1L177 107.1L155 115.9L63 78.9Z" fill="url(#wgrt)"/><path d="M29 94L120 130.5L211 94" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 92C96 100 84 112 80 126l14-3 6 11c4-14 10-28 18-38z" fill="url(#wgb2)"/><path d="M128 92c16 8 28 20 32 34l-14-3-6 11c-4-14-10-28-18-38z" fill="url(#wgb2)"/><path d="M118 88C104 62 82 40 62 44 46 48 48 72 66 82c16 9 36 10 52 8z" fill="url(#wgb1)"/><path d="M122 88c14-26 36-48 56-44 16 4 14 28-4 38-16 9-36 10-52 8z" fill="url(#wgb1)"/><path d="M112 85C102 70 84 55 70 57c-9 2-7 14 4 19 12 6 26 8 38 9z" fill="#b8690a" opacity=".75"/><path d="M128 85c10-15 28-30 42-28 9 2 7 14-4 19-12 6-26 8-38 9z" fill="#b8690a" opacity=".75"/><path d="M60 51c8-5 22 1 34 11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/><path d="M180 51c-8-5-22 1-34 11" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><rect x="106" y="76" width="28" height="25" rx="10" fill="url(#wgb1)"/><path d="M113 81.5c3-2 9-2 13 0" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/>';
const rays=c=>{let d='';const p=(r,a)=>(200+r*Math.cos(a)).toFixed(1)+' '+(200+r*Math.sin(a)).toFixed(1);for(let i=0;i<22;i++){const a=i/22*Math.PI*2,b=a+Math.PI/22*.9;d+='M200 200L'+p(290,a)+'L'+p(290,b)+'Z'}return '<svg viewBox="0 0 400 400"><path d="'+d+'" fill="'+c+'"/></svg>'};
/* where each coin lands: x%, y% of the stage, size, turn, 1 = thin (seen from the side) */
const COINS=[[44,33,58,0],[27,27,42,-20],[42,8,34,14],[18,46,30,24],[84,48,38,-16],[12,16,24,-30,1],[94,14,24,20,1],[64,45,40,18],[36,47,38,-10]];
let fly='',seed=99;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,CL=['#ffcf4a','#3dc9ff','#ff6f9f','#3ddc96','#b18cff'];
for(let i=0;i<18;i++)fly+='<i style="left:'+(2+rnd()*96).toFixed(1)+'%;top:'+(2+rnd()*96).toFixed(1)+'%;width:'+(4+rnd()*4).toFixed(1)+'px;height:'+(7+rnd()*6).toFixed(1)+'px;border-radius:'+(i%3?'1.5px':'50%')+';background:'+CL[i%5]+';rotate:'+Math.round(rnd()*180)+'deg;opacity:'+(.55+rnd()*.45).toFixed(2)+'"></i>';
COINS.forEach(c=>{fly+='<span class="goldCoin" style="left:'+c[0]+'%;top:'+c[1]+'%;width:'+c[2]+'px;height:'+c[2]+'px;margin:'+-c[2]/2+'px 0 0 '+-c[2]/2+'px;transform:rotate('+c[3]+'deg)'+(c[4]?' scaleX(.5)':'')+'"></span>'});
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const w=document.createElement('div');w.className='wg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Welcome gift');
w.innerHTML='<div class="wg-t"><span class="wg-k">WELCOME GIFT</span><h2 class="wg-1">Something is<br>waiting for you</h2><h2 class="wg-2">You got it!</h2></div>'+
 '<div class="wg-s"><div class="wg-r a">'+rays('rgba(190,140,255,.13)')+'</div><div class="wg-r b">'+rays('rgba(255,205,90,.17)')+'</div>'+
 '<div class="wg-hl"></div><button class="wg-g" type="button" aria-label="Open the gift"><span class="wg-w">'+S+'>'+DEFS+BACK+'</svg>'+S+' class="wg-bm">'+BEAM+'</svg>'+S+'>'+BODY+'</svg>'+S+' class="wg-gl">'+GLOW+'</svg>'+S+' class="wg-ld">'+LID+'</svg></span></button><div class="wg-f" aria-hidden="true">'+fly+'</div></div>'+
 '<div class="wg-b"><button class="wg-h wg-1" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.5V5.3a1.6 1.6 0 0 1 3.2 0v5l5 1a2.2 2.2 0 0 1 1.8 2.5l-.6 3.9a3.8 3.8 0 0 1-3.8 3.3h-2.3a4 4 0 0 1-3.2-1.6l-3.6-4.9a1.5 1.5 0 0 1 2.3-1.9z"/><path d="M6.3 7.2a4.5 4.5 0 1 1 8.7-1.5"/></svg>Tap the gift to open</button>'+
 '<div class="wg-a wg-2"><b>+500</b><span>GOLD FOR YOU</span><button class="wg-c" type="button">Collect and play</button></div></div>';
ph.appendChild(w);
const q=s=>w.querySelector(s),buzz=f=>{try{if(v('6.1'))f(tg.HapticFeedback)}catch(_){}};
if(v('7.7'))tg.disableVerticalSwipes();
/* while closed: the gift hops now and then */
let hop=0,ready=0,any=0;
const start=()=>{if(still)return;q('.wg-g').animate([{transform:'translateY(7%) scale(.6)',opacity:0},{transform:'translateY(7%) scale(1.05)',opacity:1,offset:.7},{transform:'translateY(7%)',opacity:1}],{duration:520,easing:'ease-out'});
 hop=q('.wg-w').animate([{transform:'none'},{transform:'none',offset:.55},{transform:'scale(1.05,.94)',offset:.62},{transform:'translateY(-7%) rotate(-3deg) scale(.98,1.03)',offset:.71},{transform:'translateY(-7%) rotate(3deg) scale(.98,1.03)',offset:.78},{transform:'scale(1.04,.96)',offset:.87},{transform:'none',offset:.94},{transform:'none'}],{duration:2200,delay:300,iterations:Infinity})};
document.getElementById('ld')&&!document.querySelector('.ld.out')?addEventListener('loading-done',start,{once:true}):start();
const SHAKE=760; /* ms from the tap to the lid lifting */
/* a curved path as ready-made steps: f(u) gives the transform, u goes 0 → 1 and slows down gently at the end */
const path=(f,k)=>Array.from({length:19},(_,n)=>({transform:f(1-Math.pow(1-Math.pow(n/18,k||1),2.3)),...(n===18&&{offset:1})}));
const open=()=>{if(w.classList.contains('sh'))return;w.classList.add('sh');
 if(still)return pop();
 /* 1. from wherever the hop is, back to rest, then a shake that grows; the lid is pushed up a little more each time and light comes out */
 const g=q('.wg-w'),now=getComputedStyle(g).transform;if(hop)hop.cancel();
 const o={duration:SHAKE,fill:'forwards'},T=(y,a,x)=>({transform:'translateY('+y+'%) rotate('+a+'deg) scale('+(x||'1')+')'});
 const run=[g.animate([{transform:now,easing:'ease-out'},{transform:'none',offset:.16},...[-1.2,1.4,-1.9,2.3,-2.8,3.2,-3.2].map((a,n)=>({...T(0,a),offset:.24+n*.095,easing:'ease-in-out'})),T(0,0,'1.05,.94')],o),
  q('.wg-ld').animate([{transform:'none'},{transform:'none',offset:.2},{transform:'translateY(-2.5%)',offset:.34},{transform:'translateY(-1%)',offset:.44},{transform:'translateY(-5%)',offset:.6},{transform:'translateY(-3%)',offset:.7},{transform:'translateY(-8%)',offset:.9},{transform:'translateY(-7%)'}].map(k=>({...k,easing:'ease-in-out'})),o),
  q('.wg-gl').animate([{opacity:0},{opacity:0,offset:.16},{opacity:.4,offset:.34},{opacity:.28,offset:.44},{opacity:.7,offset:.6},{opacity:.55,offset:.7},{opacity:1,offset:.92},{opacity:1}],o),
  q('.wg-hl').animate([{opacity:0},{opacity:0,offset:.16},{opacity:.28,offset:.34},{opacity:.2,offset:.44},{opacity:.55,offset:.6},{opacity:.45,offset:.7},{opacity:1}],o)];
 buzz(h=>h.impactOccurred('light'));[270,470].forEach((t,n)=>setTimeout(()=>buzz(h=>h.impactOccurred(n?'medium':'light')),t));
 setTimeout(()=>{pop();run.forEach(a=>a.cancel())},SHAKE)};
/* 2. the lid lifts off in an arc, then coins one by one, +500, the text and the button */
const pop=()=>{const t0=performance.now();w.classList.add('op');ready=t0+(still?900:1250);any=t0+(still?2000:3000);
 buzz(h=>h.impactOccurred('heavy'));setTimeout(()=>buzz(h=>h.notificationOccurred('success')),still?260:760);
 if(still)return;
 q('.wg-w').animate([{transform:'scale(1.05,.94)'},{transform:'scale(.97,1.04)',offset:.4},{transform:'none'}].map(k=>({...k,easing:'ease-in-out'})),{duration:420});
 const arc=w.clientHeight<680?55:135; /* lower on short screens, so the lid stays under the title */
 q('.wg-ld').animate(path(u=>'translate('+(33.9*Math.pow(u,1.7)).toFixed(2)+'%,'+(-7-43.5*u-arc*u*(1-u)).toFixed(2)+'%) rotate('+(24*Math.pow(u,1.5)).toFixed(2)+'deg) scale('+(1-.2*u).toFixed(3)+')',1.35),{duration:950});
 q('.wg-bm').animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});
 q('.wg-gl').animate([{opacity:1},{opacity:0}],{duration:350});q('.wg-hl').animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-out'});
 const f=q('.wg-f'),W=f.clientWidth,H=f.clientHeight;let c=0;
 [...f.children].forEach((e,i)=>{const x=parseFloat(e.style.left)/100*W,y=parseFloat(e.style.top)/100*H,dx=W/2-x,dy=H*.6-y,end=e.style.transform,coin=e.tagName==='SPAN',t={duration:coin?820:900,delay:coin?170+c++*55:150+i%6*45,fill:'backwards'};
  e.animate(path(u=>'translate('+(dx*(1-u)).toFixed(1)+'px,'+(dy*(1-u)-H*(coin?.75:.45)*u*(1-u)).toFixed(1)+'px) scale('+(.35+.65*Math.min(1,u*1.6)).toFixed(3)+') '+end),t);
  e.animate([{opacity:0},{opacity:e.style.opacity||1,offset:.16},{opacity:e.style.opacity||1}],t)});
 q('.wg-a b').animate([{transform:'scale(.5)',opacity:0,easing:'ease-out'},{transform:'scale(1.08)',opacity:1,offset:.6,easing:'ease-in-out'},{transform:'none',opacity:1}],{duration:480,delay:640,fill:'backwards'});
 q('.wg-a span').animate([{opacity:0},{opacity:1}],{duration:300,delay:900,fill:'backwards'});
 q('.wg-c').animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:980,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'})};
q('.wg-g').addEventListener('click',open);q('.wg-h').addEventListener('click',open);
/* Collect works once it is on the screen; a tap anywhere else does the same, but only 2 s after +500 has appeared, so the reward is always seen first */
w.addEventListener('click',e=>{if(!ready||performance.now()<(e.target.closest('.wg-c')?ready:any))return;ready=0;
 try{localStorage.setItem('lr_gift_'+(tg?.initDataUnsafe?.user?.id||0),1)}catch(_){}
 buzz(h=>h.impactOccurred('light'));if(v('7.7')&&!document.querySelector('.ws.on'))tg.enableVerticalSwipes();w.classList.add('bye');setTimeout(()=>{w.remove();st.remove()},320)});
})();
