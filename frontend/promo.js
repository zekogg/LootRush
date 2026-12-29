/* Advertise page: a player orders an ad (a task in Exclusive, a post in the news channel or a bot broadcast), pays it from the USDT
   balance and follows the orders. index.html loads this file on the first tap on Advertise and calls LRPromo.open(app); app is what
   the page needs from it. Prices and limits come from the server, which checks everything again */
(function(){
const tg=window.Telegram&&window.Telegram.WebApp,w=document.querySelector('#wsPm'),v=x=>!!(tg&&tg.isVersionAtLeast&&tg.isVersionAtLeast(x));

const css=document.createElement('style');css.textContent=`
/* a full page that slides in from the right, like the admin panel */
#wsPm .ws-dim,#wsPm .ws-grab{display:none}#wsPm .ws-ht{margin-top:8px}
#wsPm .ws-sheet{height:calc(100% - var(--kb,0px));max-height:none;box-sizing:border-box;padding-bottom:calc(28px + env(safe-area-inset-bottom,0px));border:0;border-radius:0;box-shadow:none;transform:translateX(100%)}#wsPm.on .ws-sheet{transform:none}
#wsPm [hidden]{display:none!important}
#wsPm .pm-s{fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
.pm-hero{display:flex;align-items:center;gap:14px;margin:12px 0 14px;padding:14px 16px;border-radius:20px;background:radial-gradient(90% 150% at 12% 40%,rgba(157,123,255,.34),transparent 70%),linear-gradient(180deg,#232a3d,#1c2331);box-shadow:inset 0 0 0 1px rgba(169,139,255,.22)}
.pm-hero svg{flex:none;width:58px;height:58px;overflow:visible;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}.pm-hero b{display:block;font:800 17px/1.25 var(--font)}.pm-hero span{display:block;margin-top:3px;color:#b3a9d4;font:500 12.5px/1.4 var(--font)}
.pm-tabs{display:flex;gap:4px;padding:4px;border-radius:15px;background:#111820;margin-bottom:12px}.pm-tabs button{flex:1;height:38px;border-radius:11px;color:var(--hint);font:700 13.5px var(--font);transition:background .15s,color .15s}.pm-tabs .on{background:linear-gradient(180deg,#a98bff,#7049e6);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.pm-c{padding:14px;border-radius:18px;background:#1f2935;border:1px solid rgba(255,255,255,.05)}
.pm-bal{display:flex;align-items:center;gap:11px;padding:11px 12px}.pm-bal .usdtCoin{width:36px;height:36px}.pm-bal div{flex:1;min-width:0}.pm-bal small{display:block;color:var(--hint);font:600 11.5px var(--font)}.pm-bal b{display:block;margin-top:2px;font:800 18px var(--font);font-variant-numeric:tabular-nums}
.pm-l{margin:18px 2px 8px;color:#dfe6ef;font:800 14px var(--font)}
.pm-ty{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.pm-ty button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:13px 4px 11px;border-radius:18px;background:#1f2935;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);transition:background .2s,box-shadow .2s,transform .12s}.pm-ty button:active{transform:scale(.96)}
.pm-ty .on{background:color-mix(in srgb,var(--k) 15%,#1f2935);box-shadow:inset 0 0 0 1.5px var(--k)}
.pm-ic{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(180deg,var(--k),var(--k2));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4px 10px rgba(0,0,0,.25)}.pm-ic svg{width:21px;height:21px}
.pm-ty b{margin-top:5px;font:700 min(12.5px,3.4vw)/1.2 var(--font);white-space:nowrap}.pm-ty span:last-child{color:#7fe3b4;font:700 min(11.5px,3.1vw) var(--font);white-space:nowrap}
.pm-wh{position:relative;display:flex;align-items:center;gap:12px}.pm-wh div{flex:1;min-width:0}.pm-wh b{display:block;font:800 14.5px var(--font)}.pm-wh p{margin:3px 0 0;color:var(--hint);font:500 12px/1.4 var(--font)}
.pm-up{position:absolute;top:8px;right:8px;width:24px;height:24px;display:grid;place-items:center;border-radius:8px;color:#5ec4f3;background:rgba(94,196,243,.12);transition:transform .1s}.pm-up:active{transform:scale(.92)}.pm-up::before{content:"";position:absolute;inset:-8px}.pm-up svg{width:14px;height:14px;stroke-width:2.4}
.pm-f+.pm-f{margin-top:14px}.pm-fh{display:flex;justify-content:space-between;margin:0 2px 6px;color:#cfd8e3;font:700 12.5px var(--font)}.pm-fh em,.pm-fh i{color:#7d8ea4;font-style:normal;font-weight:600}.pm-fh i{font-variant-numeric:tabular-nums}
.pm-i{display:block;box-sizing:border-box;width:100%;height:46px;padding:0 13px;border:1px solid #2c3747;border-radius:14px;outline:0;background:#0f141b;color:#fff;font:600 14px var(--font);-webkit-appearance:none;appearance:none;transition:border-color .15s}.pm-i::placeholder{color:#5d6a7c}.pm-i:focus{border-color:#8d68f5}
textarea.pm-i{height:132px;padding:11px 13px;line-height:1.45;resize:none}.pm-i+.pm-i{margin-top:8px}
.pm-h{margin:6px 2px 0;color:var(--hint);font:500 11.5px/1.4 var(--font)}.pm-h.er{color:#ff8e98}
.pm-ch{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px}.pm-ch button{height:34px;border-radius:11px;background:#273242;color:#cfd8e3;font:700 12.5px var(--font)}.pm-ch .on{background:rgba(157,123,255,.18);color:#cdbbff;box-shadow:inset 0 0 0 1px rgba(157,123,255,.6)}
.pm-im{display:flex;align-items:center;justify-content:center;gap:9px;height:64px;border-radius:14px;border:1.5px dashed #46536a;color:#aab5c4;font:700 13px var(--font);cursor:pointer}.pm-im svg{width:21px;height:21px}
.pm-ig{display:flex;align-items:center;gap:11px;padding:8px;border-radius:14px;background:#141c26}.pm-ig img{flex:none;width:50px;height:50px;border-radius:10px;object-fit:cover}.pm-ig div{flex:1;min-width:0;font:700 13px var(--font)}.pm-ig small{display:block;margin-top:2px;color:var(--hint);font:600 11.5px var(--font)}.pm-ig button{height:34px;padding:0 12px;border-radius:11px;background:rgba(255,90,106,.13);color:#ff8e98;font:700 12.5px var(--font)}
.pm-pv{padding:14px;border-radius:18px;background:linear-gradient(135deg,#243b55,#2b2f55 60%,#3a2f5c)}.pm-bu{overflow:hidden;border-radius:15px;background:#17212b}.pm-bu img{display:block;width:100%;max-height:240px;object-fit:cover}.pm-bu div{padding:10px 13px 11px}.pm-bu b,.pm-bu p{display:block;margin:0;font:700 14px/1.4 var(--font);overflow-wrap:anywhere}.pm-bu p{margin-top:5px;font-weight:500;white-space:pre-wrap}.pm-bu .ph{color:#6d7c8f}.pm-bu span{display:block;margin-top:7px;color:#62b5ff;font:500 13.5px var(--font)}
.pm-pb{position:relative;margin-top:5px;padding:11px 28px;border-radius:12px;background:rgba(23,33,43,.72);text-align:center;font:700 13.5px var(--font);overflow-wrap:anywhere}.pm-pb svg{position:absolute;right:8px;top:7px;width:11px;height:11px;opacity:.8}
.pm-su{margin-top:14px}.pm-su div{display:flex;justify-content:space-between;gap:10px;padding:9px 2px;color:var(--hint);font:600 13px var(--font)}.pm-su div+div{border-top:1px solid rgba(255,255,255,.06)}.pm-su b{display:flex;align-items:center;gap:6px;color:#fff;font:800 13.5px var(--font);font-variant-numeric:tabular-nums}.pm-su .goldCoin,.pm-su .usdtCoin{flex:none;width:17px;height:17px}.pm-su .to{align-items:center;color:#fff;font-weight:700}.pm-su .to b{font-size:18px;color:#7fe3b4}.pm-su .to .usdtCoin{width:21px;height:21px}
.ws-btn.pm-go{margin-top:12px;background:linear-gradient(180deg,#ab8dff,#7049e6);box-shadow:0 4px 0 #4a2bb0,inset 0 1px 0 rgba(255,255,255,.4)}.ws-btn.pm-go:active{transform:translateY(3px);box-shadow:0 1px 0 #4a2bb0,inset 0 1px 0 rgba(255,255,255,.4)}
.ws-btn.pm-go.dep{background:linear-gradient(90deg,#2fa8ff,#1463ff);box-shadow:0 4px 0 #0b45b5,inset 0 1px 0 rgba(255,255,255,.4)}
.pm-n{margin:13px 4px 0;text-align:center;color:var(--hint);font:500 12px/1.45 var(--font)}
.pm-o+.pm-o{margin-top:10px}.pm-ot{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--hint);font:600 11.5px var(--font)}.pm-st{flex:none;padding:4px 9px;border-radius:9px;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);font:800 11px var(--font)}
.pm-o>b,.pm-op b{display:block;margin-top:9px;font:800 15px/1.3 var(--font);overflow-wrap:anywhere}.pm-o>p,.pm-op p{margin:3px 0 0;color:#aab5c4;font:500 12.5px/1.4 var(--font);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.pm-op{display:flex;gap:11px}.pm-op div{flex:1;min-width:0}.pm-op img{flex:none;width:54px;height:54px;margin-top:9px;border-radius:12px;object-fit:cover}
.pm-o .lk{margin-top:5px;color:#7fc4ff;font:600 12px/1.4 var(--font);overflow-wrap:anywhere}.pm-m .lk{margin:-4px 0;padding:4px 0}.pm-pr{height:6px;margin-top:11px;border-radius:3px;background:#2c3747;overflow:hidden}.pm-pr i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#2fc79a,#3ddc96)}
.pm-m{display:flex;justify-content:space-between;gap:10px;margin-top:10px;color:var(--hint);font:600 12px var(--font);font-variant-numeric:tabular-nums}.pm-m b{color:#fff}.pm-m span:last-child{color:#dfe6ef;font-weight:700}
.pm-re{margin-top:10px;padding:9px 11px;border-radius:12px;background:rgba(255,90,106,.09);color:#ffb0b7;font:500 12px/1.45 var(--font);overflow-wrap:anywhere}`;
document.head.appendChild(css);

/* app: srv (the signed request), cache (Section Cache of My Orders), stored (a balance from the server), say (a toast), link (opens a link), conf (prices in millionths of
   a USDT, limits), balance() in USDT */
const make=({srv,waiting,circle,cache,stored,say,link:openUrl,news,conf,balance})=>{
const PRICE={per100:conf.per100/1e6,post:conf.post/1e6,broadcast:conf.broadcast/1e6},REWARD=conf.reward,MIN=conf.min,MAX=conf.max,NEWS='Loot Rush News',BOT='@Loot_RushBot',IMG_MAX=1048576;
/* orders: null = not loaded yet */
let type='task',tab='add',image=null,busy=false,orders=null,failed=false;
const S=d=>`<svg viewBox="0 0 24 24" class="pm-s" aria-hidden="true">${d}</svg>`,US='<span class="usdtCoin"></span>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n).toLocaleString('en-US');
const usd=n=>Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:3})+' USDT';
/* one look for each format: icon, two colours, name */
const T={
 task:{k:'#a98bff',k2:'#7049e6',n:'Task',ic:S('<path d="M6.5 4h11l3.5 5-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>'),pr:PRICE.per100.toFixed(2)+' USDT / 100'},
 post:{k:'#4cb6ff',k2:'#1c74e8',n:'Channel post',ic:S('<path d="M21.5 3 11 13.500"/><path d="M21.500 3 15 21.500l-4-8-8-4z"/>'),pr:usd(PRICE.post)},
 broadcast:{k:'#ffa24a',k2:'#ea6f12',n:'Bot broadcast',ic:S('<path d="M4 10v4a1 1 0 0 0 1 1h3l8 4.500v-15L8 9H5a1 1 0 0 0-1 1z"/><path d="M19.500 9.500a4 4 0 0 1 0 5"/>'),pr:usd(PRICE.broadcast)}};
const icon=t=>`<span class="pm-ic" style="--k:${T[t].k};--k2:${T[t].k2}">${T[t].ic}</span>`;
const where=(t,b,p,x='')=>`<div class="pm-c pm-wh">${icon(t)}<div><b>${b}</b><p>${p}</p></div>${x}</div>`;
const head=(id,n,o,max)=>`<div class="pm-fh"><label for="${id}">${n}${o?' <em>(optional)</em>':''}</label>${max?`<i data-n="${id}">0/${max}</i>`:''}</div>`;
const inp=(id,ph,max,x='')=>`<input class="pm-i" id="${id}" maxlength="${max}" placeholder="${ph}" autocomplete="off" dir="auto" ${x}>`;
const url='inputmode="url" autocapitalize="off" spellcheck="false"';
/* a channel post and a broadcast share their form; only the post has an image */
const message=(p,t,max,name,tip)=>`
<div class="pm-l">${name} details</div><div class="pm-c">${t==='post'?`<div class="pm-f"><div class="pm-fh"><span>Image <em>(optional)</em></span></div>
 <label class="pm-im" id="pmImAdd"><input type="file" accept="image/jpeg,image/png" id="pmImF" hidden>${S('<rect x="3.500" y="4.500" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.600"/><path d="m4 17 5-4 4 3 3-2.500 4 3.500"/>')}<span>Add a JPG or PNG image</span></label>
 <div class="pm-ig" id="pmIm" hidden><img alt=""><div>Image added<small></small></div><button type="button" data-a="noimg">Remove</button></div><p class="pm-h er" id="pmImH" hidden></p></div>`:''}
 <div class="pm-f">${head(p+'T','Title',0,100)}${inp(p+'T','e.g. Our game is live',100)}</div>
 <div class="pm-f">${head(p+'X','Text',0,max)}<textarea class="pm-i" id="${p}X" maxlength="${max}" placeholder="Tell players about your project" dir="auto"></textarea></div>
 <div class="pm-f">${head(p+'B','Button',1,20)}${inp(p+'B','Button text, e.g. Play now',20)}${inp(p+'L','https://t.me/YourLink',256,url+' aria-label="Button link"')}<p class="pm-h" id="${p}H">${tip}</p></div></div>
<div class="pm-l">Preview</div><div class="pm-pv"><div class="pm-bu">${t==='post'?'<img alt="" id="pmPvI" hidden>':''}<div><b id="${p}PT" dir="auto"></b><p id="${p}PX" dir="auto"></p><span>#ad</span></div></div><div class="pm-pb" id="${p}PB" hidden><span dir="auto"></span>${S('<path d="M7 17 17 7M8 7h9v9"/>')}</div></div>`;
const pay=(t,rows,note)=>`<div class="pm-su">${rows}<div class="to"><span>Total</span><b>${US}<span data-t="${t}">${usd(PRICE[t]||0)}</span></b></div></div><button class="ws-btn pm-go" type="button" data-a="pay" data-t2="${t}">Pay &amp; Submit</button><p class="pm-n">${note}</p>`;
const TIP={pmP:'A button under the post that opens your link',pmM:'A button under the message that opens your link'};

w.querySelector('.pm-in').innerHTML=`
<div class="pm-hero"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#mgArt"/></svg><div><b>Reach Loot Rush players</b><span>Tell them about your bot, channel or project</span></div></div>
<div class="pm-tabs" role="tablist"><button type="button" role="tab" data-a="tab" data-k="add">Add</button><button type="button" role="tab" data-a="tab" data-k="orders">My Orders</button></div>
<div id="pmAdd">
 <div class="pm-c pm-bal">${US}<div><small>USDT balance</small><b id="pmBal"></b></div><button class="ws-go" type="button" data-a="dep">Deposit</button></div>
 <div class="pm-l">Choose a format</div><div class="pm-ty">${Object.keys(T).map(t=>`<button type="button" data-a="type" data-k="${t}" style="--k:${T[t].k}">${icon(t)}<b>${T[t].n}</b><span>${T[t].pr}</span></button>`).join('')}</div>
 <div data-f="task"><div class="pm-l">Where it shows</div>${where('task','Tasks → Exclusive','Every player sees your task there until all its executions are done.')}
  <div class="pm-l">Task details</div><div class="pm-c">
   <div class="pm-f">${head('pmT','Title',0,20)}${inp('pmT','e.g. Join our channel',20)}</div>
   <div class="pm-f">${head('pmD','Description',1,30)}${inp('pmD','A short line under the title',30)}</div>
   <div class="pm-f">${head('pmL','Link')}${inp('pmL','https://t.me/YourLink',256,url)}<p class="pm-h" id="pmLH"></p></div>
   <div class="pm-f">${head('pmE','Executions')}${inp('pmE','e.g. 100',6,'inputmode="numeric" value="100"')}<div class="pm-ch">${[100,500,1000,2000,3000,5000].map(n=>`<button type="button" data-a="exec" data-k="${n}">${num(n)}</button>`).join('')}</div><p class="pm-h" id="pmEH"></p></div>
   ${pay('task',`<div><span>Each player gets</span><b><span class="goldCoin"></span>${REWARD} Gold</b></div><div><span>Price per 100 executions</span><b>${usd(PRICE.per100)}</b></div>`,'The admin reviews every order. A rejected order is refunded in full.')}</div></div>
 <div data-f="post"><div class="pm-l">Where it is published</div>${where('post',NEWS,'Your post is published in our official Telegram channel.',`<button class="pm-up" type="button" data-a="news" aria-label="Open ${NEWS}">${S('<path d="M7 17 17 7M8.500 7H17v8.500"/>')}</button>`)}${message('pmP','post',800,'Post',TIP.pmP)}
  <div class="pm-c" style="margin-top:12px;padding-top:4px">${pay('post',`<div><span>Published in</span><b>${NEWS}</b></div>`,'The admin reviews every post. A rejected post is refunded in full.')}</div></div>
 <div data-f="broadcast"><div class="pm-l">Where it is sent</div>${where('broadcast',BOT,'Our bot sends your message to every player in a private chat.')}${message('pmM','broadcast',3500,'Message',TIP.pmM)}
  <div class="pm-c" style="margin-top:12px;padding-top:4px">${pay('broadcast','<div><span>Sent to</span><b>All players</b></div>','The admin reviews every message. A rejected message is refunded in full.')}</div></div>
</div><div id="pmOrd" hidden></div>`;

const $=s=>w.querySelector(s),all=s=>[...w.querySelectorAll(s)],val=id=>$('#'+id).value.trim();
const link=s=>{if(!/^https:\/\/\S+$/i.test(s))return false;try{const u=new URL(s);return u.hostname.indexOf('.')>0&&!u.username&&!u.password}catch(_){return false}};
const hint=(id,t,er)=>{const e=$('#'+id);e.textContent=t;e.classList.toggle('er',!!er)};
const execs=()=>+$('#pmE').value||0,priceOf=t=>t==='task'?Math.round(execs()*conf.per100/100)/1e6:PRICE[t];

/* checks a form and draws what depends on it; true = everything needed is there */
const checkTask=()=>{const e=$('#pmE'),d=e.value.replace(/\D/g,'').slice(0,6);if(d!==e.value)e.value=d;const n=execs(),l=val('pmL'),lok=link(l),nok=n>=MIN&&n<=MAX;
 all('.pm-ch button').forEach(b=>b.classList.toggle('on',+b.dataset.k===n));
 hint('pmLH',l&&!lok?'Use a full link that starts with https://':'Any link that starts with https://',l&&!lok);
 hint('pmEH',n>MAX?`Maximum ${num(MAX)} executions`:`Minimum ${MIN} executions`,d!==''&&!nok);
 $('[data-t="task"]').textContent=nok?usd(priceOf('task')):'—';return !!val('pmT')&&lok&&nok};
const checkMsg=p=>{const t=val(p+'T'),x=val(p+'X'),b=val(p+'B'),l=val(p+'L'),lok=link(l),ok=!b&&!l||!!b&&lok;
 hint(p+'H',ok?TIP[p]:!b?'Add the button text too, or clear the link':!l?'Add the button link too, or clear the text':'Use a full link that starts with https://',!ok);
 [['T',t,'Your title'],['X',x,'Your text']].forEach(([k,s,ph])=>{const e=$('#'+p+'P'+k);e.textContent=s||LRLang.t(ph);e.classList.toggle('ph',!s)});
 const pb=$('#'+p+'PB');pb.hidden=!(b&&lok);pb.firstChild.textContent=b;return !!t&&!!x&&ok};
const draw=()=>{const bal=balance(),ok={task:checkTask(),post:checkMsg('pmP'),broadcast:checkMsg('pmM')};
 all('[data-n]').forEach(i=>{const e=$('#'+i.dataset.n);i.textContent=e.value.length+'/'+e.maxLength});$('#pmBal').textContent=(Math.floor(bal*1e3+1e-6)/1e3).toFixed(3);
 all('.pm-go').forEach(b=>{const t=b.dataset.t2,low=ok[t]&&priceOf(t)>bal+1e-7;const wait=picking&&t==='post'&&!low;b.disabled=!ok[t]||busy||wait||hold>0&&!low;b.classList.toggle('dep',low);b.dataset.a=low?'dep':'pay';b.textContent=low?'Not enough USDT · Deposit':hold||(wait?'Preparing the image…':'Pay & Submit')})};
/* an order that was refused: the button counts 5 s down before the next try */
let hold=0;const pause=async()=>{for(hold=5;hold;hold--){draw();await new Promise(r=>setTimeout(r,1000))}draw()};
const setType=t=>{type=t;all('.pm-ty button').forEach(b=>{const on=b.dataset.k===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});all('[data-f]').forEach(f=>f.hidden=f.dataset.f!==t)};
const setTab=t=>{tab=t;all('.pm-tabs button').forEach(b=>{const on=b.dataset.k===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});$('#pmAdd').hidden=t!=='add';$('#pmOrd').hidden=t==='add';$('.ws-sheet').scrollTop=0;if(t==='orders')loadOrders()};
/* image = {blob, url} */
const setImage=b=>{if(image)URL.revokeObjectURL(image.url);image=b?{blob:b,url:URL.createObjectURL(b)}:null;$('#pmImAdd').hidden=!!b;$('#pmIm').hidden=!b;const pv=$('#pmPvI');pv.hidden=!b;
 if(b){pv.src=$('#pmIm img').src=image.url;$('#pmIm small').textContent='JPG · '+(b.size>=1048576?(b.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b.size/1024))+' KB')}else{pv.removeAttribute('src');$('#pmIm img').removeAttribute('src')}};
/* the chosen image as a JPEG of at most 1280 px and 1 MB: lower quality, then smaller, until it fits. A transparent PNG gets a white
   background, as Telegram shows it (the same as in MinerX-Realm) */
const compress=file=>new Promise((yes,no)=>{const u=URL.createObjectURL(file),im=new Image(),end=e=>no(new Error(e));
 im.onload=()=>{URL.revokeObjectURL(u);const W=im.naturalWidth,H=im.naturalHeight,Q=[.88,.8,.7,.6];if(!W||!H)return end('read');if(Math.max(W,H)/Math.min(W,H)>20)return end('ratio');
  const go=(k,q)=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
   c.toBlob(b=>!b?end('encode'):b.size<=IMG_MAX?yes(b):q<Q.length-1?go(k,q+1):k>.2?go(k*.75,0):end('size'),'image/jpeg',Q[q])};go(Math.min(1,1280/Math.max(W,H)),0)};
 im.onerror=()=>{URL.revokeObjectURL(u);end('read')};im.src=u});
let picking=false;const pickImage=async f=>{const er=t=>{$('#pmImH').textContent=t;$('#pmImH').hidden=!t},label=$('#pmImAdd span');if(!f||picking||busy)return;
 if(!/^image\/(jpeg|png)$/i.test(f.type)&&!/\.(jpe?g|png)$/i.test(f.name||''))return er('Use a JPG or PNG image');if(f.size>25*1048576)return er('This image is too big, choose another one');
 picking=true;draw();er('');const was=label.textContent;label.textContent='Preparing the image…';
 try{setImage(await compress(f))}catch(e){er(e.message==='ratio'?'This image is too long or too narrow':'This image can’t be used, choose another one')}label.textContent=was;picking=false;draw()};

/* My Orders */
const ST={review:['Under review','#ffb84d'],active:['Active','#3ddc96'],completed:['Completed','#5ec4f3'],published:['Published','#3ddc96'],approved:['Approved','#5ec4f3'],sending:['Sending','#5ec4f3'],sent:['Sent','#3ddc96'],rejected:['Rejected','#ff7b88'],ended:['Ended','#9aa6b6']};
const card=o=>{const [s,k]=ST[o.state],body=`<b dir="auto">${esc(o.title)}</b>${o.description?`<p dir="auto">${esc(o.description)}</p>`:''}`,run=/active|completed/.test(o.state);
 const left=o.type==='task'?run?`<b>${num(o.done)}</b> / ${num(o.executions)} executions`:`<b>${num(o.executions)}</b> executions`:o.type==='post'?o.post_url?`<button class="lk" type="button" data-a="view" data-k="${o.id}">View the post</button>`:NEWS:o.state==='sent'?`Delivered to <b>${num(o.delivered)}</b> players`:o.state==='approved'?'Waiting to be sent':'All players';
 return `<div class="pm-c pm-o"><div class="pm-ot"><span>#${o.id} · ${T[o.type].n} · ${new Date(o.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</span><span class="pm-st" style="--k:${k}">${s}</span></div>`+
  (o.image_url?`<div class="pm-op"><img src="${esc(o.image_url)}" alt="" loading="lazy"><div>${body}</div></div>`:body)+(o.type==='task'?`<div class="lk">${esc(o.link)}</div>`:o.button_text?`<div class="lk">Button: <bdi>${esc(o.button_text)}</bdi></div>`:'')+
  (run?`<div class="pm-pr"><i style="width:${Math.min(100,o.done/o.executions*100).toFixed(1)}%"></i></div>`:'')+`<div class="pm-m"><span>${left}</span><span>${usd(o.price/1e6)}</span></div>`+
  (o.state==='rejected'?`<div class="pm-re">${o.reason?`Reason: ${esc(o.reason)}<br>`:''}${usd(o.price/1e6)} went back to your balance.</div>`:'')+'</div>'};
const drawOrders=()=>{const none=t=>`<div class="em on" style="--c:#a98bff"><div class="em-i">${S('<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8.500h5M9.500 12.500h5"/>').replace('pm-s','em-s')}</div><b>${t}</b></div>`;
 $('#pmOrd').innerHTML=!orders?failed?none('Could not load your orders. Try again'):circle:orders.length?orders.map(card).join(''):none('No orders yet')};
/* asked for when the tab is opened, then kept 10 min on the phone */
let asking=false;const loadOrders=async()=>{failed=false;const kept=cache.get();orders=kept||orders;drawOrders();if(asking||kept)return;asking=true;
 try{orders=(await srv('promo/orders')).orders;cache.set(orders)}catch(e){failed=true}asking=false;drawOrders()};

const ERR={insufficient_funds:'Not enough USDT',too_many_pending:'You already have 3 orders under review',invalid_link:'Use a full link that starts with https://',invalid_button_link:'Telegram does not accept this button link',
 invalid_button_text:'Add both the button text and its link',invalid_image:'This image can’t be used, choose another one',send_failed:'Could not send your order, nothing was paid. Try again',
 invalid_title:'Check the title',invalid_description:'Check the description',invalid_text:'Check the text',invalid_executions:'Check the number of executions',blocked:''};
const submit=t=>{if(busy||picking&&t==='post')return;const price=priceOf(t),p=t==='post'?'pmP':'pmM';
 const o=t==='task'?{title:val('pmT'),description:val('pmD'),link:val('pmL'),executions:execs()}:{title:val(p+'T'),text:val(p+'X'),button_text:val(p+'B'),button_url:val(p+'L')};o.type=t;
 const q=LRLang.t(t==='task'?`Pay ${usd(price)} for ${num(o.executions)} executions?`:t==='post'?`Pay ${usd(price)} to publish this post in ${NEWS}?`:`Pay ${usd(price)} to send this message to all players?`)+'\n\n'+LRLang.t('The admin reviews your order. If it is rejected, your USDT comes back to you.');
 const go=async()=>{if(busy||hold||picking&&t==='post')return;busy=true;draw();let data=o;
  if(t==='post'){data=new FormData();for(const k in o)data.append(k,o[k]);if(image)data.append('image',image.blob,'post.jpg')} /* the image goes as a file */
  try{const d=await waiting($('.pm-go[data-t2="'+t+'"]'),srv('promo/create',data));orders=cache.get()||orders;if(orders){orders.unshift(d.order);orders.splice(10);cache.keep()}
   (t==='task'?['pmT','pmD','pmL']:['T','X','B','L'].map(k=>p+k)).forEach(i=>$('#'+i).value='');if(t==='task')$('#pmE').value=MIN;if(t==='post')setImage(null);
   try{if(v('6.1'))tg.HapticFeedback.notificationOccurred('success')}catch(_){}busy=false;stored(d);draw();say('Order sent for review');setTab('orders')}
  catch(e){busy=false;stored(e.data||{});draw();if(e.message==='network'||e.message==='server_error'){cache.clear();say('No answer. Look in My Orders before you try again')}else{const m=ERR[e.message];if(m!=='')say(m||'Something went wrong')}pause()}};
 if(v('6.2'))tg.showConfirm(q,y=>{if(y)go()});else if(confirm(q))go()};
const A={news:()=>openUrl(news),tab:b=>setTab(b.dataset.k),type:b=>setType(b.dataset.k),exec:b=>{$('#pmE').value=b.dataset.k;draw()},noimg:()=>setImage(null),dep:()=>{document.activeElement?.blur?.();document.querySelector('#wlDep').click()},pay:b=>submit(b.dataset.t2),view:b=>openUrl(orders.find(o=>o.id===+b.dataset.k).post_url)};
w.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b)});
w.addEventListener('input',e=>{if(e.target.matches('.pm-i'))draw()});
$('#pmImF').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';pickImage(f)});
setType(type);addEventListener('lang',draw); /* the words of the preview */
return {draw,setTab}};
/* opens on the Add tab; what was typed stays until the bot is closed. draw: the balance changed (index.html calls it) */
let page=null;
window.LRPromo={open(app){page=page||make(app);page.setTab('add');page.draw();w.hidden=false;w.offsetHeight;w.classList.add('on')},draw(){if(page)page.draw()}};
})();
