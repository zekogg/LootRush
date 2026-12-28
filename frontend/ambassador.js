/* The Ambassador page: a player posts about Loot Rush, sends the link of the post and gets Gold once the admin approved it. index.html
   loads this file on the first tap on the icon and calls LRAmb.open(app). Limits come from the server, which checks everything again */
(function(){
const w=document.querySelector('#wsAm'),c=document.querySelector('#wsAc');
const css=document.createElement('style');css.textContent=`
#wsAm .ws-dim,#wsAm .ws-grab{display:none}#wsAm .ws-ht{margin-top:8px}
#wsAm .ws-sheet{height:calc(100% - var(--kb,0px));max-height:none;box-sizing:border-box;padding-bottom:calc(28px + env(safe-area-inset-bottom,0px));border:0;border-radius:0;box-shadow:none;transform:translateX(100%)}#wsAm.on .ws-sheet{transform:none}
#wsAm [hidden]{display:none!important}.am-s{fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
.am-hero{display:flex;align-items:center;gap:14px;margin:12px 0 0;padding:14px 16px;border-radius:20px;background:radial-gradient(90% 150% at 12% 40%,rgba(240,70,143,.3),transparent 70%),linear-gradient(180deg,#2c2438,#1e2030);box-shadow:inset 0 0 0 1px rgba(255,143,196,.2)}
.am-hero svg{flex:none;width:62px;height:62px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}.am-hero b{display:block;font:800 17px/1.25 var(--font)}.am-hero span{display:block;margin-top:3px;color:#cfaac4;font:500 12.5px/1.4 var(--font)}
.am-l{margin:18px 2px 8px;color:#dfe6ef;font:800 14px var(--font)}.am-c{padding:14px;border-radius:18px;background:#1f2935;border:1px solid rgba(255,255,255,.05)}
.am-q{display:flex;align-items:center;gap:12px;padding:11px 0}.am-q+.am-q{border-top:1px solid rgba(255,255,255,.06)}.am-q:first-child{padding-top:0}.am-q:last-child{padding-bottom:0}
.am-q i{flex:none;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent)}.am-q i svg{width:19px;height:19px}.am-q div{flex:1;min-width:0}.am-q b{display:block;font:700 13.5px/1.3 var(--font)}.am-q em{color:#ffb84d;font-style:normal;white-space:nowrap}.am-q span{display:block;margin-top:2px;color:var(--hint);font:500 12px/1.4 var(--font)}
.am-tg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.am-tg.t{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:9px}
.am-tg button{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;height:46px;border-radius:14px;background:#18212c;color:#aab5c4;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);font:700 13.5px var(--font);transition:background .15s,box-shadow .15s,color .15s,transform .12s}.am-tg button:active{transform:scale(.97)}.am-tg.t button{gap:min(8px,1.7vw);font-size:min(13.5px,3.5vw)}.am-tg svg{flex:none;width:min(18px,4.6vw);height:18px;color:var(--k)}
.am-tg .on{color:#fff;background:color-mix(in srgb,var(--k) 16%,#18212c);box-shadow:inset 0 0 0 1.5px var(--k)}
.am-h{display:block;margin:16px 2px 7px;color:#cfd8e3;font:700 12.5px var(--font)}.am-h:first-child{margin-top:0}
.am-i{display:block;box-sizing:border-box;width:100%;height:46px;padding:0 13px;border:1px solid #2c3747;border-radius:14px;outline:0;background:#0f141b;color:#fff;font:600 14px var(--font);-webkit-appearance:none;appearance:none;transition:border-color .15s}.am-i::placeholder{color:#5d6a7c}.am-i:focus{border-color:#f0468f}
.am-n{margin:6px 2px 0;color:var(--hint);font:500 11.5px/1.4 var(--font)}.am-n.er{color:#ff8e98}
.am-rw{display:flex;align-items:center;gap:11px;margin-top:14px;padding:11px 13px;border-radius:14px;background:#18212c}.am-rw .goldCoin{flex:none;width:34px;height:34px}.am-rw div{flex:1;min-width:0}.am-rw small{display:block;color:var(--hint);font:600 11.5px/1.35 var(--font)}.am-rw b{display:block;margin:1px 0;color:#ffcf4a;font:800 16px var(--font);font-variant-numeric:tabular-nums}
.ws-btn.am-go{margin-top:13px;background:linear-gradient(180deg,#ff7fba,#e02f7d);box-shadow:0 4px 0 #951a52,inset 0 1px 0 rgba(255,255,255,.4);font-variant-numeric:tabular-nums}.ws-btn.am-go:active{transform:translateY(3px);box-shadow:0 1px 0 #951a52,inset 0 1px 0 rgba(255,255,255,.4)}
.am-o{display:flex;align-items:center;gap:11px;padding:11px 0}.am-r+.am-r{border-top:1px solid rgba(255,255,255,.06)}.am-r:first-child .am-o{padding-top:0}.am-r:last-child>:last-child{padding-bottom:0}
.am-o>i{flex:none;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;color:#fff;background:var(--k)}.am-o>i svg{width:18px;height:18px}.am-o button{flex:1;min-width:0;text-align:left}.am-o button b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font:700 13.5px var(--font)}.am-o button span{display:block;margin-top:2px;color:var(--hint);font:600 11.5px var(--font)}
.am-st{flex:none;display:flex;align-items:center;gap:5px;padding:5px 10px;border-radius:10px;color:var(--k);background:color-mix(in srgb,var(--k) 14%,transparent);font:800 11.5px var(--font);font-variant-numeric:tabular-nums}.am-st .goldCoin{width:14px;height:14px}
.am-e .spin{margin:8px auto}.am-e{color:var(--hint);text-align:center;font:500 12.5px var(--font)}.am-re{margin:-3px 0 0;padding-bottom:11px}.am-re p{margin:0;padding:8px 11px;border-radius:12px;background:rgba(255,90,106,.09);color:#ffb0b7;font:500 12px/1.45 var(--font);overflow-wrap:anywhere}
#wsAc .vb-h svg{width:60px;height:60px;margin-bottom:2px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}#wsAc .vb-h::before{content:none}#wsAc .vb-l{margin-top:12px}#wsAc .vb-l b{min-width:0;overflow-wrap:anywhere;text-align:right}#wsAc .vb-l b.lk{color:#7fc4ff}#wsAc .vb-l b.ok{color:#3ddc96}
.am-g{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:14px}.am-g .ws-btn{margin-top:0}.am-g .no{color:#d5deea;background:#273242;box-shadow:0 4px 0 #111923,inset 0 1px 0 rgba(255,255,255,.08)}`;
document.head.appendChild(css);

const S=d=>`<svg viewBox="0 0 24 24" class="am-s" aria-hidden="true">${d}</svg>`,F=d=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`,ART='<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#amArt"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n).toLocaleString('en-US');
const P={telegram:{n:'Telegram',k:'#4cb6ff',ph:'https://t.me/YourChannel/123',ic:F('<path d="M21.7 3.3 2.8 10.7c-1 .4-1 1.3.1 1.7l4.7 1.5 1.8 5.6c.3.8 1 .9 1.6.3l2.6-2.5 4.9 3.6c.8.5 1.6.2 1.8-.8L23 4.4c.3-1.1-.5-1.5-1.3-1.1zM9.2 13.6 18 7.6l-7 6.9-.4 3.3z"/>')},
 x:{n:'X',k:'#e7ecf3',ph:'https://x.com/yourname/status/123',ic:F('<path d="M17.7 3.5h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.2-5.6 6.2H2.1l7.3-8.3L1.8 3.5h6.4l4.4 5.7zm-1.1 16.2h1.7L7.3 5.2H5.5z"/>')},
 youtube:{n:'YouTube',k:'#ff5a5f',ph:'https://youtu.be/abc123',ic:F('<path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.7 12 4.7 12 4.7s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2C1 8.9 1 12 1 12s0 3.1.5 4.8a2.8 2.8 0 0 0 2 2c1.7.5 8.5.5 8.5.5s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2C23 15.1 23 12 23 12s0-3.1-.5-4.8zM9.8 15.3V8.7l5.7 3.3z"/>')}};
const KIND={post:['Post',S('<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M9.5 11.5h6M9.5 15.5h6"/>')],video:['Video',S('<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>')]};
/* app: srv (the signed request), cache (Section Cache of My Requests), say (a toast), link (opens a link), now() (the server's time), conf (the limits) */
const make=({srv,waiting,circle,cache,say,link:openUrl,conf,now})=>{
/* list: null = not loaded yet; next: when the player can send again */
let kind='post',plat='telegram',list=null,failed=false,next=0,found=null,busy=false;
const q=(k,ic,b,t)=>`<div class="am-q"><i style="--k:${k}">${S(ic)}</i><div><b>${b}</b><span>${t}</span></div></div>`,range=`${num(conf.min)} – ${num(conf.max)}`;
w.querySelector('.am-in').innerHTML=`<div class="am-hero">${ART}<div><b>Share Loot Rush, earn Gold</b><span>Post about the bot on your channel and get paid for it</span></div></div>
<div class="am-l">Requirements</div><div class="am-c">
${q('#ff8fc4','<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5c.5-3.7 2.9-5.5 6.2-5.5s5.7 1.8 6.2 5.5"/><path d="M16 5.3a3.4 3.4 0 0 1 0 6.4M18.5 14.7c1.5.8 2.5 2.4 2.7 4.8"/>',`More than ${num(conf.members)} members in the channel`,'Your own channel, or one that posts for you')}
${q('#5ec4f3','<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5"/><path d="M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>','Your invite link in the post','This account’s link, from the Friends section')}
${q('#ffb84d','<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',`The post must be live for at least <em>${conf.min_hours} hours</em> before submission`,`Posts older than ${conf.max_days} days are not accepted`)}
${q('#3ddc96','<path d="M12 3.2 5 5.8v5.4c0 4.4 3 7.9 7 9.3 4-1.4 7-4.9 7-9.3V5.8z"/><path d="m9 11.8 2.2 2.2 4-4.2"/>','Keep your post up','Deleted posts are not paid')}</div>
<div class="am-l">Send your post</div><div class="am-c"><span class="am-h">Type</span><div class="am-tg k">${Object.keys(KIND).map(k=>`<button type="button" data-a="kind" data-k="${k}" style="--k:#ff8fc4">${KIND[k][1]}${KIND[k][0]}</button>`).join('')}</div>
<span class="am-h">Platform</span><div class="am-tg t" style="margin-top:0">${Object.keys(P).map(k=>`<button type="button" data-a="plat" data-k="${k}" style="--k:${P[k].k}">${P[k].ic}${P[k].n}</button>`).join('')}</div>
<label class="am-h" for="amL">Link</label><input class="am-i" id="amL" maxlength="256" autocomplete="off" inputmode="url" autocapitalize="off" spellcheck="false"><p class="am-n" id="amN" role="status"></p>
<div class="am-rw"><span class="goldCoin"></span><div><small>Reward</small><b>${range} Gold</b><small>Depends on how well your post does</small></div></div>
<button class="ws-btn am-go" type="button" data-a="send"></button></div>
<div class="am-l">My Requests</div><div id="amR"></div>`;
const $=s=>w.querySelector(s);
const RX={telegram:/^https:\/\/(t|telegram)\.me\/(s\/)?[a-z]\w{3,31}\/\d+\/?(\?.*)?$/i,x:/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/\w{1,15}\/status\/\d+/i,youtube:/^https:\/\/((www\.|m\.)?youtube\.com\/(watch\?|shorts\/|live\/)|youtu\.be\/)\S+/i};
const pad=n=>String(n).padStart(2,'0');
/* why: what is wrong with the post, in red under its link until the link or the platform changes, or it is sent again */
let why='';const POST=/^(invalid_link|not_a_channel|post_not_found|few_members|no_invite|too_new|too_old|already_sent|channel_wait)$/;
/* a post that cannot be sent: the button counts 5 s down before the next try */
let hold=0;const pause=async()=>{if(hold)return;for(hold=5;hold;hold--){draw();await new Promise(r=>setTimeout(r,1000))}draw()};
const draw=()=>{const l=$('#amL').value.trim(),ok=RX[plat].test(l),left=Math.max(0,next-now()),b=$('.am-go');
 w.querySelectorAll('.am-tg button').forEach(e=>{const on=e.dataset.k===(e.dataset.a==='kind'?kind:plat);e.classList.toggle('on',on);e.setAttribute('aria-pressed',on)});
 $('#amL').placeholder=P[plat].ph;$('#amN').textContent=l&&!ok?`This is not a link of a ${P[plat].n} post`:why||(plat==='telegram'?'Public channels only':'The full link of your post');$('#amN').classList.toggle('er',!!l&&!ok||!!why);
 const s=Math.ceil(left/1000);b.disabled=!ok||busy||left>0||hold>0;b.textContent=hold&&!left?hold:left?`Next request in ${pad(Math.floor(s/3600))}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`:'Submit Request'};
const card=r=>{const [t,k]=r.status==='paid'?[`<span class="goldCoin"></span>Paid ${num(r.gold)}`,'#3ddc96']:r.status==='rejected'?['Rejected','#ff7b88']:['In Review','#ffb84d'];
 return `<div class="am-r"><div class="am-o"><i style="--k:${r.platform==='x'?'#0f141b':r.platform==='youtube'?'#e5383d':'#2a9df0'}">${P[r.platform].ic}</i><button type="button" data-a="view" data-k="${r.id}"><b>${esc(r.link.replace(/^https:\/\/(www\.)?/,''))}</b><span>${KIND[r.kind][0]} · ${new Date(r.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</span></button><span class="am-st" style="--k:${k}">${t}</span></div>${r.status==='rejected'?`<div class="am-re"><p>${r.reason?'Reason: '+esc(r.reason):'No reason was given'}</p></div>`:''}</div>`};
const drawList=()=>{$('#amR').innerHTML=list&&list.length?`<div class="am-c">${list.map(card).join('')}</div>`:`<div class="am-c am-e">${list?'No requests yet':failed?'Could not load your requests':circle}</div>`};
const take=d=>{list=d.requests;next=d.next_at;drawList();draw()};
/* asked for when the page is opened, then kept 10 min on the phone */
const load=async()=>{const kept=cache.get();if(kept)return take(kept);failed=false;drawList();try{const d=await srv('ambassador');cache.set(d);take(d)}catch(_){failed=true;drawList()}};
const row=(a,b,x='')=>`<div><span>${a}</span><b class="${x}">${b}</b></div>`,span=ms=>{const m=Math.ceil(ms/6e4),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h?h+'h '+m%60+'m':m+'m'};
const ask=()=>{const f=found;c.querySelector('.vb-l').innerHTML=row('Type',KIND[f.kind][0])+row('Platform',P[f.platform].n)+(f.channel?row('Channel','<bdi>'+esc(f.channel)+'</bdi>'):'')+(f.members?row('Members',num(f.members)):'')+row('Link',esc(f.link.replace('https://','')),'lk')+(f.posted?row('Posted',span(now()-f.posted)+' ago'):'')+(f.invite?row('Your invite link','✓ Found','ok'):row('Your invite link','Checked by the admin'))+row('Reward',range+' Gold');
 c.hidden=false;c.offsetHeight;c.classList.add('on')};
/* what the server says when it refuses a post */
const ERR=(e,d)=>({network:'No connection. Please try again',try_later:'Telegram did not answer. Please try again',invalid_link:`This is not a link of a ${P[plat].n} post`,not_a_channel:'Send a post of a public channel',post_not_found:'This post was not found',
 few_members:`Your channel needs more than ${num(conf.members)} members`,no_invite:'This account’s invite link is not in the post',too_new:`You can submit it in ${span(d.wait_ms)}`,too_old:`This post is older than ${conf.max_days} days`,
 already_sent:'This post was already sent',channel_wait:`This channel can send again in ${span(d.channel_at-now())}`,wait:'You have to wait for the timer'}[e]||'Something went wrong');
const no=e=>{const d=e.data||{};if(/^(network|server_error)$/.test(e.message))cache.clear();if(d.next_at){next=d.next_at;cache.clear();load()}if(POST.test(e.message))why=ERR(e.message,d);else if(e.message!=='blocked')say(ERR(e.message,d));pause()};
/* a link of another platform chooses that platform */
w.addEventListener('input',()=>{const l=$('#amL').value.trim();plat=Object.keys(RX).find(k=>RX[k].test(l))||plat;why='';draw()});
w.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,k=b.dataset.k;if(a==='kind')kind=k;if(a==='plat'&&plat!==k){plat=k;why=''}if(a==='view')return openUrl(list.find(r=>r.id===+k).link);
 if(a==='send'){if(busy)return;busy=true;why='';draw();try{found=(await waiting(b,srv('ambassador/check',{kind,platform:plat,link:$('#amL').value.trim()}))).post;ask()}catch(x){no(x)}busy=false}draw()});
const ok=c.querySelector('.am-ok');ok.addEventListener('click',async()=>{if(ok.disabled)return;ok.disabled=true;
 try{const d=await waiting(ok,srv('ambassador/send',{kind:found.kind,platform:found.platform,link:found.link}));cache.set(d);take(d);$('#amL').value='';draw();say('Sent for review')}catch(e){no(e);draw()}
 c.querySelector('.ws-x').click();ok.disabled=false});
setInterval(()=>{if(w.classList.contains('on')&&next>now()-1500)draw()},1000);
return {open(){draw();drawList();w.querySelector('.ws-sheet').scrollTop=0;w.hidden=false;w.offsetHeight;w.classList.add('on');load()}}};
let page=null;window.LRAmb={open(app){page=page||make(app);page.open()}};
})();
