/* Languages: turns the English page into the chosen language, on the phone. index.html loads this file only when a language other than English
   is used (see LRLang there); the texts of a language are in lang/<code>.json = {English: translation}.

   The code of the app writes English everywhere and knows nothing about languages: every text that appears is looked up here and replaced before
   it is painted; its English stays on the text node (_s), next to what we wrote (_o). A new text in the app needs a new line in every
   lang/<code>.json, or it stays in English.

   Keys:  "Convert"                    the whole text of one place, spaces collapsed
          "Next in {0}"                {0} {1} = numbers, times, amounts: anything without Latin letters
          "Loading {a}" "{b}"          {a} {b} = any text, translated too when it is a key itself · {r} = a text written by a person, never translated
          "{0} {m}"                    {m} = a short month (Jan … Dec); its name in the language comes from the phone,
                                       or from the key "Jan Feb … Dec" (12 names) where phones do not know them
          "Send <0> only"              a sentence with elements inside: <0> is the first element. It moves to its place in the translation and its own
                                       text is another key; an icon at either end is not counted
          "Mining@stat"                only for the element with id="stat", when one English word has two meanings
   Value: a text, or {one, two, few, many, other} chosen by the first number (Intl.PluralRules). In Arabic and Persian a value that begins with
   \u200e keeps the order of the English ("+50 Gold / …").

   Nothing moves: a text that would make its box, or the boxes around it, higher or fuller than the English does gets a smaller font (never under
   MIN px). A box that is as wide as its text may grow while its row has room. Arabic and Persian keep the layout too: only the words run
   from right to left. */
(function(){
const L=window.LRLang,MIN=8,LOW=.66,RTL=/^(ar|fa)$/,TALL=/^(hi|bn|th|my|zh)$/,AR=/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/,LAT=/[A-Za-z]/;
/* never translated: what people wrote (names, tasks, addresses), the admin's pages */
const SKIP='script,style,[translate=no],[dir=auto],bdi,.ws.ad,#tkEx .bd>b,#tkEx .bd>p,#tkPa .bd>b,#tkPa .bd>p,.fx-av,.fx-nm>b,.lb-av,.pp-av,.pp-ad,#pfName,#pfUser,#depAddr,#depMemo,#lgList';
/* boxes that never change with a text inside: nothing above them is measured */
const STOP='.view,.ws-sheet,.phone,.scroll,.stw,#games,.tk-pan,.bk,.wg';
let lang='en',rtl=false,tall=false,exact=new Map(),ctx=new Map(),pats=[],shapes=new Map(),plural=null;
const back=new Map(); /* our text → its English, for code that reads a text and writes it back */

/* ---------- the dictionary ---------- */
const flat=s=>s.replace(/\s+/g,' ').trim();
/* inside a right-to-left text every number and Latin word keeps its own order (Unicode isolates) */
const RUN=/[A-Za-z0-9+\-−@$≈#][A-Za-z0-9 :.,%+\-−\/@_$]*(?:[A-Za-z0-9%]|:\/\/)|[A-Za-z0-9]/g,ltr=s=>s.replace(RUN,'\u2066$&\u2069');
const MONTHS='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',MON=MONTHS.replace(/ /g,''),month=x=>{const i=MON.indexOf(x.slice(0,3))/3,own=exact.get(MONTHS);if(own)return own.v.split(' ')[i];try{return new Date(Date.UTC(2026,i,15)).toLocaleDateString(lang,{month:'short',timeZone:'UTC'})}catch(_){return x}};
const build=(v,vals,plain)=>{
  if(typeof v==='object'){const n=parseFloat(String(Object.values(vals)[0]).replace(/[^\d.]/g,''));v=v[plural?plural.select(n):n===1?'one':'other']||v.other}
  const r=rtl&&!plain&&v[0]!=='\u200e'&&(AR.test(v)||/\{m\}/.test(v));
  const o=v.replace(/\{(\d)\}/g,(_,k)=>vals[k]??'').split(/(\{\w\}|<\d>)/).map((p,i)=>{if(!(i%2))return r?ltr(p):p;
    if(p[0]==='<')return r?'\u2068'+p+'\u2069':p; /* the element decides its own direction */
    const k=p[1],x=vals[k]??'';if(k==='m')return month(x);const t=k==='r'?null:tr(x,plain);return t??(r?'\u2068'+x+'\u2069':x)}).join('');
  return r?'\u2067'+o+'\u2069':o};
/* the translation of a flat English text, null = none. The pattern found for a text is kept for all texts that differ in digits only (timers) */
const tr=(s,plain)=>{const e=exact.get(s);if(e!==undefined)return plain?build(e.v,{},true):e.o;if(!LAT.test(s))return null;
  const sh=s.replace(/\d+/g,'0');let p=shapes.get(sh),m=p&&p.re.exec(s);if(p===null)return null;
  if(!m){p=pats.find(q=>m=q.re.exec(s))||null;if(shapes.size>1500)shapes.clear();shapes.set(sh,p);if(!p)return null}
  const vals={};p.ks.forEach((k,i)=>{vals[k]=m[i+1]});return build(p.v,vals,plain)};
const learn=(code,dict)=>{lang=code;rtl=RTL.test(code);tall=TALL.test(code);exact=new Map();ctx=new Map();pats=[];shapes=new Map();
  try{plural=new Intl.PluralRules(code)}catch(_){plural=null}
  for(const k in dict){const v=dict[k],at=/^(.+)@([a-zA-Z]\w*)$/.exec(k);
    if(at&&!/[ ]/.test(at[2])){const c=ctx.get(at[1])||{};c[at[2]]=v;ctx.set(at[1],c);continue}
    if(!/\{\w\}/.test(k)){exact.set(k,{v});continue}
    const ks=[],re=k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{(\w)\}/g,(_,x)=>{ks.push(x);return x==='m'?'(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)':x==='r'?'([^]+)':/\d/.test(x)?'([^A-Za-z<>]+?)':'([^<>]+?)'});
    pats.push({re:new RegExp('^'+re+'$'),ks,v,n:k.replace(/\{\w\}/g,'').length+(/\{[a-z]\}/.test(k)?0:.5)})}
  pats.sort((a,b)=>b.n-a.n);
  exact.forEach((e,k)=>{e.o=build(e.v,{});back.set(e.o,k)});
  ctx.forEach((c,k)=>{for(const id in c){c[id]=build(c[id],{});back.set(c[id],k)}})};

/* ---------- replacing texts ---------- */
const src=n=>{const d=n.data;if(n._o===d)return n._s;const c=d.trim();if(exact.has(c))return d;const b=back.get(c);return b===undefined?d:b};
const icon=n=>!!n&&n.nodeType===1&&n.matches('svg,i,button,.goldCoin,.usdtCoin');
const put=(n,s,o)=>{n._s=s;n._o=o;if(n.data!==o)n.data=o};
const arrange=(el,list)=>{let at=el.firstChild;while(icon(at))at=at.nextSibling;for(const n of list){if(n===at)at=at.nextSibling;else el.insertBefore(n,at)}};
const undo=el=>{const t=el._t;el._t=null;t.more.forEach(n=>n.remove());arrange(el,t.nodes);t.nodes.forEach(n=>{if(n.nodeType===3)put(n,n._s,n._s)})};
/* the texts and elements of a sentence; an icon before or after them is not a part of it and stays where it is */
const nodesOf=el=>{const l=[...el.childNodes].filter(n=>n.nodeType===1||n.nodeType===3);while(icon(l[0]))l.shift();while(icon(l[l.length-1]))l.pop();return l};
/* a sentence with elements inside. true = it has a translation as a whole */
const sentence=el=>{let t=el._t;const now=nodesOf(el);
  if(t&&(now.length!==t.out.length||now.some((n,i)=>n!==t.out[i])))t=el._t=null; /* the app has written it again */
  const nodes=t?t.nodes:now;let key='',i=0,txt=false;
  for(const n of nodes)if(n.nodeType===3){const s=src(n);key+=s;if(LAT.test(s))txt=true}else key+='<'+i++ +'>';
  let v=txt&&i&&i<10?tr(flat(key)):null;
  if(v===null){if(t){nodes.forEach(n=>{if(n.nodeType===3)n._s=src(n)});undo(el)}return false}
  const els=nodes.filter(n=>n.nodeType===1),free=nodes.filter(n=>n.nodeType===3),more=t?t.more:[],spare=[...more],out=[],kept=[];
  v=v.replace(/\u2068<(\d)>\u2069/g,(s,k)=>els[k].tagName==='BR'?'\u2069<'+k+'>\u2067':s); /* every line sets its direction anew */
  const lead=/^\s/.test(key)?' ':'',tail=/\s$/.test(key)?' ':'';free.forEach(n=>{n._s=src(n)});
  (lead+v+tail).split(/<(\d)>/).forEach((p,j)=>{if(j%2)return out.push(els[p]);if(!p)return;let n=free.shift();if(!n){n=spare.shift()||document.createTextNode('');if(!more.includes(n))more.push(n);n._s=''}put(n,n._s,p);out.push(n)});
  for(const n of [...free,...spare]){put(n,n._s,'');out.push(n)}
  /* in a row of flex items each piece stands alone, so in a right-to-left language the row is filled from its other end */
  if(rtl&&/flex/.test(getComputedStyle(el).display)){out.reverse().forEach(n=>{if(n.nodeType===3){const x=n.data.replace(/^\u2067|\u2068$|^\u2069|\u2069$/g,'');put(n,n._s,AR.test(x)?'\u2067'+x+'\u2069':x)}})}
  el._t={nodes,more,out};arrange(el,out);queue.add(el);return true};
const text=n=>{const d=n.data,p=n.parentElement;if(!p||n._o===d)return;if(!LAT.test(d)&&!back.has(d.trim())){n._s=n._o=undefined;if(p._f)queue.add(p);return}
  if(p.closest(SKIP))return;if((p._t||p.firstElementChild)&&sentence(p))return;
  const s=src(n),c=flat(s);let t=ctx.get(c)?.[p.id]??tr(c);
  t=t===null?s:(/^\s/.test(s)?' ':'')+t+(/\s$/.test(s)?' ':'');put(n,s,t);if(t!==s||p._f)queue.add(p)};
const hint=e=>{const v=e.getAttribute('placeholder');if(!v||e._po===v)return;e._ps=v;const t=tr(flat(v));e._po=t??v;if(t)e.setAttribute('placeholder',t)};
const walk=root=>{if(root.nodeType===3)return text(root);if(root.nodeType!==1||root.closest(SKIP)&&!root.matches('input,textarea'))return;
  const w=document.createTreeWalker(root,5,{acceptNode:n=>n.nodeType===1&&n.tagName!=='INPUT'&&n.tagName!=='TEXTAREA'&&n.matches(SKIP)?2:1}),list=[];
  if(root.placeholder)hint(root);
  while(w.nextNode()){const n=w.currentNode;if(n.nodeType===3){if(LAT.test(n.data)||back.has(n.data.trim()))list.push(n)}else if(n.placeholder)hint(n)}
  list.forEach(text)};

/* ---------- fitting ---------- */
const queue=new Set(),wait=new Set(); /* wait: texts of places that are not shown; measured when they open */
let gen=0,raf=0;
const boxOf=e=>{while(e.parentElement&&getComputedStyle(e).display==='inline')e=e.parentElement;return e};
const restore=u=>{u._f.forEach(([e,fs,lh,was])=>{if(e.style.fontSize===fs){e.style.fontSize=was[0];e.style.lineHeight=was[1]}});u._f=null;u._r=1};
const size=(m,k)=>{const u=m.u;if(u._f)restore(u);u._r=k;if(k>=1)return;u._f=[];
  for(const [e,fs,lh] of m.els){const was=[e.style.fontSize,e.style.lineHeight];e.style.lineHeight=lh+'px';e.style.fontSize=(fs*k).toFixed(2)+'px';u._f.push([e,e.style.fontSize,lh,was])}};
const english=(m,on)=>{for(const el of m.ts){if(on){el._t.more.forEach(n=>n.remove());arrange(el,el._t.nodes)}else arrange(el,el._t.out)}
  for(const n of m.txt){const d=on?n._s:n._o;if(n.data!==d)n.data=d}};
/* Arabic and Indian letters reach lower than Latin ones: a box that hides what sticks out, or paints its letters with its background, gets a little room inside, taken back from the margin, so the dots
   under a letter are not cut and the box stays as high as it was */
const roomBelow=u=>{if(u._c)return;const c=getComputedStyle(u),fs=parseFloat(c.fontSize);if(c.overflowY==='visible'&&!/text/.test(c.webkitBackgroundClip)||/^(auto|scroll)$/.test(c.overflowY)||parseFloat(c.paddingBottom)>=fs*.35)return;
  u._c=[u.style.paddingBottom,u.style.marginBottom];const h=u.offsetHeight,mb=parseFloat(c.marginBottom)||0,d=Math.ceil(fs*.35);u.style.paddingBottom=parseFloat(c.paddingBottom)+d+'px';const g=u.offsetHeight-h;if(g)u.style.marginBottom=mb-g+'px'};
/* the fonts of the phone for Hindi, Bengali, Thai, Burmese and Chinese have higher lines than Inter: a text without a line height of its own gets the one Inter gives it */
const lines=e=>{if(e._h!==undefined)return;const c=getComputedStyle(e);if(c.lineHeight!=='normal')return;const fs=parseFloat(c.fontSize);e._h=e.style.lineHeight;e.style.lineHeight=(Math.round(fs*.96875)+Math.round(fs*.2412))/fs};
const rng=document.createRange();
/* what must not get bigger: [height, how much its content sticks out] */
const box=(e,seen)=>{let b=seen.get(e);if(!b)seen.set(e,b=[e.offsetHeight||0,Math.max(0,e.scrollWidth-e.clientWidth)]);return b};
const read=(m,seen)=>{const u=m.u,a=u.getBoundingClientRect(),[pl,pr]=m.pad;rng.selectNodeContents(u);const r=rng.getBoundingClientRect();
  return {own:box(u,seen),x:Math.max(0,a.left+pl-r.left,r.right-a.right+pr),w:r.width,h:r.height,by:m.by.map(e=>box(e,seen))}};
const over=(a,b)=>a[0]>b[0]||a[1]>b[1]+1,own=m=>over(m.now.own,m.en.own)||m.now.x>m.en.x+(m.cut?.1:1)||m.u.tagName==='BUTTON'&&m.now.h>m.en.h*1.5,worse=m=>m.by.filter((e,i)=>over(m.now.by[i],m.en.by[i])),
  /* a text is to blame for a box around it unless another part of that box is the one that got fuller */
  around=(m,all)=>worse(m).some(e=>!e.contains(m.u)||![...e.children].some(c=>all.has(c)&&!c.contains(m.u)));
const readAll=ms=>{const seen=new Map();ms.forEach(m=>{m.now=read(m,seen)})};
const fit=()=>{raf=0;changes(mo.takeRecords());if(!queue.size)return;const us=new Set(),ms=[];
  for(const e of queue){if(!e.isConnected)continue;if(!e.getClientRects().length){if(e.textContent)wait.add(e);continue}us.add(boxOf(e))}queue.clear();
  if(rtl||tall)us.forEach(roomBelow);
  for(const u of us){const key=gen+innerWidth+u.textContent.replace(/\d/g,'0');if(u._k===key&&!u._f?.some(([e,fs])=>e.style.fontSize!==fs))continue;u._k=key;if(u._f)restore(u);
    const w=document.createTreeWalker(u,4),els=new Set(),m={u,ts:[],txt:[],els:[],by:[]};let changed=false;
    while(w.nextNode()){const n=w.currentNode;if(n._o===undefined&&!n.data.trim())continue;const p=n.parentElement;if(p!==u&&boxOf(p)!==u)continue;els.add(p);if(n._o!==undefined&&n._o!==n._s){changed=true;m.txt.push(n)}if(p._t&&!m.ts.includes(p))m.ts.push(p)}
    if(!changed)continue;els.add(u);if(tall)els.forEach(lines);const cu=getComputedStyle(u),f=k=>parseFloat(cu[k])||0;m.cut=rtl&&cu.textOverflow==='ellipsis';const p0=u.tagName==='BUTTON'?6:0;m.pad=[Math.max(p0,f('paddingLeft')+f('borderLeftWidth')),Math.max(p0,f('paddingRight')+f('borderRightWidth'))];
    for(const e of els){const c=getComputedStyle(e),fs=parseFloat(c.fontSize);m.els.push([e,fs,parseFloat(c.lineHeight)||Math.round(fs*121)/100])}
    m.lo=Math.min(1,Math.max(LOW,MIN/Math.min(...m.els.map(e=>e[1]))));
    for(let p=u,i=0;i<4&&!p.matches(STOP)&&(p=p.parentElement);i++){if(p.matches(STOP))break;m.by.push(p);const c=p.childElementCount<13&&getComputedStyle(p);if(c&&/flex|grid/.test(c.display)&&!/column/.test(c.flexDirection))for(const c of p.children)if(c!==u&&c.offsetHeight!==undefined&&!m.by.includes(c))m.by.push(c)}
    ms.push(m)}
  if(!ms.length)return mo.takeRecords();
  readAll(ms);ms.forEach(m=>{m.ar=m.now});ms.forEach(m=>english(m,true));readAll(ms);ms.forEach(m=>{m.en=m.now;m.now=m.ar;if(m.cut){m.en.x=0;m.en.own=[m.en.own[0],0]}});ms.forEach(m=>english(m,false));
  /* cut: '…' stands at the right end, where an Arabic text begins, so such a text has to fit even if the English does not */
  /* 1. every text in its own box: the biggest font that fits, halving the range for all of them together */
  let work=ms.filter(m=>m.lo<1&&own(m));if(work.length){work.forEach(m=>{m.a=m.lo;m.b=1;size(m,m.a)});
    for(let i=0;i<5;i++){work.forEach(m=>size(m,m.k=(m.a+m.b)/2));readAll(work);work.forEach(m=>{own(m)?m.b=m.k:m.a=m.k})}work.forEach(m=>size(m,m.a));readAll(ms)}
  /* 2. the boxes around: while one of them is fuller than in English, the texts in it that are wider than the English get smaller, step by step */
  for(let i=0;i<9;i++){const all=new Set(ms.flatMap(worse));work=ms.filter(m=>around(m,all)&&(m.now.w>m.en.w+.5||m.now.own[0]>m.en.own[0]||m.now.x>m.en.x+1)&&(m.u._r||1)>m.lo);if(!work.length)break;work.forEach(m=>size(m,Math.max(m.lo,(m.u._r||1)-.045)));readAll(ms)}
  ms.forEach(m=>{m.u._bad=own(m)||worse(m).length>0});mo.takeRecords()};
const later=()=>{if(!raf&&queue.size)raf=requestAnimationFrame(fit)};

/* ---------- following the page ---------- */
const changes=list=>{for(const r of list){const t=r.target;
  if(r.type==='characterData')text(t);
  else if(r.type==='childList'){let own=false;for(const n of r.addedNodes)if(n.isConnected&&n.parentNode===t){if(n.nodeType===3&&!own){own=true;text(n)}else walk(n)}}
  else if(r.attributeName==='placeholder')t.closest('.ws.ad')||hint(t);
  else if(wait.size)for(const e of wait)if(!e.isConnected)wait.delete(e);else if(t.contains(e)&&e.getClientRects().length){wait.delete(e);queue.add(e)}}};
const mo=new MutationObserver(l=>{changes(l);const rest=mo.takeRecords();rest.length=0;later()});
const again=()=>{if(lang==='en')return;gen++;const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode;if(n._o!==undefined&&n._o!==n._s&&n.parentElement)queue.add(n.parentElement)}later()};
let wide=innerWidth,ft=0;addEventListener('resize',()=>{if(innerWidth!==wide){wide=innerWidth;again()}}); /* a keyboard changes the height only */
document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>{clearTimeout(ft);ft=setTimeout(again,150)});
/* back to the English page */
const clear=()=>{mo.disconnect();wait.clear();queue.clear();const w=document.createTreeWalker(document.body,5),ts=[],txt=[];
  while(w.nextNode()){const n=w.currentNode;if(n.nodeType===3){if(n._o!==undefined)txt.push(n)}else{if(n._f)restore(n);if(n._c){n.style.paddingBottom=n._c[0];n.style.marginBottom=n._c[1];n._c=null}if(n._h!==undefined){n.style.lineHeight=n._h;n._h=undefined}n._k=n._bad=undefined;if(n._t)ts.push(n);if(n._po){n.setAttribute('placeholder',n._ps);n._po=n._ps=undefined}}}
  ts.forEach(undo);txt.forEach(n=>{if(n.data===n._o&&n._s!==undefined)n.data=n._s;n._s=n._o=undefined})};
/* the whole page at once. t = for texts outside the page: Telegram's windows, shared messages, drawings */
L.use=(code,dict)=>{clear();if(code==='en'){lang='en';L.t=s=>s;return}
  learn(code,dict);L.t=s=>tr(flat(s),true)??s;walk(document.body);mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','placeholder']});
  later()};
})();
