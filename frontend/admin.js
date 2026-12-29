/* Admin panel: styles, screens and code. index.html loads this file only when the admin opens the panel; the empty pages #wsAd (panel)
   and #wsAb (Broadcast) and the task editor sheet #wsAt are added there, for the admin only, so Telegram's Back closes them like every sheet.
   api() below asks the server, which checks on every request that it is the admin (hiding the button protects nothing). */
(function(){
const $=s=>document.querySelector(s),tg=window.Telegram&&window.Telegram.WebApp;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>Math.round(+n||0).toLocaleString('en-US');
const val=id=>$('#'+id).value.trim(),set=(id,t)=>{$('#'+id).textContent=t},show=(id,on)=>{$('#'+id).hidden=!on};
const day=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const BOT='https://t.me/Loot_RushBot/play',TRK=BOT+'?startapp=trk_';

/* ---------- styles (all classes prefixed ad-) ---------- */
const css=document.createElement('style');css.textContent=`
.ad .ws-sheet{padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
/* panel and Broadcast are full pages, not sheets: they cover the whole app and slide in from the right */
.ad.pg .ws-dim,.ad.pg .ws-grab{display:none}.ad.pg .ws-ht{margin-top:8px}
.ad.pg .ws-sheet{height:calc(100% - var(--kb,0px));max-height:none;box-sizing:border-box;border:0;border-radius:0;box-shadow:none;transform:translateX(100%)}.ad.pg.on .ws-sheet{transform:none}
#wsAd .ws-sheet{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
#wsAd.ad-hm .ws-sheet{padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
/* home: the search and one icon for each section; a section opens alone, its icon and name in the bar, .ad-gd in the bar goes back home */
.ad .ws-ht i{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}.ad .ws-ht i svg{width:15px;height:15px}
.ad-gd{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#273242;color:#aab5c4;transition:transform .12s}.ad-gd:active{transform:scale(.92)}.ad .ad-gd svg{width:16px;height:16px;fill:currentColor;stroke:none}
#adHome .ad-f{margin-top:12px}#adHome .ad-f>*{height:46px}
.ah-l{margin:20px 4px 9px;color:var(--hint);font:800 12px var(--font);letter-spacing:.05em;text-transform:uppercase}
.ah-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ah-g.w{grid-template-columns:repeat(2,minmax(0,1fr))}
.ah-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:106px;padding:12px 6px;border-radius:18px;background:linear-gradient(180deg,#232f3d,#1d2733);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055),0 3px 0 #111923;color:#fff;text-align:center;font:700 12.5px/1.25 var(--font);transition:transform .1s,box-shadow .1s}.ah-t:active{transform:translateY(2px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055),0 1px 0 #111923}
.ah-t span{display:flex;align-items:center;min-height:31px}.ah-t i{position:relative;flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 28%,transparent)}.ah-t i svg{width:22px;height:22px}
.ah-t em{position:absolute;top:-7px;right:-8px;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border-radius:10px;background:#ff3b4e;color:#fff;font:800 11.5px/20px var(--font);font-variant-numeric:tabular-nums;box-shadow:0 0 0 2.5px #202b38}
.w .ah-t{flex-direction:row;justify-content:flex-start;gap:12px;min-height:66px;padding:10px 12px;text-align:left;font-size:13.5px}.w .ah-t span{min-height:0}
@media(max-height:680px){.ah-l{margin:13px 4px 7px}.ah-g{gap:8px}.ah-t{min-height:88px;gap:6px;padding:8px 4px;font-size:11.5px}.ah-t i{width:36px;height:36px;border-radius:12px}.ah-t i svg{width:19px;height:19px}.w .ah-t{min-height:52px;padding:7px 10px;font-size:12.5px;gap:9px}}
.ad-c{margin-top:12px;padding:14px;border-radius:18px;background:#1f2935}
.ad-h{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:800 15.5px var(--font)}
.ad-h i{flex:none;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 26%,transparent)}.ad-h svg{width:17px;height:17px}
.ad svg{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ad-c>.ad-l:first-child,.ad-c>.ad-b:first-child{margin-top:0!important}.ad-l{display:block;margin:12px 2px 6px;color:var(--hint);font:700 11.5px var(--font);letter-spacing:.02em}.ad-g .ad-l{margin-top:0}
.ad-i{display:block;box-sizing:border-box;width:100%;height:44px;padding:0 12px;border:1px solid #2c3747;border-radius:13px;outline:0;background:#0f141b;color:#fff;font:600 14px var(--font);-webkit-appearance:none;appearance:none;transition:border-color .15s}
.ad-i::placeholder{color:#5d6a7c}.ad-i:focus{border-color:#2f88e6}
/* currency: the field itself drops down, its list joined under it and floating over what follows (nothing moves) */
.ad-dd{position:relative}.ad-dd.open{z-index:4}.ad-dd .ad-i,.ad-dl button{display:flex;align-items:center;gap:8px;text-align:left}.ad-dd .goldCoin,.ad-dd .usdtCoin{flex:none;width:20px;height:20px}
.ad-dd svg{flex:none;margin-left:auto;width:16px;height:16px;stroke-width:2.6;color:#9aa6b6;transition:transform .2s}.ad-dd.open .ad-i svg{transform:rotate(180deg)}
.ad-dd.open .ad-i{border-color:#2f88e6;border-bottom-color:transparent;border-radius:13px 13px 0 0}
.ad-dl{position:absolute;left:0;right:0;top:calc(100% - 1px);padding:0 5px 5px;border:1px solid #2f88e6;border-top:0;border-radius:0 0 13px 13px;background:#0f141b;box-shadow:0 14px 26px rgba(0,0,0,.5);opacity:0;visibility:hidden;clip-path:inset(0 -30px 100% -30px);transition:clip-path .2s cubic-bezier(.2,.8,.2,1),opacity .12s,visibility .2s}.ad-dd.open .ad-dl{opacity:1;visibility:visible;clip-path:inset(0 -30px -40px -30px)}
.ad-dl button{width:100%;height:42px;padding:0 7px;border-radius:9px;color:#cfd8e3;font:600 14px var(--font)}.ad-dl button:active{background:#1a2330}.ad-dl [aria-selected="true"]{background:rgba(47,136,230,.18);color:#fff}.ad-dl svg{opacity:0;color:#5cb2f9;stroke-width:3}.ad-dl [aria-selected="true"] svg{opacity:1}
.ad-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:12px}.ad-g>div{align-self:end}.ad-f{display:flex;gap:9px;align-items:center}.ad-f>.ad-i{flex:1;min-width:0}
.ad-b{display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;width:100%;min-height:42px;margin-top:12px;padding:0 14px;border-radius:13px;color:#fff;font:800 14px var(--font);background:linear-gradient(180deg,#5cb2f9,#2f88e6);box-shadow:0 3px 0 #1c5fa8,inset 0 1px 0 rgba(255,255,255,.4);transition:transform .1s,box-shadow .1s}
.ad-b:active{transform:translateY(2px);box-shadow:0 1px 0 #1c5fa8}.ad-b:disabled{filter:saturate(.55);opacity:.5;pointer-events:none}
.ad-b.o{color:#d5deea;background:#273242;box-shadow:0 3px 0 #111923,inset 0 1px 0 rgba(255,255,255,.08)}.ad-b.o:active{box-shadow:0 1px 0 #111923}
.ad-b.r{background:linear-gradient(180deg,#ff7b88,#e0364a);box-shadow:0 3px 0 #97202f,inset 0 1px 0 rgba(255,255,255,.35)}.ad-b.r:active{box-shadow:0 1px 0 #97202f}
.ad-b.g{background:linear-gradient(180deg,#3ddc96,#14a466);box-shadow:0 3px 0 #0c7046,inset 0 1px 0 rgba(255,255,255,.42)}.ad-b.g:active{box-shadow:0 1px 0 #0c7046}
.ad-f>.ad-b,.ad-g>.ad-b{margin-top:0}.ad-f>.ad-b{flex:none;width:auto}
.ad-nm{font:800 16px var(--font);overflow-wrap:anywhere}
.ad-s{margin-top:10px;padding:12px;border-radius:15px;background:#18212c;border:1px solid rgba(255,255,255,.05)}.ad-nm+.ad-s{padding-top:5px;padding-bottom:5px}
.ad-s h3{display:flex;align-items:center;gap:7px;margin:0 0 6px;font:800 13.5px var(--font);color:var(--c)}.ad-s h3::before{content:"";width:4px;height:14px;border-radius:2px;background:var(--c)}.ad-s h3+.ad-l{margin-top:8px}.ad-s>div>.ad-r:last-child{border-bottom:0}.ad-s .ad-b+div{margin-top:12px}
.ad-r{display:flex;justify-content:space-between;gap:10px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.06);font:600 12.5px var(--font)}.ad-r:last-child{border-bottom:0}
.ad-r span:first-child{color:var(--hint)}.ad-r span:last-child{min-width:0;text-align:right;font-weight:700;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.ad .ad-u{color:#7fc4ff;text-decoration:underline;cursor:pointer}.ad .ad-ok{color:#3ddc96}.ad .ad-no{color:#ff7b88}.ad .ad-wt{color:#ffb84d}
.ad-n{margin:0;color:var(--hint);font:500 12.5px/1.45 var(--font)}.ad-n+.ad-n,.ad-b+.ad-n,.ad-p .ad-n{margin-top:8px}.ad-e{padding:10px 0 4px;text-align:center}
.ad-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:#141c26}.ad-tabs button{flex:1;height:32px;border-radius:10px;color:var(--hint);font:700 12.5px var(--font);transition:background .15s,color .15s}.ad-tabs .on{background:#2f88e6;color:#fff}
.ad-list{margin-top:12px}.ad-tabs+.ad-list{margin-top:10px}
.ad-t{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:9px 10px;border-radius:14px;background:#18212c;border:1px solid rgba(255,255,255,.05);text-align:left}.ad-t+.ad-t,.ad-p+.ad-p{margin-top:8px}
.ad-t>div{flex:1;min-width:0}.ad-t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 13.5px var(--font)}.ad-t div span{display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--hint);font:600 11px var(--font)}
#adS-links span+span{white-space:normal;line-height:1.4}.ad-t>img,.ad-t>i{flex:none;width:36px;height:36px;border-radius:11px;object-fit:cover;background:#273242;display:grid;place-items:center;color:#7f8da0}.ad-t>i svg{width:18px;height:18px}
.ad-t>.ad-a{display:flex;gap:6px;flex:none}.ad-a button,.ad-del{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#273242;color:#aab5c4;transition:transform .12s}.ad-a button:active,.ad-del:active{transform:scale(.9)}.ad-a svg,.ad-del svg{width:16px;height:16px}.ad-a .on{color:#ffcf4a;background:rgba(255,207,74,.14)}.ad-a .x,.ad-del{color:#ff7b88;background:rgba(255,90,106,.12)}
.ad-del{flex:none;width:44px;height:44px;border-radius:13px}
.ad-p{padding:11px 12px 12px;border-radius:14px;background:#18212c;border:1px solid rgba(255,255,255,.05)}.ad-ph{display:flex;justify-content:space-between;gap:8px;color:var(--hint);font:600 11px var(--font)}.ad-ph span:last-child{text-align:right}
.ad-p b.t{display:block;margin-top:7px;font:800 14px/1.3 var(--font);overflow-wrap:anywhere}.ad-p p{margin:3px 0 0;color:#aab5c4;font:500 12.5px/1.4 var(--font);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ad-ln{display:block;margin-top:6px;color:#7fc4ff;font:600 12px/1.4 var(--font);overflow-wrap:anywhere;text-align:left}.ad-m{margin-top:7px;color:var(--hint);font:600 11.5px var(--font)}.ad-m b{color:#fff}.ad-im{display:block;max-width:100%;max-height:150px;margin-top:8px;border-radius:10px}
.ad-gp{cursor:pointer}.ad-gp .ad-p{margin-top:12px;padding:11px 0 0;border:0;border-top:1px solid rgba(255,255,255,.09);border-radius:0;background:none;cursor:auto}.ad-gp .ad-fo .t{flex:1;min-width:0;margin:0}.ad-gp>.ad-u{margin-top:5px;font:600 12px var(--font)}.ad-gp .spin{margin:12px auto 2px}
.ad-am{margin-top:8px;padding:1px 10px;border-radius:11px;background:#141c26}.ad-am .ad-r{padding:7px 0}.ad-p .ad-g{margin-top:11px}.ad-p .ad-i{margin-top:11px}.ad-p .ad-b{min-height:38px;font-size:13px}
.ad-up{display:flex;align-items:center;gap:10px}.ad-pv{flex:none;width:56px;height:56px;border-radius:16px;border:1.5px dashed #3a4658;box-sizing:border-box;background:center/cover no-repeat;display:grid;place-items:center;color:#5d6a7c}.ad-pv svg{width:22px;height:22px}.ad-pv.has{border-style:solid}.ad-pv.has svg{display:none}.ad-up .ad-b{margin-top:0;cursor:pointer}
.ad-bb{padding:10px;border-radius:14px;background:#18212c;margin-bottom:9px}.ad-bb>.ad-i{margin-top:8px}
.ad-add{height:36px;padding:0 15px;border-radius:18px;background:#273242;color:#d5deea;font:700 13px var(--font)}.ad-add:active{transform:scale(.97)}
.ad-ck{display:flex;align-items:center;gap:9px;margin-top:14px;font:600 13px var(--font);cursor:pointer}.ad-ck input{width:20px;height:20px;margin:0;accent-color:#2f88e6}
.ad-bar{height:6px;margin:2px 0 6px;border-radius:3px;background:#2a3544;overflow:hidden}.ad-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#3dc9ff,#1463ff)}
.ad-top{position:absolute;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(180deg,#5cb2f9,#2f88e6);box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.4);opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .2s,transform .2s,visibility .2s}.ws.on .ad-top.on{opacity:1;visibility:visible;transform:none}.ad-top svg{width:21px;height:21px;stroke-width:2.8}
.ad-toast{position:absolute;left:50%;top:14px;z-index:720;max-width:calc(100% - 32px);box-sizing:border-box;padding:11px 16px;border-radius:15px;background:#2a3646;box-shadow:0 10px 28px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.09);color:#fff;font:700 13px/1.35 var(--font);text-align:center;width:max-content;pointer-events:none;opacity:0;transform:translate(-50%,-14px);transition:opacity .2s,transform .25s}.ad-toast.on{opacity:1;transform:translate(-50%,0)}
/* Statistics: the coins inside a row, and the chart of the new players */
#adS-stats .ad-r b{color:#fff;font-weight:800}#adS-stats .ad-r .usdtCoin,#adS-stats .ad-r .goldCoin{display:inline-block;width:16px;height:16px;margin-right:5px;vertical-align:-3px}#adS-stats .ad-s+.ad-n{margin-top:10px}#adSt{text-align:center;font-size:12px}
.ad-gh{display:flex;justify-content:space-between;gap:10px;padding:10px 2px 4px;font:600 12.5px var(--font);color:var(--hint)}.ad-gh b{color:#fff;font-weight:800;font-variant-numeric:tabular-nums}.ad .ad-gh b.up{color:#3ddc96}.ad-gh b.z{color:#9aa6b6}.ad-tr{font-style:normal;white-space:nowrap}.ad-tr svg{display:inline-block;width:10px;height:10px;margin-right:3px;fill:#3ddc96;stroke:none;vertical-align:-.5px}
.ad-gr{display:block;width:100%;height:auto;cursor:pointer;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ad-gx{display:flex;justify-content:space-between;padding:4px 2px 2px;font:600 11px var(--font);color:var(--hint);font-variant-numeric:tabular-nums}.ad-gx span{width:34px;margin:0 -9px;text-align:center}.ad-gx .on{color:#fff}
/* linked accounts: the fold inside Find User, and one account = name, ID, status, button */
.ad-fo{display:flex;align-items:center;width:100%;padding:0;color:#fff;text-align:left}.ad-fo h3{flex:1;margin:0}.ad-fo h3 span{margin:0 -7px}.ad-fo svg{flex:none;width:18px;height:18px;stroke-width:2.6;color:#9aa6b6;transition:transform .2s}.ad-fo[aria-expanded="true"] svg{transform:rotate(180deg)}.ad-fo:disabled svg{opacity:0}
.ad-s .ad-t{background:#1f2935}.ad-t.ad-lk div span{white-space:normal;line-height:1.4}.ad-lk>div:first-child>.ad-u{display:inline-block;margin-top:3px;font:600 11.5px var(--font)}.ad-lk>div .ad-u,.ad-lk em{font-style:normal}.ad-lk>div>span .ad-u{display:inline;margin:0;font:inherit}
.ad-t>.ad-ls{flex:none;display:flex;flex-direction:column;align-items:stretch;gap:6px;width:82px}.ad-ls i{height:20px;border-radius:10px;font:800 11px/20px var(--font);text-align:center;color:var(--k);background:color-mix(in srgb,var(--k) 15%,transparent)}
.ad-ls button{height:30px;border-radius:10px;background:#2f3d50;color:#e6edf6;font:700 12px var(--font)}.ad-ls button:active{transform:scale(.96)}
.ad [hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.ad-toast,.ad-top,.ad-fo svg{transition:none}}`;document.head.appendChild(css);

/* ---------- small helpers ---------- */
const P={stats:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',ban:'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',tasks:'<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
 promo:'<path d="M3.5 11.5V5A1.5 1.5 0 0 1 5 3.5h6.5L20.5 12a1.8 1.8 0 0 1 0 2.5l-6 6a1.8 1.8 0 0 1-2.5 0z"/><circle cx="8" cy="8" r="1.2"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 amb:'<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.8 5 2.8-1.5-7.5"/>',wd:'<path d="M12 20V8M6.5 13.5 12 8l5.5 5.5M5 4h14"/>',orders:'<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',cast:'<path d="M4 10v4a1 1 0 0 0 1 1h3l8 4.5v-15L8 9H5a1 1 0 0 0-1 1z"/><path d="M19.5 9.5a4 4 0 0 1 0 5"/>',
 phone:'<rect x="3.5" y="5.5" width="9" height="15" rx="2.2"/><path d="M8 17.5h.01M14.5 3.5h3.800a2.200 2.200 0 0 1 2.200 2.200v10.600a2.200 2.200 0 0 1-2.200 2.200h-2.300"/>',
 pin:'<path d="M12 16v5M8 3.5h8l-1 6 3 3.5v3H6v-3l3-3.5z"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.6"/><path d="M15.5 8.5V6.6A2.6 2.6 0 0 0 12.9 4H6.6A2.6 2.6 0 0 0 4 6.6v6.3a2.6 2.6 0 0 0 2.6 2.6h1.9"/>',
 img:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2.5 4 3.5"/>',up:'<path d="M12 20V4M5 11l7-7 7 7"/>',ads:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.9-1.6-1.2-2.8-1.2-1.6 0-2.7.8-2.7 2s1.1 1.7 2.7 2 2.8.8 2.8 2-1.2 2-2.8 2c-1.3 0-2.3-.4-2.9-1.3M12 6.3v11.4"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const head=(k,c,t)=>`<h2 class="ad-h" style="--c:${c}"><i>${ic(k)}</i>${t}</h2>`;
const btn=(a,t,c='',x='')=>`<button class="ad-b ${c}" type="button" data-a="${a}" ${x}>${t}</button>`;
const inp=(id,ph='',x='')=>`<input class="ad-i" id="${id}" placeholder="${ph}" autocomplete="off" ${x}>`;
const lab=(t,id)=>`<label class="ad-l" for="${id}">${t}</label>`;
const row=(l,v,c='')=>`<div class="ad-r"><span>${l}</span><span class="${c}">${v}</span></div>`;
const none=t=>`<p class="ad-n ad-e">${t}</p>`;
const NUM='inputmode="numeric"',DEC='inputmode="decimal"';
const toastEl=document.createElement('div');toastEl.className='ad-toast';toastEl.setAttribute('role','status');$('#phone').appendChild(toastEl);let toastT;
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),4000)};
/* the circle (index.html) in the middle of a button until its work is done; no second tap meanwhile. now: the button being tapped, so what is
   done after a question turns on that button too */
let now=null;const on1=(b,work)=>{const show=b&&b.matches('.ad-b:not([data-a=list]),[data-k=cast],.ad-a button,.ad-ls button');if(b)b._busy=(b._busy||0)+1;if(show)b.classList.add('bz');
 return Promise.resolve().then(()=>{now=b;return work(b)}).finally(()=>{if(b&&!--b._busy&&show)b.classList.remove('bz')})};
const ask=(t,yes,b=now)=>{const go=()=>on1(b,yes).catch(fail);if(tg&&tg.showConfirm&&tg.isVersionAtLeast&&tg.isVersionAtLeast('6.2'))tg.showConfirm(t,ok=>{if(ok)go()});else if(confirm(t))go()};
const openLink=u=>{if(!/^https:\/\//i.test(u||''))return;if(/^https:\/\/(t|telegram)\.me\//i.test(u)&&tg&&tg.openTelegramLink)tg.openTelegramLink(u);else if(tg&&tg.openLink)tg.openLink(u);else window.open(u,'_blank')};
const openWs=w=>{w.querySelector('.ws-sheet').scrollTop=0;w.hidden=false;w.offsetHeight;w.classList.add('on')},closeWs=w=>w.querySelector('[data-ws-close]').click();
const name=u=>u.username?'@'+u.username:u.first_name||'Player '+u.telegram_id,who=u=>esc(name(u));
/* USDT travels in millionths */
const u6=n=>(n/1e6).toFixed(6).replace(/\.?0+$/,''),to6=t=>{const n=Number(t.replace(',','.'));return t&&n>=0?Math.round(n*1e6):NaN},usdt=n=>u6(n)+' USDT';

const D=864e5;
/* the one door to the server: api(path,body) → Promise. srv and copyText are the app's own, handed over by index.html */
/* list: what a list got is kept in memory for a minute, so Show, Hide and the tabs ask nothing meanwhile. api: everything else; an action
   (whatever is not in READS) empties what is kept, so the lists are read again at once */
let srv,copyText,circle='',kept={};const READS=/^(user\/find|linked\/(find|check)|broadcast\/(status|history|prepare|preview))$/;
const list=async(path,body={})=>{const k=path+JSON.stringify(body),box=kept,old=box[k],age=old?Date.now()-old.at:-1;if(age>=0&&age<6e4)return old.d;
 const d=await srv('admin/'+path,body);if(box===kept)box[k]={at:Date.now(),d};return d};
const api=async(path,body={})=>{if(READS.test(path))return srv('admin/'+path,body);kept={};try{return await srv('admin/'+path,body)}finally{kept={}}};
const ERR={network:'No connection. Try again',user_not_found:'User not found',invalid_id:'Enter a valid Telegram ID',own_account:'This is your own account',invalid_amount:'Invalid amount',invalid_days:'Enter 1 to 365 days',
 same_account:'Enter two different accounts',already_linked:'These accounts are already linked',not_linked:'This account is not linked',try_again:'Something changed. Try again',
 invalid_task:'Enter a task name',invalid_link:'The link must start with https://',invalid_reward:'Enter a valid reward',invalid_limit:'Enter a valid limit',invalid_image:'This image cannot be used',task_not_found:'This task was deleted',
 invalid_code:'Code: letters, numbers, - and _ only',code_exists:'Code already exists',code_not_found:'This code was deleted',link_exists:'A link with this name already exists',link_not_found:'This link was deleted',
 no_message:'Reply /broadcast to your message in the bot first',running:'Pause the broadcast first',active:'A broadcast is already running',preview_needed:'Send a preview first',start_expired:'Took too long: tap Start again',no_users:'No users to send to',
 not_running:'The broadcast is not running',not_active:'No broadcast to control',already_running:'It is already running',invalid_buttons:'At most 3 buttons',invalid_button_text:'Button text: 1 to 40 characters',invalid_button_url:'Links must start with https://',changed:'The message changed meanwhile: tap Refresh',
 promo_run:'A paid ad is being sent',ad_unavailable:'This order is no longer approved',already_sent:'This ad was already sent',not_approved:'This order is no longer approved',order_not_found:'Order not found',db_error:'The database did not answer. Try again',
 post_gone:'The post is gone',player_blocked:'This player is banned or linked: reject it',already_answered:'This request was already answered',request_not_found:'Request not found',
 publish_unknown:'Telegram did not answer: check the channel before approving again'};
const fail=e=>toast(e&&(e.message==='telegram'?'Telegram refused: '+(e.data.description||'unknown error'):ERR[e.message])||'Failed. Try again');

/* ---------- the panel ---------- */
const CUR={gold:'<span class="goldCoin"></span>Gold',usdt:'<span class="usdtCoin"></span>USDT'};
/* sections: their color and name (and the icon's own color, where it is lighter than its box). Those of OPEN show their list at once, the others have a button for it; Broadcast is a page of its own */
const SEC={cast:['#c026d3','Broadcast','#d04be0'],tasks:['#a98bff','Tasks'],promo:['#ffcf4a','Promo Codes'],link:['#3dc9ff','Tracking Links'],amb:['#ff8fc4','The Ambassador'],orders:['#5b8cff','Users Promo Orders'],wd:['#cfd8e3','Stuck Withdrawals'],
 stats:['#3ddc96','Statistics'],ban:['#ff5a6a','Ban User'],phone:['#ffa24a','Linked Accounts'],find:['#5ec4f3','Find User']},OPEN=['amb','orders','stats'];
const box=k=>`<i style="--c:${SEC[k][0]}${SEC[k][2]?';color:'+SEC[k][2]:''}">${ic(k)}</i>`;
const tiles=(t,l,w='')=>`<div class="ah-l">${t}</div><div class="ah-g ${w}">${l.map(k=>`<button class="ah-t" type="button" data-a="go" data-k="${k}">${box(k)}<span>${SEC[k][1]}</span></button>`).join('')}</div>`;
const lists={ban:['Banned Users','Hide Banned Users'],tasks:['Show Tasks','Hide Tasks'],promo:['Show History','Hide History'],links:['Show Links','Hide Links'],bch:['Show History','Hide History'],linked:['Show Linked Accounts','Hide Linked Accounts']};
const listBtn=k=>btn('list',lists[k][0],'o',`data-k="${k}" id="adL-${k}" aria-expanded="false"`);
$('#wsAd .ad-in').innerHTML=`
<div id="adHome"><div class="ad-f">${inp('adFind','Find User: Telegram ID',NUM+' aria-label="Find User: Telegram ID"')}${btn('find','Search')}</div>
${tiles('Manage',['promo','tasks','link','cast'],'w')}${tiles('Requests',['amb','orders','wd'])}${tiles('Players',['stats','ban','phone'])}</div>
<section class="ad-c" data-s="stats" hidden><div id="adS-stats"></div></section>
<section class="ad-c" data-s="find" hidden><div id="adUl"></div>
 <div id="adRes" hidden><div class="ad-nm" id="adName">—</div>
  <div class="ad-s" id="adAcc"></div>
  <div class="ad-s" style="--c:#ffcf4a"><h3>Balance</h3>${lab('Gold','adGold')}${inp('adGold','',NUM)}${lab('Locked USDT (Deposited)','adLock')}${inp('adLock','',DEC)}${lab('USDT (Withdrawable)','adUsdt')}${inp('adUsdt','',DEC)}
   <div class="ad-r"><span>Total USDT</span><span id="adTot">0</span></div>${btn('save','Save Balance')}<div id="adBal"></div></div>
  <div class="ad-s" style="--c:#ffa24a"><h3>VIP</h3><div id="adVip"></div>${lab('Days','adDays')}<div class="ad-f">${inp('adDays','e.g. 30',NUM)}${btn('vipon','Give VIP')}</div>${btn('vipoff','Remove VIP','r','id="adVipOff"')}</div>
  <div class="ad-s" style="--c:#a98bff"><h3>Activity</h3><div id="adAct"></div></div>
  <div class="ad-s" style="--c:#5ec4f3"><h3>Friends</h3><div id="adFr"></div></div>
  <div class="ad-s" style="--c:#ffa24a"><button class="ad-fo" id="adFo" type="button" data-a="fold" aria-expanded="false"><h3>Linked Accounts (<span id="adLkN">0</span>)</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5 12 15l6-5.5"/></svg></button><div class="ad-list" id="adLinked" hidden></div></div></div></section>
<section class="ad-c" data-s="ban" hidden>${lab('Telegram ID','adBan')}${inp('adBan','Telegram ID',NUM)}
 <div class="ad-g">${btn('ban','Ban','r')}${btn('unban','Unban','o')}</div>${listBtn('ban')}<div class="ad-list" id="adS-ban" hidden></div></section>
<section class="ad-c" data-s="phone" hidden><p class="ad-n">One phone, one account: the oldest account plays, the newer ones cannot enter.</p>
 ${lab('Find by Telegram ID','adLk')}<div class="ad-f">${inp('adLk','Either of the accounts',NUM)}${btn('lkfind','Search')}</div><div class="ad-list" id="adLkR" hidden></div>
 ${lab('Link two accounts by hand','adLkA')}<div class="ad-f">${inp('adLkA','Telegram ID',NUM)}${inp('adLkB','Telegram ID',NUM+' aria-label="The other Telegram ID"')}</div>${btn('link2','Link','o')}${listBtn('linked')}
 <div class="ad-list" id="adS-linked" hidden><div class="ad-tabs" id="adLT"><button type="button" data-a="lktab" data-k="linked" class="on">Linked</button><button type="button" data-a="lktab" data-k="unlinked">Unlinked</button></div><div class="ad-list" id="adLkL"></div>${btn('lkmore','Show more','o','id="adLkM" hidden')}</div></section>
<section class="ad-c" data-s="tasks" hidden>${btn('newtask','+ Add A Task')}${listBtn('tasks')}
 <div class="ad-list" id="adS-tasks" hidden><div class="ad-tabs" id="adTT"><button type="button" data-a="ttab" data-k="exclusive" class="on">Exclusive</button><button type="button" data-a="ttab" data-k="partner">Partner</button></div><div class="ad-list" id="adTasks"></div></div></section>
<section class="ad-c" data-s="promo" hidden>${lab('Code','adCode')}${inp('adCode','e.g. LOOTRUSH2026','autocapitalize="characters" maxlength="40"')}
 <div class="ad-g"><div>${lab('Reward','adRew')}${inp('adRew','e.g. 500',DEC)}</div><div>${lab('Currency','adCur')}<div class="ad-dd" id="adDD"><button class="ad-i" id="adCur" type="button" data-a="dd" aria-haspopup="listbox" aria-expanded="false" value="gold"></button><div class="ad-dl" role="listbox" aria-label="Currency">${Object.keys(CUR).map(k=>`<button type="button" role="option" data-a="ddpick" data-k="${k}">${CUR[k]}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('')}</div></div></div></div>
 ${lab('Usage Limit (blank = unlimited)','adMax')}${inp('adMax','e.g. 500',NUM)}${btn('promo','Create')}${listBtn('promo')}<div class="ad-list" id="adS-promo" hidden></div></section>
<section class="ad-c" data-s="link" hidden>${lab('Name','adTrk')}${inp('adTrk','For Example: Loot Rush Ads','maxlength="60"')}${btn('link','Create Link')}${listBtn('links')}<div class="ad-list" id="adS-links" hidden></div></section>
<section class="ad-c" data-s="wd" hidden><p class="ad-n">Pending requests that never reached you are sent to you again with their buttons.</p>${btn('resend','Resend Stuck Withdrawals')}</section>
<section class="ad-c" data-s="orders" hidden><p class="ad-n">Orders from the Advertise page. Approve puts a task live in Exclusive, publishes a post in Loot Rush News, or puts a bot broadcast in Broadcast → Paid ads; Reject refunds the user in full.</p>
 <div class="ad-list" id="adS-orders"><div class="ad-tabs" id="adOT"><button type="button" data-a="otab" data-k="pending" class="on">Pending</button><button type="button" data-a="otab" data-k="approved">Approved</button><button type="button" data-a="otab" data-k="rejected">Rejected</button></div><div class="ad-list" id="adOrders"></div></div></section>
<section class="ad-c" data-s="amb" hidden><p class="ad-n">Posts about the bot. Approve pays the Gold you type; Reject tells the player why, and they can send again.</p>
 <div class="ad-list" id="adS-amb"><div class="ad-tabs" id="adAT"><button type="button" data-a="atab" data-k="review" class="on">Pending</button><button type="button" data-a="atab" data-k="paid">Approved</button><button type="button" data-a="atab" data-k="rejected">Rejected</button></div><div class="ad-list" id="adAmb"></div></div></section>`;
$('#wsAt .ad-in').innerHTML=`
${lab('Task Name','atT')}${inp('atT','e.g. Follow our X account','maxlength="60"')}${lab('Description','atD')}${inp('atD','Short text shown under the title','maxlength="120"')}${lab('Link','atL')}${inp('atL','https://...','inputmode="url" autocapitalize="off"')}
<span class="ad-l">Show In</span><div class="ad-tabs" id="atS"><button type="button" data-a="tsec" data-k="exclusive">Exclusive</button><button type="button" data-a="tsec" data-k="partner">Partner</button></div>
<div class="ad-g"><div>${lab('Reward (Gold)','atR')}${inp('atR','e.g. 20',NUM)}</div><div>${lab('Max Claims (blank = ∞)','atM')}${inp('atM','e.g. 1000',NUM)}</div></div>
<span class="ad-l">Task Image</span><div class="ad-up"><div class="ad-pv" id="atP">${ic('img')}</div><label class="ad-b o">Upload<input type="file" accept="image/*" id="atF" hidden></label></div>
<div class="ad-g" style="margin-top:16px">${btn('tcancel','Cancel','o')}${btn('tsave','Save Task')}</div>`;
$('#wsAb .ad-in').innerHTML=`
<section class="ad-c"><p class="ad-n">Send your message to the bot, reply to it with /broadcast, then tap Refresh.</p><div id="abState" style="margin-top:8px"></div>
 <div id="abCompose" hidden><span class="ad-l" id="abBL">Buttons</span><div id="abBtns"></div><button class="ad-add" id="abAdd" type="button" data-a="badd">+ Add a button (optional)</button><p class="ad-n" id="abAdB" hidden></p>
  <label class="ad-ck"><input type="checkbox" id="abSil"> Silent (no notification sound)</label>${btn('bprev','Send Preview','o')}${btn('bstart','Start','g','id="abStart"')}<p class="ad-n" id="abHint"></p></div>
 <div class="ad-g" id="abCtl" hidden>${btn('bpause','Pause','o','id="abPause"')}${btn('bresume','Resume','','id="abRes"')}${btn('bcancel','Cancel','r')}</div>
 ${btn('bref','Refresh','o')}${listBtn('bch')}<div class="ad-list" id="adS-bch" hidden></div></section>
<section class="ad-c" id="abAdsC" hidden>${head('ads','#ffcf4a','Paid ads')}<p class="ad-n" style="margin-bottom:10px">Approved Bot broadcast orders, oldest first. Load one, send a preview, then Start.</p><div id="abAds"></div></section>`;

/* ---------- moving around ----------
   path: the sections open on top of each other, home = none; an entry keeps how far its page was scrolled and, for Find User, its player. The arrow
   and Telegram's Back (it presses the arrow while data-step is 2) go one back, .ad-gd goes home. What was open is shown as it was left */
const pn=$('#wsAd'),sheet=pn.querySelector('.ws-sheet'),GRID='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.2"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2.2"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.2"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2.2"/></svg>';
let path=[],homeTop=0;const here=()=>path[path.length-1];
for(const w of [pn,$('#wsAb')])w.querySelector('.ws-hd').insertAdjacentHTML('beforeend',`<button class="ad-gd" type="button" data-a="home" aria-label="All sections">${GRID}</button>`);
const title=(w,k)=>{w.querySelector('.ws-ht').innerHTML=k?`${box(k)}<b>${SEC[k][1]}</b>`:'<b>Admin</b>'};title($('#wsAb'),'cast');
function page(top=0){const p=here(),k=p&&p.k;show('adHome',!p);pn.querySelectorAll('[data-s]').forEach(s=>{s.hidden=s.dataset.s!==k});pn.querySelector('.ad-gd').hidden=!p;pn.classList.toggle('ad-hm',!p);p?pn.dataset.step='2':delete pn.dataset.step;
 title(pn,k);sheet.setAttribute('aria-label',p?SEC[k][1]:'Admin');if(!p)numbers();if(k!=='find')found=null;sheet.scrollTop=top}
const keepTop=()=>{const p=here();if(p){p.top=sheet.scrollTop;p.u=found}else homeTop=sheet.scrollTop};
const go=k=>{keepTop();path.push({k});pn.querySelectorAll(`[data-s=${k}]>[data-a=list][aria-expanded=true]`).forEach(b=>A.list(b));page()}; /* a list opened before is closed again */
function back(keep){path.pop();const p=here();if(p&&p.k==='find'){if(!p.u)return back(keep);found=p.u;drawUser();page(p.top);reFind().catch(fail)}else{if(!p&&!keep)$('#adFind').value='';page(p?p.top:homeTop)}}
const home=()=>{path=[];$('#adFind').value='';page()};
/* the red numbers: posts and orders waiting for an answer */
const numbers=(d={})=>{const n=waiting(d);for(const [k,v] of [['amb',n.posts],['orders',n.orders]]){const i=pn.querySelector(`.ah-t[data-k=${k}] i`),e=i.querySelector('em');if(e)e.remove();if(v)i.insertAdjacentHTML('beforeend',`<em>${v>99?'99+':v}</em>`)}};
/* the arrow closes every page of the app: here, inside a section, it only goes back */
pn.addEventListener('click',e=>{if(path.length&&e.target.closest('.ws-back')){e.stopPropagation();back()}},true);

/* ---------- currency drop-down: a tap outside closes it ---------- */
const dd=on=>{$('#adDD').classList.toggle('open',on);$('#adCur').setAttribute('aria-expanded',on)};
const pick=k=>{const f=$('#adCur');f.value=k;f.innerHTML=CUR[k]+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5 12 15l6-5.5"/></svg>';document.querySelectorAll('#adDD [role=option]').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));dd(false)};pick('gold');
document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('#adDD'))dd(false)});

/* ---------- find user, ban ---------- */
let found=null,tTab='exclusive',oTab='pending',rejecting=null,orders=[],tasks=[],editing=null,tSec='exclusive',tImg=null;
const total=()=>{const a=to6(val('adUsdt')||'0'),b=to6(val('adLock')||'0');set('adTot',a+b>=0?u6(a+b):'—')};
const id=i=>{const v=val(i);if(/^\d{3,16}$/.test(v))return+v;toast('Enter a valid Telegram ID');return 0};
/* a player's page opens at once with the circle; not found or no answer: back to where it was asked from */
const drawUser=()=>{$('#adName').innerHTML=who(found);fold(false);balance();status();$('#adUl').innerHTML='';show('adRes',true)};
async function find(n){go('find');const p=here();found=null;show('adRes',false);$('#adUl').innerHTML=circle;
 try{const u=await api('user/find',{id:n});if(here()!==p)return;found=u;drawUser()}catch(e){if(here()!==p)return;back(true);throw e}}
/* the balance on the screen; it is sent back with Save, and the server refuses when the player's balance changed in between */
const balance=()=>{const u=found;$('#adGold').value=u.gold;$('#adLock').value=u6(u.locked_usdt);$('#adUsdt').value=u6(u.usdt-u.locked_usdt);total()};
async function saveBalance(){if(!found)return;const gold=val('adGold')===''?NaN:+val('adGold'),l=to6(val('adLock')),u=to6(val('adUsdt'));if(!Number.isInteger(gold)||gold<0||!(l>=0)||!(u>=0)){toast('Invalid amount');return}
 const was={gold:found.gold,usdt:found.usdt,locked_usdt:found.locked_usdt},keep=b=>{found.gold=b.gold;found.usdt=b.usdt;found.locked_usdt=b.locked_usdt;balance()};
 try{keep(await api('user/balance',{id:found.telegram_id,gold,usdt:u+l,locked_usdt:l,was}));toast('Balance updated')}catch(e){if(e.message!=='balance_changed')throw e;keep(e.data);toast('The balance just changed. This is the new one: edit it and save again')}}
const dayAgo=(d,t)=>d?d===t?'Today':Math.round((Date.parse(t)-Date.parse(d))/D)===1?'Yesterday':day(d):'—';
const userLink=n=>`<button type="button" class="ad-u" data-a="finduser" data-id="${n}">${n}</button>`;
function status(){const u=found,v=u.vip,f=u.friends;
 $('#adAcc').innerHTML=(u.banned_at?row('Status',`Banned (${day(u.banned_at)})`,'ad-no'):u.linked_to?`<div class="ad-r"><span>Status</span><span class="ad-wt">Linked to ${userLink(u.linked_to)}</span></div>`:row('Status','Active','ad-ok'))+row('Registered',day(u.created_at))+row('Last active',dayAgo(u.last_day,v.today));
 $('#adBal').innerHTML=row('Gold earned',num(u.gold_earned))+row('Total Deposit',usdt(u.deposited))+row('Total Withdraw',usdt(u.withdrawn));
 $('#adVip').innerHTML=row('VIP status',v.on?`Active · ${v.days_left} day${v.days_left===1?'':'s'} left`:'Not active',v.on?'ad-ok':'')+(v.on?row('Ends',day(v.end)+' · 00:00 UTC')+row('VIP source',v.paid?v.paid<=v.today?'Paid':'Free now, paid from '+day(v.paid):'Free'):'');show('adVipOff',v.on);
 $('#adAct').innerHTML=row('Ads Watched',num(u.ads))+row('Games played',num(u.games))+row('Tasks done',num(u.tasks));
 $('#adFr').innerHTML=(u.invited_by?`<div class="ad-r"><span>Invited by</span>${userLink(u.invited_by)}</div>`:row('Invited by',u.tracking_code?'trk_'+esc(u.tracking_code):'None'))+row('Invites',num(f.invited))+row('Active Invites',num(f.active))+row('Ads by Active Referrals',num(f.active_ads))+row('Ads by Inactive Referrals',num(f.ads-f.active_ads))+row('Ads by All Referrals',num(f.ads))+row('Referrals Commission (10%)',num(f.commission));
 const l=u.linked;set('adLkN',Math.max(0,l.length-1));$('#adFo').disabled=!l.length;if(!l.length)fold(false);$('#adLinked').innerHTML=l.map(a=>lkRow(a,u.telegram_id)).join('')}
const fold=on=>{show('adLinked',on);$('#adFo').setAttribute('aria-expanded',on)};
const reFind=async()=>{const u=found;if(!u)return;const f=await api('user/find',{id:u.telegram_id});if(found!==u)return;f.gold=found.gold;f.usdt=found.usdt;f.locked_usdt=found.locked_usdt;found=f;status()}; /* the balance fields keep what is being typed */
const reBan=()=>{if(!$('#adS-ban').hidden)return fill.ban()};
const setBan=async on=>{const n=id('adBan');if(!n)return;await api('user/ban',{id:n,on});toast(on?'User banned':'User unbanned');await reBan();if(found&&found.telegram_id===n)await reFind()};

/* ---------- linked accounts: Linked = cannot enter, Unlinked = the admin let it play, Banned = by the admin's Ban ---------- */
let lkTab='linked',lkLast=null;
const lkRow=(a,own)=>{const [k,t,b]=a.banned_at?['#ff7b88','Banned']:a.linked_to?['#ffb84d','Linked','Unlink']:a.unlinked_from?['#3ddc96','Unlinked','Link']:['#7fc4ff','Main'],m=a.linked_to||a.unlinked_from;
 return `<div class="ad-t ad-lk"><div><b>${who(a)}</b>${a.telegram_id===own?`<span>${a.telegram_id} · this account</span>`:userLink(a.telegram_id)}${own||!m?'':`<span>${a.linked_to?'Linked to':'Was linked to'} ${'main_username' in a&&(a.main_username||a.main_first_name)?who({username:a.main_username,first_name:a.main_first_name})+' · ':''}${userLink(m)}</span>`}<span>${num(a.ads_watched)} ads · Joined ${day(a.created_at)}</span></div><div class="ad-ls" style="--k:${k}"><i>${t}</i>${b?`<button type="button" data-a="${b==='Link'?'lklink':'lkoff'}" data-id="${a.telegram_id}" data-m="${m}">${b}</button>`:''}</div></div>`};
async function lkFind(){const n=id('adLk');if(!n)return;const l=(await api('linked/find',{id:n})).items;$('#adLkR').innerHTML=l.length?l.map(a=>lkRow(a)).join(''):none('No linked accounts');show('adLkR',true)}
async function lkList(more){const t=lkTab,d=await list('linked',{tab:t,after:more?lkLast:null});if(t!==lkTab)return;const e=d.items[d.items.length-1],h=d.items.map(a=>lkRow(a)).join('');if(e)lkLast=[lkTab==='linked'?e.linked_to:e.unlinked_from,e.telegram_id];
 tabs('adLT',lkTab);if(more)$('#adLkL').insertAdjacentHTML('beforeend',h);else $('#adLkL').innerHTML=h||none(lkTab==='linked'?'No linked accounts':'No unlinked accounts');show('adLkM',d.more)}
/* after Link or Unlink: the row leaves the list it was in, and what else is open is read again */
const lkDone=async(t,b)=>{toast(t);const inList=b&&b.closest('#adLkL');if(inList)b.closest('.ad-t').remove();else if(!$('#adS-linked').hidden)await lkList();if(!$('#adLkR').hidden&&/^\d{3,16}$/.test(val('adLk')))await lkFind();await reFind()};
async function link(a,b,from,tapped=now){const p=await api('linked/check',{a,b}),n=u=>name(u).slice(0,24)+' ('+u.telegram_id+')';
 ask(`Link these two accounts?\n\n✅ ${n(p.older)} is older and keeps playing\n⛔ ${n(p.newer)} can no longer enter`,async()=>{await api('linked/link',{a,b});if(!from){$('#adLkA').value='';$('#adLkB').value=''}await lkDone('Accounts linked',from)},tapped)}

/* ---------- lists ---------- */
const drawAmb=()=>{const l=aTab==='paid'?ambU.map(ambUser):ambs.map(r=>ambCard(r));$('#adAmb').innerHTML=l.join('')||none('No requests')},
 drawOrders=()=>{$('#adOrders').innerHTML=orders.length?orders.map(orderCard).join(''):none('No orders')};
/* ---------- Statistics: Section Cache (index.html), 10 minutes, also after the bot is closed and whatever is done meanwhile: each read
   goes over all the players ---------- */
let st,stCache;setInterval(()=>stAge(),2e4);
const stAge=()=>{const e=$('#adSt');if(e&&st){const m=Math.max(0,Math.floor((Date.now()-st.at)/6e4));e.textContent='Updated '+(m?m+' min ago':'just now')}};
async function stats(){st=stCache.get();if(!st){const d=await srv('admin/stats',{});stCache.set(st={at:Date.now(),d})}drawStats()}
function drawStats(){const d=st.d,n=d.joined,last=n.length-1,sum=l=>l.reduce((a,b)=>a+b,0);
 const usd=v=>(v/1e6).toLocaleString('en-US',{maximumFractionDigits:2})+' USDT',box=(c,t,h)=>`<div class="ad-s" style="--c:${c}"><h3>${t}</h3><div>${h}</div></div>`;
 const money=m=>row('USDT','<span class="usdtCoin"></span>'+usd(m.usdt))+row('Gold',`<span class="goldCoin"></span>${num(m.gold)} = ${usd(m.gold*10)}`)+row('<b>Total</b>',`<b>${usd(m.usdt+m.gold*10)}</b>`);
 /* how much the new players of a day raised the total of the day before */
 const rise=i=>{const was=d.players-sum(n.slice(i));return was>0||!n[i]?` · <em class="ad-tr">${n[i]?'<svg viewBox="0 0 10 10"><path d="M5 1.500 9 8H1z"/></svg>':''}${(was>0?n[i]/was*100:0).toFixed(1)}%</em>`:''};
 const date=i=>new Date(Date.parse(d.today)-(last-i)*D),W=300,H=84,B=H-6,top=Math.max(1,...n),X=i=>8+i*(W-16)/last,Y=v=>B-v/top*(H-18),line=n.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L');
 $('#adS-stats').innerHTML='<p class="ad-n" id="adSt"></p>'+box('#5ec4f3','Players',row('Total',num(d.players))+row('New today',num(n[last])+rise(last),n[last]?'ad-ok':'')+row('Active today',num(d.active)+(d.players?` · ${Math.round(d.active/d.players*100)}%`:''))+
  `<div class="ad-gh"><span id="adGl"></span><b id="adGv"></b></div><svg class="ad-gr" id="adGs" viewBox="0 0 ${W} ${H}" role="img" aria-label="New players on each of the last ${n.length} days: ${n.join(', ')}"><defs><linearGradient id="adGf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ddc96" stop-opacity=".26"/><stop offset="1" stop-color="#3ddc96" stop-opacity="0"/></linearGradient></defs>
  <path d="M8 ${B}H${W-8}" stroke="rgba(255,255,255,.09)" stroke-width="1"/><path d="M${line}L${X(last)} ${B}L8 ${B}z" fill="url(#adGf)" stroke="none"/><path id="adGx" d="M0 8V${B}" stroke="#9aa6b6" stroke-width="1" stroke-dasharray="3 3"/><path d="M${line}" fill="none" stroke="#3ddc96" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle id="adGd" r="4.500" fill="#3ddc96" stroke="#18212c" stroke-width="2"/></svg>
  <div class="ad-gx">${n.map((v,i)=>`<span>${i===last?'Today':date(i).getUTCDate()}</span>`).join('')}</div>`)+
  box('#ffcf4a','Ready to Withdraw',row(`Players with ${usdt(d.min)} or more`,num(d.ready.players))+money(d.ready))+box('#a98bff','All Players’ Balances',money(d.all))+'<p class="ad-n">Not counted: deposits, banned and linked accounts, and your account.</p>';
 stAge();
 /* a finger on the chart reads the day under it, and lifted it shows the whole week again */
 const g=$('#adGs'),pick=i=>{const on=i!=null,k=on?i:last,v=$('#adGv');$('#adGl').textContent=!on?`New in the last ${n.length} days`:k===last?'Today':date(k).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  v.innerHTML=on?(n[k]?'+':'')+num(n[k])+rise(k):'+'+num(sum(n));v.className=on?n[k]?'up':'z':'';
  $('#adGd').setAttribute('cx',X(k));$('#adGd').setAttribute('cy',Y(n[k]));$('#adGx').setAttribute('transform',`translate(${X(k)} 0)`);$('#adGx').setAttribute('opacity',+on);document.querySelectorAll('.ad-gx span').forEach((e,q)=>e.classList.toggle('on',q===i))};
 const at=e=>{const b=g.getBoundingClientRect();pick(Math.max(0,Math.min(last,Math.round(((e.clientX-b.left)/b.width*W-8)/(W-16)*last))))};
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);at(e)};g.onpointermove=e=>{if(g.hasPointerCapture(e.pointerId))at(e)};g.onpointerup=g.onpointercancel=()=>pick(null);pick(null)}

const fill={
 stats,
 async ban(){const l=(await list('banned')).items;$('#adS-ban').innerHTML=l.length?l.map(b=>`<button class="ad-t" type="button" data-a="pickban" data-id="${b.telegram_id}"><div><b>${who(b)}</b><span>ID: ${b.telegram_id} · Banned ${day(b.banned_at)}</span></div></button>`).join(''):none('No banned users')},
 linked:()=>lkList(),
 async tasks(){const t=tTab,d=await list('tasks',{section:t});if(t!==tTab)return;const l=tasks=d.items;tabs('adTT',tTab);$('#adTasks').innerHTML=l.length?l.map(t=>`<div class="ad-t">${t.icon?`<img src="${esc(t.icon)}" alt="">`:`<i>${ic('tasks')}</i>`}<div><b>${esc(t.title)}</b><span>+${num(t.reward)} Gold · ${num(t.claims_count)}${t.max_claims?'/'+num(t.max_claims):''} claims</span></div><div class="ad-a"><button type="button" data-a="tpin" data-id="${t.id}" data-on="${t.pinned_at?'':1}" class="${t.pinned_at?'on':''}" aria-label="${t.pinned_at?'Unpin':'Pin to top'}">${ic('pin')}</button><button type="button" data-a="tedit" data-id="${t.id}" aria-label="Edit">${ic('edit')}</button><button type="button" class="x" data-a="tdel" data-id="${t.id}" aria-label="Delete">${ic('del')}</button></div></div>`).join(''):none('No tasks yet')},
 async promo(){const l=(await list('promo')).items;$('#adS-promo').innerHTML=l.length?l.map(c=>`<div class="ad-t"><div><b>${esc(c.code)}</b><span>+${c.currency==='usdt'?usdt(c.reward):num(c.reward)+' Gold'} · ${num(c.uses_count)}${c.max_uses?'/'+num(c.max_uses):''} uses</span></div><div class="ad-a"><button type="button" class="x" data-a="pdel" data-id="${esc(c.code)}" aria-label="Delete">${ic('del')}</button></div></div>`).join(''):none('No promo codes yet')},
 async links(){const l=(await list('links')).items;$('#adS-links').innerHTML=l.length?l.map(k=>`<div class="ad-t"><div><b>${esc(k.name)}</b><span class="ad-u" data-a="lcopy" data-id="${esc(k.code)}">${esc((TRK+k.code).slice(8))}</span><span>New Users: ${num(k.users)} · Active: ${num(k.active)}</span><span>Ads by Active: ${num(k.active_ads)} · Ads by Inactive: ${num(k.ads-k.active_ads)}</span><span>Total Ads: ${num(k.ads)} · ${day(k.created_at)}</span></div><div class="ad-a"><button type="button" data-a="lcopy" data-id="${esc(k.code)}" aria-label="Copy">${ic('copy')}</button><button type="button" class="x" data-a="ldel" data-id="${esc(k.code)}" aria-label="Delete">${ic('del')}</button></div></div>`).join(''):none('No tracking links yet')},
 async amb(){const t=aTab,d=await list('ambassador',{tab:t});if(t!==aTab)return;ambs=t==='paid'?[]:d.items;ambU=t==='paid'?d.items.map(u=>({...u})):[];ambNow=d.now;if(t==='review'&&ambs.length<30)numbers({posts:ambs.length});tabs('adAT',t);drawAmb()},
 async orders(){const t=oTab,d=await list('orders',{tab:t});if(t!==oTab)return;orders=d.items;if(t==='pending'&&orders.length<50)numbers({orders:orders.length});tabs('adOT',t);drawOrders()},
 async bch(){const l=(await api('broadcast/history')).history;$('#adS-bch').innerHTML=l.length?l.map(h=>`<div class="ad-p"><div class="ad-ph"><span>#${h.seq} Broadcast · ${new Date(h.started_at).toISOString().slice(0,16).replace('T',' ')} UTC · ${mins(h.active_ms)}</span><span class="${h.result==='done'?'ad-ok':'ad-no'}">${h.result==='done'?'Done':'Cancelled'}</span></div><b class="t">${h.promo_id?'Paid ad #'+h.promo_id:KIND[h.kind]||'Message'}${h.excerpt?' · '+esc(h.excerpt):''}</b><div class="ad-m">Delivered ${num(h.sent)} · Blocked ${num(h.blocked)} · Failed ${num(h.failed)} · Uncertain ${num(h.uncertain)}${h.skipped?' · Skipped '+num(h.skipped):''}</div></div>`).join(''):none('No broadcasts yet')}};
const tabs=(box,k)=>document.querySelectorAll('#'+box+' button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
/* a list that is opened, or another tab of it: the circle stands in its place until it is there */
const BOX={tasks:['#adTasks','adTT',()=>tTab],orders:['#adOrders','adOT',()=>oTab],amb:['#adAmb','adAT',()=>aTab],linked:['#adLkL','adLT',()=>lkTab]};
const load=async k=>{const [b,t,tab]=BOX[k]||['#adS-'+k],box=$(b),at=t&&tab();box.innerHTML=circle;if(t)tabs(t,at);if(k==='linked')show('adLkM',false);
 try{await fill[k]()}catch(e){if(!t||at===tab())box.innerHTML=none('Could not load');throw e}};
const reShow=k=>{if(!$('#adS-'+k).hidden)return fill[k]()};

/* ---------- The Ambassador ---------- */
/* ambs: the requests as loaded, ambNow: the server's time then; ambU: the players of Approved, each with open and, once opened, list (its posts, also in ambs); aAsk = {id, a:'ok'|'no', force}: the card whose amount or reason is being typed; force = pay although the post is gone */
let ambs=[],ambU=[],ambNow=0,aTab='review',aAsk=null,waiting=()=>({});
const PLAT={telegram:'Telegram',x:'X',youtube:'YouTube'},GMIN=500,GMAX=2e5;
const agoH=t=>{const h=Math.max(0,Math.floor((ambNow-t)/36e5));return h<24?h+'h ago':Math.floor(h/24)+'d '+h%24+'h ago'};
/* who came from the post: counted from it until 7 days later or the player's next post (since, until); their ads go on being counted */
const short=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
function ambCard(r,own){const ask=aAsk&&aAsk.id===r.id?aAsk.a:'',row=(a,b,x='')=>`<div class="ad-r"><span>${a}</span><span class="${x}">${b}</span></div>`,know=n=>n==null?['Check it yourself','ad-wt']:[num(n)],
  came=()=>row('New friends from this post',num(r.friends))+row('Active',`<b class="ad-ok">${num(r.active)}</b> · ${num(r.active_ads)} ads`)+row('Not active',`${num(r.friends-r.active)} · ${num(r.ads-r.active_ads)} ads`)+row('Total ads',num(r.ads))+row('Counted',`${short(r.since)} → ${r.until>ambNow?'now':short(r.until)}`);
 return `<div class="ad-p"><div class="ad-ph"><span>#${r.id} · ${PLAT[r.platform]} · ${r.kind==='video'?'Video':'Post'} · ${day(r.created_at)}</span>${own?'':ambWho(r)}</div><b class="t">${esc(r.channel||'Channel not known')}</b><button class="ad-ln" type="button" data-a="alink" data-id="${r.id}">${esc(r.link)}</button>`+
  (r.status==='paid'?`<div class="ad-m">Paid <b>${num(r.reward_gold)}</b> Gold · ${usd(r.reward_gold*10)}</div><div class="ad-am">${came()}</div>`:r.status==='rejected'?`<p class="ad-n ad-no">${r.reason?'Reason: '+esc(r.reason):'No reason given'}</p>`:
  '<div class="ad-am">'+(r.platform==='telegram'?row('Members',...know(r.members))+(r.views==null?row('Views',...know(null)):row('Views',num(r.views)+(r.members?` · ${(r.views/r.members*100).toFixed(r.views/r.members<.1?1:0)}%`:''))):'')+
   (r.posted_at?row('Posted',agoH(r.posted_at)):row('Posted',...know(null)))+row('Invite link',...(r.invite_found?['✓ In the post','ad-ok']:know(null)))+came()+
   row('Paid before',r.paid_count?`${num(r.paid_count)} ${r.paid_count===1?'request':'requests'} · ${num(r.paid_gold)} Gold`:'Never')+'</div>'+
  (ask==='ok'?`${inp('adPay','Gold: 500 to 200,000',NUM+' aria-label="Gold" maxlength="7"')}<p class="ad-n" id="adPayV">Type the amount</p><div class="ad-g">${btn('aoff','Cancel','o')}${btn('apay','Pay','g',`data-id="${r.id}" id="adPayB" disabled`)}</div>`:
   ask==='no'?`${inp('adANo','Reason (the player sees it)','maxlength="200" aria-label="Reason"')}<div class="ad-g">${btn('aoff','Cancel','o')}${btn('ano','Reject','r',`data-id="${r.id}"`)}</div>`:`<div class="ad-g">${btn('aokon','Approve','g',`data-id="${r.id}"`)}${btn('anoon','Reject','r',`data-id="${r.id}"`)}</div>`))+'</div>'}
const ambWho=r=>`<button type="button" class="ad-u" data-a="finduser" data-id="${r.telegram_id}">${r.username?esc(r.username)+' · ':''}${r.telegram_id}</button>`;
/* Approved: one card for each player; its posts are asked for when it is opened */
function ambUser(u){const l=u.list,sum=k=>num(l.reduce((a,r)=>a+r[k],0));
 return `<div class="ad-p ad-gp" data-a="afold" data-id="${u.telegram_id}"><button type="button" class="ad-fo" data-a="afold" data-id="${u.telegram_id}" aria-expanded="${!!u.open}"><b class="t">${esc(u.channel||'Channel not known')}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5 12 15l6-5.5"/></svg></button>${ambWho(u)}<div class="ad-m">${num(u.posts)} post${u.posts===1?'':'s'} · <b>${num(u.gold)}</b> Gold · last ${short(u.created_at)}</div>`+
  (!u.open?'':!l?circle:(l.length>1?`<div class="ad-m">${l.length<u.posts?`Last ${l.length} posts`:'All posts'}: <b>${sum('friends')}</b> friends · <b class="ad-ok">${sum('active')}</b> active · <b>${sum('ads')}</b> ads</div>`:'')+`<div data-a="keep">${l.map(r=>ambCard(r,true)).join('')}</div>`)+'</div>'}
/* the amount as it is typed: digits only, its value in USDT under it */
const payGold=()=>+val('adPay').replace(/\D/g,'')||0;
$('#wsAd').addEventListener('input',e=>{if(e.target.id!=='adPay')return;const n=payGold(),ok=n>=GMIN&&n<=GMAX;aAsk.force=false;set('adPayV',!n?'Type the amount':ok?`${num(n)} Gold = ${usd(n*10)}`:`From ${num(GMIN)} to ${num(GMAX)} Gold`);$('#adPayB').disabled=!ok;set('adPayB',ok?'Pay '+num(n):'Pay')});

/* ---------- promo orders ---------- */
const STATE={active:'Active',completed:'Completed',rejected:'Rejected',ended:'Ended (task deleted)',published:'Published',approved:'Approved · waiting to be sent',sending:'Sending',sent:'Sent'},TYPE={task:'Task',post:'Channel post',broadcast:'Bot broadcast'};
/* same text as on the Advertise page; prices travel in millionths */
const usd=n=>(n/1e6).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:3})+" USDT";
const linkLine=(o,a)=>o.button_text&&o.button_url?`<button class="ad-ln" type="button" data-a="${a}" data-id="${o.id}">${esc(o.button_text)} → ${esc(o.button_url)}</button>`:'<div class="ad-m">No button</div>';
function orderCard(o){const st=o.state!=='review'?' · '+STATE[o.state]:'',task=o.type==='task';
 return `<div class="ad-p"><div class="ad-ph"><span>#${o.id} · ${o.vip_free_task_date?'<span class="ad-wt">VIP free task</span>':TYPE[o.type]} · ${day(o.created_at)}</span><button type="button" class="ad-u" data-a="finduser" data-id="${o.telegram_id}">${o.username?esc(o.username)+' · ':''}${o.telegram_id}</button></div>${o.image_url?`<img class="ad-im" src="${esc(o.image_url)}" alt="" loading="lazy">`:''}<b class="t">${esc(o.title)}</b><p>${esc(o.description)}</p>`+
  (task?`<button class="ad-ln" type="button" data-a="olink" data-id="${o.id}">${esc(o.link)}</button><div class="ad-m">${/active|completed/.test(o.state)?`<b>${num(o.done)}</b> / ${num(o.executions)}`:`<b>${num(o.executions)}</b>`} executions · ${o.vip_free_task_date?'Free':usd(o.price)}${st}</div>`:linkLine(o,'olink')+`<div class="ad-m">${usd(o.price)}${st}${o.state==='sent'?` · delivered to <b>${num(o.delivered)}</b>`:''}</div>${o.post_url?`<button class="ad-ln" type="button" data-a="opost" data-id="${o.id}">View the post</button>`:''}`)+
  (o.status==='publishing'?'<p class="ad-n ad-wt">Telegram did not answer. Check the channel: Approve posts it again, Reject refunds it.</p>':'')+
  (o.type==='broadcast'&&o.state==='approved'?'<p class="ad-n ad-wt">Send it from Broadcast → Paid ads.</p>':'')+
  (o.state==='rejected'?`<p class="ad-n ad-no">${o.reason?'Reason: '+esc(o.reason):'No reason given'}${o.vip_free_task_date?'':' · refunded'}</p>`:'')+
  (o.state!=='review'?'':rejecting===o.id?`${inp('adWhy','Reason (the user sees it)','maxlength="200" aria-label="Reason"')}<div class="ad-g">${btn('orejoff','Cancel','o')}${btn('orej',o.vip_free_task_date?'Reject':'Reject &amp; Refund','r',`data-id="${o.id}"`)}</div>`:`<div class="ad-g">${btn('ook','Approve','g',`data-id="${o.id}"`)}${btn('orejon','Reject','r',`data-id="${o.id}"`)}</div>`)+'</div>'}

/* approve or reject. When it was already decided (from the bot, or by an earlier tap) the list is read again */
async function resolve(i,what,done){try{await api('orders/resolve',{id:i,...what});toast(`Order #${i}${done}`)}
 catch(e){const d=e.data||{};if(e.message==='publish_failed')return toast('Not published. Telegram: '+(d.detail||'no reason given'));if(e.message!=='not_pending'&&e.message!=='publish_unknown'&&e.message!=='order_not_found')throw e;
  e.message==='not_pending'?toast(d.order_status==='publishing'?`Order #${i} is being published: try again in 2 minutes if it is not in the channel`:`Order #${i} was already ${d.order_status==='rejected'?'rejected':'approved'}`):fail(e)}
 rejecting=null;return fill.orders()}

/* ---------- task editor ---------- */
const pic=u=>{tImg=u||null;$('#atP').style.backgroundImage=u?`url("${u}")`:'';$('#atP').classList.toggle('has',!!u)};
function editTask(t){editing=t||null;$('#wsAt .ws-ht b').textContent=t?'Edit Task':'Add A Task';$('#atT').value=t?t.title:'';$('#atD').value=t?t.description:'';$('#atL').value=t?t.link:'';$('#atR').value=t?t.reward:'';$('#atM').value=t&&t.max_claims||'';$('#atF').value='';pic(t&&t.icon);tSec=tTab;tabs('atS',tSec);openWs($('#wsAt'))}
$('#atF').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const k=Math.min(1,128/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k|0);c.height=Math.max(1,im.height*k|0);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);let u8=c.toDataURL('image/webp',.8);
  if(!u8.startsWith('data:image/webp')){const x=c.getContext('2d');x.globalCompositeOperation='destination-over';x.fillStyle='#1f2935';x.fillRect(0,0,c.width,c.height);u8=c.toDataURL('image/jpeg',.8)} /* iPhone cannot make WebP */
  pic(u8)};im.onerror=()=>{URL.revokeObjectURL(u);toast('This image cannot be read')};im.src=u});
async function saveTask(){const title=val('atT'),link=val('atL'),reward=+val('atR'),m=val('atM');
 if(!title||!link||!Number.isInteger(reward)||reward<=0){toast('Fill title, link and a valid reward');return}
 if(m&&!(+m>0&&Number.isInteger(+m))){toast(ERR.invalid_limit);return}
 const what={id:editing?editing.id:null,section:tSec,title,description:val('atD'),link,reward,max_claims:m?+m:null,icon:tImg},send=async close=>{await api('tasks/save',{...what,close});toast(editing?'Task updated':'Task created');closeWs($('#wsAt'));return reShow('tasks')};
 try{await send()}catch(e){if(e.message!=='paid_order')throw e;const o=e.data.order;ask(`Promo Order #${o.id} is paid and has ${num(o.done)} of ${num(o.executions)} executions. Close it now?`,()=>send(true))}}

/* ---------- broadcast (as in MinerX-Realm) ----------
   The message is made in the bot (reply /broadcast to it). The state is read when the page opens, then only by Refresh or a button */
let bc={data:null,buttons:[],silent:false,ads:[],at:0},tick;
const KIND={text:'Text',photo:'Photo',gif:'GIF',video:'Video',audio:'Audio',voice:'Voice',file:'File'};
const mins=ms=>{const m=Math.max(0,Math.round(ms/6e4));return m<60?m+'m':Math.floor(m/60)+'h '+m%60+'m'},ago=ms=>{const t=Math.max(0,Math.round(ms/1e3)),m=Math.round(t/60);return t<60?t+'s ago':m<60?m+'m ago':Math.floor(m/60)+'h '+m%60+'m ago'};
const clean=l=>l.map(b=>({text:b.text.trim(),url:b.url.trim()}));
const dirty=()=>{const d=bc.data&&bc.data.draft;return!!d&&(JSON.stringify(clean(bc.buttons))!==JSON.stringify(clean(d.buttons))||bc.silent!==d.silent)};
/* the sending time from the server (pauses left out), counted on here while it sends */
const dur=r=>{const t=Math.floor((r.active_ms+(r.status==='paused'?0:Math.max(0,Date.now()-bc.at)))/1e3);return Math.floor(t/3600)+'h '+Math.floor(t%3600/60)+'m '+t%60+'s'};
function apply(d,keep){bc.data=d;bc.at=Date.now();if(d.ads)bc.ads=d.ads;if(!keep){bc.buttons=d.draft?clean(d.draft.buttons):[];bc.silent=!!(d.draft&&d.draft.silent)}drawBc();drawBtns();drawAds()}
function drawBc(){const{draft:d,run:r}=bc.data,ok=!!(d&&d.previewed&&!dirty()),run=!!r&&r.status==='running',paused=!!r&&r.status==='paused',stalled=!!r&&r.status==='stalled';
 let h=row('Message',d?(d.promo_id?'Paid ad #'+d.promo_id:KIND[d.kind]||esc(d.kind))+(d.excerpt?' · '+esc(d.excerpt):''):'None yet');
 if(d&&!run)h+=row('Preview',ok?'Sent ✓':'Needed',ok?'ad-ok':'ad-wt');
 if(r){const p=r.audience?Math.min(100,Math.floor(r.processed*100/r.audience)):0;
  h+=row('Status',`#${r.seq} Broadcast · ${r.promo_id?'Paid ad #'+r.promo_id+' · ':''}${run?r.waiting_until?'Waiting (Telegram limit)':'Running':stalled?'Stalled':'Paused'}`,run?'ad-ok':stalled?'ad-no':'ad-wt')+(paused&&r.pause_reason?`<p class="ad-n ad-wt">${esc(r.pause_reason)}</p>`:'')+
   row('Progress',`${num(r.processed)} / ${num(r.audience)} (${p}%)`)+`<div class="ad-bar"><i style="width:${p}%"></i></div>`+row('Delivered',num(r.sent))+row('Blocked / Unreachable',num(r.blocked))+row('Failed',num(r.failed))+row('Uncertain',num(r.uncertain))+(r.skipped?row('Skipped by a restart','up to '+num(r.skipped)):'')+
   row('Speed',r.rate+' msg/s')+`<div class="ad-r"><span>Running for</span><span id="abFor">${dur(r)}</span></div>`+row('Last activity',ago(bc.data.now-r.last_activity_at))+
   (run?'<p class="ad-n ad-wt">Don’t merge updates while it’s sending.</p>':'')+(stalled?'<p class="ad-n ad-no">No activity for over 2 minutes: tap Resume to continue from where it stopped.</p>':'')}
 $('#abState').innerHTML=h;show('abCompose',!!d&&(!r||paused));const ad=!!(d&&d.promo_id);show('abBL',!ad);show('abBtns',!ad);show('abAdB',ad);
 if(ad)$('#abAdB').innerHTML='Paid ad: the message and its button are the ones the user paid for.<br>'+(d.buttons[0]?esc(d.buttons[0].text)+' → '+esc(d.buttons[0].url):'No button');
 show('abStart',!r);$('#abStart').disabled=!ok;$('#abRes').disabled=!ok;set('abHint',ok?'':r?'Send a preview before Resume.':'Send a preview first: Start sends exactly what you previewed.');show('abHint',!ok);
 $('#abSil').checked=bc.silent;show('abCtl',!!r);show('abPause',run);show('abRes',!!r&&!run);
 clearInterval(tick);if(run||stalled)tick=setInterval(()=>{const e=$('#abFor');if(!e||!$('#wsAb').classList.contains('on'))clearInterval(tick);else e.textContent=dur(r)},1000)}
function drawBtns(){$('#abBtns').innerHTML=bc.buttons.map((b,i)=>`<div class="ad-bb"><div class="ad-f"><input class="ad-i" placeholder="Button text, e.g. «Open»" maxlength="80" value="${esc(b.text)}" data-bi="${i}" data-bf="text" aria-label="Button text"><button class="ad-del" type="button" data-a="bdel" data-id="${i}" aria-label="Delete">${ic('del')}</button></div><input class="ad-i" placeholder="https://t.me/your_link" inputmode="url" autocapitalize="off" value="${esc(b.url)}" data-bi="${i}" data-bf="url" aria-label="Button link"></div>`).join('');const d=bc.data.draft;show('abAdd',bc.buttons.length<3&&!(d&&d.promo_id))}
function drawAds(){const{run:r,draft:d}=bc.data,ads=bc.ads;show('abAdsC',ads.length);
 $('#abAds').innerHTML=ads.map(o=>`<div class="ad-p"><div class="ad-ph"><span>#${o.id} · ${day(o.created_at)}</span><span>${o.username?esc(o.username)+' · ':''}${o.telegram_id}</span></div><b class="t">${esc(o.title)}</b><p>${esc(o.description)}</p>${linkLine(o,'blink')}<div class="ad-m">${usd(o.price)}${o.sent_before?` · reached <b>${num(o.sent_before)}</b> before, goes on with the rest`:''}</div>`+
  (r&&r.promo_id===o.id?`<p class="ad-n ad-wt">This ad is the broadcast above (${r.status==='running'?'sending':r.status}).</p>`:d&&d.promo_id===o.id?'<p class="ad-n ad-ok">Loaded: send a preview above, then Start.</p>':r?'<p class="ad-n ad-wt">Finish or cancel the broadcast above to load this ad.</p>':btn('bload','Load','',`data-id="${o.id}"`))+'</div>').join('')}
const refresh=async()=>{apply(await api('broadcast/status'),dirty());return reShow('bch')};
async function preview(){const b=clean(bc.buttons);for(let i=0;i<b.length;i++){const n=[...b[i].text].length;if(!n||n>40){toast(`Button ${i+1}: text must be 1 to 40 characters`);return}if(!/^https:\/\/\S+$/i.test(b[i].url)){toast(`Button ${i+1}: the link must start with https://`);return}}
 try{apply(await api('broadcast/preview',{buttons:b,silent:bc.silent}));toast('Preview sent to the bot')}catch(e){if(e.data&&e.data.state)apply(e.data.state,true);throw e}}
async function start(b){const i=await api('broadcast/prepare'),m=Math.max(1,Math.ceil(i.audience/300)),h=i.last_started_at?Math.round((Date.now()-i.last_started_at)/36e5):24,d=bc.data.draft;
 ask(`${d.promo_id?'Send paid ad #'+d.promo_id:'Send this message'} to ${num(i.audience)} users?${i.resumed?`\n\nIt already reached ${num(i.sent_before)} players: it goes on with the ones it has not reached.`:''}\n\nIt takes about ${m<60?m+' min':mins(m*6e4)}. You can close the app meanwhile.`+(h<24?`\n\n⚠️ The last broadcast started ${Math.max(1,h)}h ago. Sending often makes users report the bot as spam.`:''),async()=>{apply(await api('broadcast/start'));toast('Broadcast started')},b)}
const ctl=async(a,t)=>{apply(await api('broadcast/'+a));toast(t);return reShow('bch')};

/* ---------- every button: data-a names its action ---------- */
const A={
 go:b=>{const k=b.dataset.k;if(k==='cast')return refresh().then(()=>openWs($('#wsAb')));go(k);if(OPEN.includes(k))load(k).catch(fail)},home:()=>{const b=$('#wsAb');if(b.classList.contains('on'))closeWs(b);home()},
 find:()=>{const n=id('adFind');if(n)find(n).catch(fail)},save:saveBalance,fold:()=>fold($('#adLinked').hidden),
 lkfind:lkFind,lktab:b=>{lkTab=b.dataset.k;return load('linked')},lkmore:()=>lkList(true),lklink:b=>link(+b.dataset.id,+b.dataset.m,b),lkoff:async b=>{await api('linked/unlink',{id:+b.dataset.id});return lkDone('Unlinked: this account can play again',b)},
 link2:()=>{const a=id('adLkA'),b=a&&id('adLkB');if(b)return link(a,b)},
 finduser:b=>{find(+b.dataset.id).catch(fail)},
 vipon:async()=>{const d=+val('adDays');if(!Number.isInteger(d)||d<1||d>365){toast('Enter 1 to 365 days');return}await api('user/vip',{id:found.telegram_id,days:d});toast(`VIP given for ${d} day${d===1?'':'s'}`);$('#adDays').value='';return reFind()},
 vipoff:()=>ask('Remove VIP from this user?'+(found.vip.paid?'\nIt was paid for, and the price is not given back.':''),async()=>{await api('user/vip',{id:found.telegram_id,days:0});toast('VIP removed');return reFind()}),
 ban:()=>setBan(true),unban:()=>setBan(false),pickban:b=>{$('#adBan').value=b.dataset.id},
 list:b=>{const k=b.dataset.k,s=$('#adS-'+k),on=s.hidden;s.hidden=!on;b.textContent=lists[k][+on];b.setAttribute('aria-expanded',on);if(on)return load(k)},
 newtask:()=>editTask(),ttab:b=>{tTab=b.dataset.k;return load('tasks')},tsec:b=>{tSec=b.dataset.k;tabs('atS',tSec)},tcancel:()=>closeWs($('#wsAt')),tsave:saveTask,
 tpin:async b=>{await api('tasks/pin',{id:+b.dataset.id,on:!!b.dataset.on});return fill.tasks()},tedit:b=>editTask(tasks.find(t=>t.id===+b.dataset.id)),
 tdel:b=>ask('Delete this task?',async()=>{await api('tasks/delete',{id:+b.dataset.id});return fill.tasks()}),
 promo:async()=>{const code=val('adCode'),currency=$('#adCur').value,w=val('adRew'),reward=currency==='usdt'?to6(w):+w,m=val('adMax');if(!code||!Number.isInteger(reward)||reward<=0){toast('Fill code and a valid reward');return}if(m&&!(+m>0&&Number.isInteger(+m))){toast(ERR.invalid_limit);return}
  const r=await api('promo/create',{code,reward,currency,max_uses:m?+m:null});toast('Promo code created: '+r.code);['adCode','adRew','adMax'].forEach(i=>{$('#'+i).value=''});return reShow('promo')},
 dd:()=>dd(!$('#adDD').classList.contains('open')),ddpick:b=>pick(b.dataset.k),
 pdel:b=>ask(`Delete the code ${b.dataset.id}?\nUsers who already used it keep their reward, and cannot use a new code with the same name.`,async()=>{await api('promo/delete',{code:b.dataset.id});toast('Code deleted');return fill.promo()}),
 link:async()=>{const name=val('adTrk');if(!name){toast('Enter a name');return}const r=await api('links/create',{name});toast('Link created: trk_'+r.code);$('#adTrk').value='';return reShow('links')},
 lcopy:async b=>{toast(await copyText(TRK+b.dataset.id)?'Link copied':'Could not copy the link')},
 ldel:b=>ask(`Delete the link trk_${b.dataset.id}?\nIt stops counting new users. Made again with the same name, its numbers come back.`,async()=>{await api('links/delete',{code:b.dataset.id});toast('Link deleted');return fill.links()}),
 resend:async()=>{const r=await api('withdraw/resend');toast(r.found?`Sent ${r.sent} of ${r.found}`:'No stuck withdrawals')},
 otab:b=>{oTab=b.dataset.k;rejecting=null;return load('orders')},olink:b=>{const o=orders.find(x=>x.id===+b.dataset.id);openLink(o.type==='task'?o.link:o.button_url)},
 aokon:b=>{aAsk={id:+b.dataset.id,a:'ok'};drawAmb();$('#adPay').focus()},anoon:b=>{aAsk={id:+b.dataset.id,a:'no'};drawAmb();$('#adANo').focus()},aoff:()=>{aAsk=null;drawAmb()},
 keep(){}, /* a tap inside an opened post does not close it */
 afold:async b=>{const u=ambU.find(x=>x.telegram_id===+b.dataset.id);if(!u)return;u.open=!u.open;drawAmb();if(!u.open||u.list)return;
  try{const d=await list('ambassador',{tab:'paid',user:u.telegram_id});u.list=d.items;ambs=ambs.concat(d.items)}catch(e){u.open=false;throw e}finally{if(ambU.includes(u))drawAmb()}},
 atab:b=>{aTab=b.dataset.k;aAsk=null;return load('amb')},alink:b=>openLink(ambs.find(x=>x.id===+b.dataset.id).link),
 apay:async b=>{const gold=payGold();try{await api('ambassador/resolve',{id:+b.dataset.id,action:'pay',gold,force:!!aAsk.force})}
  catch(e){if(e.message==='post_gone'){aAsk.force=true;set('adPayV','The post was deleted or the invite link was removed. Tap Pay again to pay anyway, or Cancel and Reject.')}throw e}
  aAsk=null;toast(num(gold)+' Gold paid');return fill.amb()},
 ano:async b=>{await api('ambassador/resolve',{id:+b.dataset.id,action:'reject',reason:val('adANo')});aAsk=null;toast('Rejected');return fill.amb()},
 orejon:b=>{rejecting=+b.dataset.id;drawOrders();$('#adWhy').focus()},orejoff:()=>{rejecting=null;drawOrders()},
 opost:b=>openLink(orders.find(x=>x.id===+b.dataset.id).post_url),
 orej:b=>{const i=+b.dataset.id,vip=orders.find(x=>x.id===i).vip_free_task_date;return resolve(i,{action:'reject',reason:val('adWhy')},vip?' rejected':' rejected and refunded')},
 ook:b=>{const o=orders.find(x=>x.id===+b.dataset.id),i=o.id;ask(o.type==='post'?`Publish order #${i} in Loot Rush News now?`:o.type==='broadcast'?`Approve order #${i}?\nIt waits in Broadcast → Paid ads until you send it.`:`Approve order #${i}?\nIts task goes live in Exclusive.`,()=>resolve(i,{action:'approve'},o.type==='post'?' published':o.type==='broadcast'?' approved: send it from Broadcast':' approved'))},
 bref:refresh,badd:()=>{if(bc.buttons.length<3)bc.buttons.push({text:'',url:''});drawBtns();drawBc()},bdel:b=>{bc.buttons.splice(+b.dataset.id,1);drawBtns();drawBc()},bprev:preview,bstart:start,
 bpause:()=>ctl('pause','Broadcast paused'),bresume:()=>ctl('resume','Broadcast resumed'),
 bcancel:()=>{const p=bc.data.run&&bc.data.run.promo_id;ask(p?`Stop paid ad #${p}?\nIt goes back to Paid ads. Loaded again, it goes only to the players it has not reached.`:'Cancel this broadcast?\nUsers not reached yet won’t get it, and it can’t be resumed.',()=>ctl('cancel',p?`Paid ad #${p} stopped: back in Paid ads`:'Broadcast cancelled'))},
 blink:b=>openLink(bc.ads.find(x=>x.id===+b.dataset.id).button_url),
 bload:b=>{const i=+b.dataset.id,d=bc.data.draft,go=async()=>{apply(await api('broadcast/load',{id:i}));toast(`Paid ad #${i} loaded: send a preview`);$('#wsAb .ws-sheet').scrollTop=0};if(d&&d.promo_id!==i)ask(`Load paid ad #${i}?\nIt replaces the message waiting in Broadcast.`,go);else return go()},
 top:()=>sheet.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
document.querySelectorAll('.ad').forEach(w=>w.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||b._busy)return;on1(b,A[b.dataset.a]).catch(fail)}));
$('#adUsdt').addEventListener('input',total);$('#adLock').addEventListener('input',total);$('#adFind').addEventListener('keydown',e=>{if(e.key==='Enter'){e.target.blur();on1(null,A.find).catch(fail)}});
$('#abSil').addEventListener('change',e=>{bc.silent=e.target.checked;drawBc()});$('#abBtns').addEventListener('input',e=>{const i=e.target.dataset;if(i.bf){bc.buttons[+i.bi][i.bf]=e.target.value;drawBc()}});
$('#wsAd').insertAdjacentHTML('beforeend',`<button class="ad-top" type="button" data-a="top" aria-label="Back to top">${ic('up')}</button>`);
sheet.addEventListener('scroll',()=>$('.ad-top').classList.toggle('on',sheet.scrollTop>sheet.clientHeight),{passive:true});
window.LRAdmin={open:(s,c,n,k,o)=>{srv=s;copyText=c;waiting=n;circle=o;stCache=stCache||k;home();openWs(pn)}};
})();
