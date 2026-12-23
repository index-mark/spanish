/* Plaza Mayor: all interactive parts. No libraries, no tracking, works offline. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const btn=(c,h,f)=>{const b=el('button',c,h);b.type='button';if(f)b.addEventListener('click',f);return b;};
document.documentElement.classList.add('js');
const LS=window.PM_LESSONS||[],EX=window.PM_EX||{},byId=Object.fromEntries(LS.map(l=>[l.id,l]));

{const c=$('.top nav [aria-current]');if(c){const n=c.parentNode;n.scrollLeft=c.offsetLeft-n.offsetLeft-n.clientWidth/2+c.offsetWidth/2;}}

/* ---------- saved progress ---------- */
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('pm.'+k));return v==null?d:v;}catch(e){return d;}},set(k,v){try{localStorage.setItem('pm.'+k,JSON.stringify(v));}catch(e){}}};
let prog=store.get('prog',{}),miss=store.get('miss',[]),trd=store.get('tr',{});
const doneN=id=>(prog[id]||[]).filter(Boolean).length,/* litm: cities switched on (1) or off (-1) by hand */litm=store.get('litm',{}),isLit=id=>litm[id]===1||litm[id]!==-1&&doneN(id)>=3,isGold=id=>EX[id]&&doneN(id)>=EX[id].length;
miss=miss.filter(k=>LS.length&&EX[k.split(':')[0]]||!Object.keys(EX).length);
const setMiss=(key,on)=>{if(!key||!EX[key.split(':')[0]])return;miss=miss.filter(k=>k!==key);if(on)miss.push(key);store.set('miss',miss);};
/* mistakes: exercise keys are in miss, details and game mistakes in gm, how well each lesson goes in gst */
let gm=store.get('gm',{});const gst=store.get('gst',{}),isEx=k=>!k.includes('|');
const isMiss=k=>isEx(k)?miss.includes(k):!!gm[k],missDel=k=>{delete gm[k];store.set('gm',gm);if(isEx(k))setMiss(k,false);};
const mark=(k,ok,a)=>{if(!k)return;if(isEx(k)){const id=k.split(':')[0],s=gst[id]=gst[id]||[0,0];s[ok?0:1]++;if(s[0]+s[1]>20){s[0]*=.7;s[1]*=.7;}store.set('gst',gst);}
 if(!ok){const o=gm[k]||{};gm[k]={n:(o.n||0)+1,ok:0,a:a||o.a||'',d:Date.now(),t:Date.now()};if(isEx(k))setMiss(k,true);}else if(isMiss(k)){const o=gm[k]=gm[k]||{n:1,a:''};o.ok=(o.ok||0)+1;o.t=Date.now();if(o.ok>1){missDel(k);return;}}else return;store.set('gm',gm);};
const study=id=>{if(!byId[id])return;const s=store.get('std',{}),d=dayN();if(s[id]!==d){s[id]=d;store.set('std',s);}};
const missList=()=>[...new Set([...miss,...Object.keys(gm).filter(k=>!isEx(k))])].map(k=>Object.assign({key:k,d:0,ok:0,a:''},gm[k])).sort((x,y)=>y.d-x.d);

/* ---------- streak: how many things you did each day ---------- */
const dayN=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);};
const act=()=>store.get('act',{});
const bump=n=>{const a=act(),d=dayN();a[d]=(a[d]||0)+(n||1);Object.keys(a).sort((x,y)=>y-x).slice(400).forEach(k=>delete a[k]);store.set('act',a);document.dispatchEvent(new Event('pmact'));};
const streak=()=>{const a=act();let d=dayN(),n=0;if(!a[d])d--;while(a[d]){n++;d--;}return n;};
/* paper streamers when something is finished */
const party=(x,y)=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=document.createElement('div');c.className='party';c.setAttribute('aria-hidden','true');const P=['#ffc533','#c9203f','#1e7fb8','#3a9160','#7f67b5','#ff8f5a'];x=x==null?innerWidth/2:x;y=y==null?innerHeight/3:y;for(let i=0;i<46;i++){const p=document.createElement('i'),a=Math.random()*6.283,v=90+Math.random()*230;p.style.cssText='left:'+x+'px;top:'+y+'px;background:'+P[i%6]+';--x:'+(Math.cos(a)*v).toFixed()+'px;--y:'+(Math.sin(a)*v-120).toFixed()+'px;--r:'+(Math.random()*900-450).toFixed()+'deg;animation-delay:'+(Math.random()*.12).toFixed(2)+'s'+(i%3?'':';border-radius:50%');c.append(p);}document.body.append(c);setTimeout(()=>c.remove(),1700);};

/* ---------- text helpers ---------- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i lang="es">$1</i>').replace(/\[([^\]]+)\]/g,'<mark>$1</mark>');
const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/[¿?¡!.,;:“”"«»()…–—]/g,' ').replace(/[’']/g,'').replace(/\s+/g,' ').trim();
const bare=s=>norm(s).normalize('NFD').replace(/[\u0301\u0308]/g,'').normalize('NFC');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const cap=s=>s.replace(/^([¿¡]?)(.)/,(m,a,b)=>a+b.toUpperCase());

/* ---------- day and night ---------- */
const th=$('#theme'),isNight=()=>{const t=document.documentElement.dataset.theme;return t?t==='night':matchMedia('(prefers-color-scheme:dark)').matches;};
const thl=()=>{if(th){th.classList.toggle('isn',isNight());th.setAttribute('aria-label',isNight()?'Switch to day colours':'Switch to night colours');}};thl();
if(th)th.addEventListener('click',()=>{const t=isNight()?'day':'night';document.documentElement.dataset.theme=t;try{localStorage.setItem('pm.theme',t);}catch(e){}thl();});

/* ---------- listening: uses the Spanish voice of the device ---------- */
const syn=window.speechSynthesis;let voice=null,cur=null,esV=[];
const pick=()=>{const v=syn?syn.getVoices():[];esV=v.filter(x=>/^es([-_]|$)/i.test(x.lang));const want=store.get('voice','');voice=esV.find(x=>x.name===want)||esV.find(x=>/es[-_]ES/i.test(x.lang)&&/natural|google|premium|enhanced|mejorada/i.test(x.name))||esV.find(x=>/es[-_]ES/i.test(x.lang))||esV[0]||null;document.documentElement.classList.toggle('novoice',!syn||(v.length>0&&!voice));document.dispatchEvent(new Event('pmvoices'));};
// “alto/a” is read “alto, alta”
const readable=s=>s.replace(/([\p{L}]+)o\/a(?![\p{L}])/gu,'$1o, $1a').replace(/([\p{L}]+r)\/a(?![\p{L}])/gu,'$1, $1a').replace(/…/g,' ');
let seq=0;
function speak(text,btn,rate){if(!syn||document.documentElement.classList.contains('novoice'))return false;const my=++seq;syn.cancel();if(cur)cur.classList.remove('playing');cur=btn||null;if(btn)btn.classList.add('playing');const done=()=>{if(my===seq&&cur){cur.classList.remove('playing');cur=null;}};
 const q=(readable(text).match(/[^.!?]+[.!?]*/g)||[text]).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s));setTimeout(()=>{if(my!==seq)return;syn.resume&&syn.resume();q.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s);if(voice)u.voice=voice;u.lang=voice?voice.lang:'es-ES';u.rate=rate||.9;if(i===q.length-1)u.onend=done;u.onerror=done;syn.speak(u);});},40);return true;}
const hush=()=>{seq++;if(syn)syn.cancel();if(cur)cur.classList.remove('playing');cur=null;};
if(syn){pick();if(syn.addEventListener)syn.addEventListener('voiceschanged',pick);else syn.onvoiceschanged=pick;}else document.documentElement.classList.add('novoice');
document.addEventListener('click',e=>{const b=e.target.closest('.say');if(!b)return;if(b===cur){hush();return;}speak(b.dataset.say||(b.hasAttribute('data-part')?$('.ptext',b.closest('.part')).textContent:''),b,b.dataset.rate?+b.dataset.rate:0);});

document.addEventListener('click',e=>{const b=e.target.closest('.tog');if(!b)return;const t=b.closest('section').querySelector('.tr');t.hidden=!t.hidden;b.textContent=t.hidden?'Show the English':'Hide the English';});

/* ---------- accent keys ---------- */
function accents(input){const d=el('span','acts ak');d.style.margin=0;d.addEventListener('mousedown',e=>e.preventDefault());'áéíóúñü'.split('').forEach(c=>d.append(btn('key2',c,()=>{const a=input.selectionStart,b=input.selectionEnd;input.value=input.value.slice(0,a)+c+input.value.slice(b);input.focus();input.setSelectionRange(a+1,a+1);})));return d;}

/* ---------- one question. cb(firstTryRight) runs once, when it is finished ---------- */
function item(k,it,cb){
 const w=el('div','it'),fb=el('p','fb');fb.setAttribute('aria-live','polite');let tries=0,fin=false;
 const end=(ok,msg)=>{if(fin)return;fin=true;bump();fb.className='fb y';fb.innerHTML=msg;cb(ok);};
 const bad=m=>{tries++;fb.className='fb n';fb.innerHTML=m;};
 const why=x=>x?' '+rich(x):'';
 if(k==='C'){
  const[s,o,x]=it,ops=o.split('|'),good=ops[0],q=el('p','q');q.innerHTML=rich(s).replace('___','<span class="blank">&nbsp;</span>');if(!/[áéíóúñ¿¡]|___|\*/.test(s)&&/^(You|Your|Some|A friend|It)/.test(s))q.innerHTML='<span class="en">'+rich(s)+'</span>';
  const r=el('div','opts'+(s.includes('___')?' es':''));
  shuffle(ops).forEach(t=>{const b=btn('o',esc(t),()=>{if(fin)return;if(t===good){b.classList.add('good');$$('button',r).forEach(z=>{z.disabled=true;if(z!==b&&!z.classList.contains('bad'))z.classList.add('off');});const g=$('.blank',q);if(g){g.textContent=t==='—'?'(nothing)':t;g.classList.add('f');}end(!tries,'<b>'+(tries?'That’s it.':'Right.')+'</b>'+why(x));}else{b.classList.add('bad');b.disabled=true;bad('<b>Not this one.</b> Try again.');}});r.append(b);});
  w.append(q,r,fb);
 }
 if(k==='T'){
  const[s,a,x]=it,acc=a.split('/'),q=el('p','q'),inp=el('input','ti');inp.type='text';inp.autocomplete='off';inp.autocapitalize='off';inp.spellcheck=false;inp.lang='es';inp.setAttribute('aria-label','Your answer');
  const[pre,post]=s.split('___');q.innerHTML='<span class="a"></span><span class="b"></span>';$('.a',q).innerHTML=rich(pre);$('.b',q).innerHTML=rich(post||'');$('.a',q).after(inp);
  const ac=el('div','acts'),finish=(ok,m)=>{inp.value=inp.value&&acc.some(z=>norm(z)===norm(inp.value))?inp.value:acc[0];inp.readOnly=true;inp.classList.remove('bad');inp.classList.add('good');ac.remove();end(ok,m);};
  const go=()=>{const v=norm(inp.value);if(!v||fin)return;if(acc.some(z=>norm(z)===v))finish(!tries,'<b>'+(tries?'That’s it.':'Right.')+'</b>'+why(x));
   else if(acc.some(z=>bare(z)===bare(v))){fb.className='fb n';fb.innerHTML='<b>Very close.</b> The letters are right; check the accents.';inp.focus();if(!show.isConnected)ac.append(show);}
   else{bad('<b>Not yet.</b> '+(tries>1?'Look at the rule above, or see the answer.':'Check the person and the ending.'));inp.classList.add('bad');if(!show.isConnected)ac.append(show);}};
  const show=btn('link','Show the answer',()=>{inp.value='';finish(false,'<b>The answer is “'+esc(acc[0])+'”.</b>'+why(x));});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});inp.addEventListener('input',()=>inp.classList.remove('bad'));
  ac.append(btn('go','Check',go),accents(inp));w.append(q,ac,fb);
 }
 if(k==='O'){
  const[s,en,...alt]=it,clean=s.replace(/[¿?¡!.,]/g,''),toks=clean.split(' ').map((t,i)=>i===0&&!/^(Carmen|Nora|Paco|Samir)$/.test(t)?t.toLowerCase():t),acc=[s,...alt].map(norm);
  let sh=shuffle(toks);for(let n=0;n<9&&norm(sh.join(' '))===norm(s);n++)sh=shuffle(toks);
  const ln=el('div','line'),r=el('div','opts es');ln.setAttribute('aria-label','Your sentence');
  const check=()=>{if(r.children.length)return;const v=norm($$('.o',ln).map(b=>b.textContent).join(' '));if(acc.includes(v)){const ok=[s,...alt][acc.indexOf(v)];$$('.o',ln).forEach(b=>{b.disabled=true;b.classList.add('good');});sh2.remove();end(!tries,'<b>'+(tries?'That’s it.':'Right.')+'</b> <i lang="es">'+esc(cap(ok))+(/[?!]$/.test(ok)?'':'.')+'</i>');}else{bad('<b>The order isn’t right yet.</b> Tap a word to take it out.');ln.classList.remove('shake');void ln.offsetWidth;ln.classList.add('shake');w.append(sh2);}};
  const sh2=btn('link','Show the answer',()=>{ln.textContent='';r.textContent='';toks.forEach(t=>{const b=btn('o good',esc(t));b.disabled=true;ln.append(b);});sh2.remove();end(false,'<b>Here it is.</b> <i lang="es">'+esc(cap(s))+(/[?!]$/.test(s)?'':'.')+'</i>');});
  sh.forEach(t=>{const b=btn('o',esc(t),()=>{if(fin)return;(b.parentNode===r?ln:r).append(b);check();});r.append(b);});
  w.append(el('p','q','<span class="en">'+esc(en)+'</span>'),ln,r,fb);
 }
 if(k==='X'){
  const[s,fix,x]=it,q=el('p','q'),m=s.match(/^(.*?)\*(.+?)\*(.*)$/),add=(t,wrong)=>t.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){q.append(p);return;}const lead=p.match(/^[¿¡“–(]*/)[0],tail=p.slice(lead.length).match(/[.,;:!?”)]*$/)[0],core=p.slice(lead.length,p.length-tail.length);if(lead)q.append(lead);
   if(core){const b=btn('tok',esc(core),()=>{if(fin)return;if(wrong){$$('.tok',q).forEach(z=>{z.disabled=true;if(z.dataset.w)z.classList.add('good');});end(!tries,'<b>'+(tries?'That’s it.':'Found it.')+'</b> Correct: <b lang="es">'+esc(fix)+'</b>.'+why(x));}else{b.classList.add('bad');bad('<b>That word is fine.</b> Try another one.');}});if(wrong)b.dataset.w=1;q.append(b);}if(tail)q.append(tail);});
  add(m[1]);add(m[2],true);add(m[3]);w.append(q,fb);
 }
 if(k==='M'){
  const L=el('div'),R=el('div'),p=el('div','pairs');let sel=null,left=it.length;
  const hit=(b,side)=>{if(fin||b.disabled)return;if(!sel||sel.side===side){if(sel)sel.b.classList.remove('sel');sel={b,side};b.classList.add('sel');return;}
   const a=sel.b;a.classList.remove('sel');sel=null;if(a.dataset.i===b.dataset.i){[a,b].forEach(z=>{z.classList.add('good');z.disabled=true;});fb.textContent='';if(!--left)end(!tries,'<b>All matched.</b>');}else{bad('<b>Those two don’t match.</b> Try again.');[a,b].forEach(z=>{z.classList.remove('shake');void z.offsetWidth;z.classList.add('shake');});}};
  const mk=(t,i,s)=>{const b=btn('o',esc(t),()=>hit(b,s));b.dataset.i=i;return b;};
  it.forEach((x,i)=>L.append(mk(x[0],i,0)));shuffle(it.map((x,i)=>[x[1],i])).forEach(([t,i])=>R.append(mk(t,i,1)));p.append(L,R);w.append(p,fb);
 }
 if(k==='S'){
  const bank=el('div','opts es'),bs=el('div','bks');let sel=null;const all=shuffle(Object.entries(it).flatMap(([b,v])=>v.split('|').map(t=>[t,b])));
  const choose=b=>{$$('.o',bank).forEach(z=>z.classList.toggle('sel',z===b));sel=b||null;};
  all.forEach(([t,b])=>{const c=btn('o',esc(t),()=>choose(c));c.dataset.b=b;bank.append(c);});choose(bank.firstChild);
  Object.keys(it).forEach(n=>{const k2=btn('bk','<b>'+esc(n)+'</b>',()=>{if(!sel||fin)return;if(sel.dataset.b===n){k2.append(el('span','',esc(sel.textContent)));const nx=sel.nextSibling||sel.previousSibling;sel.remove();choose(nx);fb.textContent='';if(!bank.children.length){bank.remove();end(!tries,'<b>All sorted.</b>');}}else{bad('<b>“'+esc(sel.textContent)+'” doesn’t go there.</b> Try another group.');k2.classList.remove('shake');void k2.offsetWidth;k2.classList.add('shake');}});bs.append(k2);});
  w.append(bank,bs,fb);
 }
 if(k==='V'){
  const[s,t,x]=it,q=el('p','q',esc(s));q.lang='es';const r=el('div','opts');r.lang='es';
  [['Verdadero',1],['Falso',0]].forEach(([n,v])=>{const b=btn('o',n,()=>{if(fin)return;$$('button',r).forEach(z=>z.disabled=true);const ok=v===t;b.classList.add(ok?'good':'bad');if(!ok)$$('button',r)[t?0:1].classList.add('good');end(ok,'<b>'+(ok?'Right.':'<span lang="es">Es '+(t?'verdadero':'falso')+'.</span>')+'</b> '+why(x));if(!ok)fb.className='fb n';});r.append(b);});
  w.append(q,r,fb);
 }
 if(k==='R'){
  const done=el('ol','rdone'),r=el('div','ropts');let n=0;shuffle(it.map((t,i)=>[t,i])).forEach(([t,i])=>{const b=btn('o',esc(t),()=>{if(fin)return;if(i===n){done.append(el('li','',esc(t)));b.remove();fb.textContent='';if(++n===it.length)end(!tries,'<b>'+(tries?'That is the order.':'Right order, first time.')+'</b>');}else{bad('<b>Something happens before that.</b>');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');}});b.lang='es';r.append(b);});done.lang='es';w.append(done,r,fb);
 }
 if(k==='G'){
  const q=el('p','q gq'),bank=el('div','opts es');q.lang='es';const gs=[];it.split(/\[([^\]]+)\]/).forEach((t,i)=>{if(i%2){const g=btn('gblank','&nbsp;',()=>{if(fin||g.dataset.ok)return;cur1(g);});g.dataset.a=t;g.setAttribute('aria-label','Gap '+(gs.length+1));gs.push(g);q.append(g);}else q.append(t);});
  const cur1=g=>gs.forEach(z=>z.classList.toggle('cur',z===g));cur1(gs[0]);
  shuffle(gs.map(g=>g.dataset.a)).forEach(t=>{const b=btn('o',esc(t),()=>{const g=gs.find(z=>z.classList.contains('cur'));if(!g||fin)return;if(g.dataset.a===t){g.textContent=t;g.dataset.ok=1;g.classList.add('ok');b.remove();fb.textContent='';const nx=gs.find(z=>!z.dataset.ok);cur1(nx);if(!nx){bank.remove();end(!tries,'<b>The summary is complete.</b>');}}else{bad('<b>“'+esc(t)+'” doesn’t fit there.</b> Try another word, or tap another gap.');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');}});b.lang='es';bank.append(b);});
  w.append(q,bank,fb);
 }
 if(k==='L'){
  const[s,en]=it,vo=()=>!document.documentElement.classList.contains('novoice'),q=el('p','q lq'),inp=el('input','ti wide'),ac=el('div','acts');inp.type='text';inp.autocomplete='off';inp.autocapitalize='off';inp.spellcheck=false;inp.lang='es';inp.setAttribute('aria-label','What you hear');
  const p1=btn('lplay','Listen',()=>speak(s,p1)),p2=btn('link','Slowly',()=>speak(s,p2,.6));q.append(p1,p2,el('span','lhint',esc(en)));
  const nv=el('p','lnv','Your device has no Spanish voice, so translate this one: <b>'+esc(en)+'</b>');q.classList.add('hasv');
  const paint=()=>{const a=norm(inp.value).split(' '),b=s.split(' ');return b.map((t,i)=>bare(a[i]||'')===bare(t)?esc(t):'<ins>'+esc(t)+'</ins>').join(' ');},fin1=(ok,m)=>{inp.value=s;inp.readOnly=true;inp.classList.remove('bad');inp.classList.add('good');ac.remove();end(ok,m);};
  const go=()=>{const v=norm(inp.value);if(!v||fin)return;if(v===norm(s))fin1(!tries,'<b>Every word right.</b> '+esc(en));else if(bare(v)===bare(s))fin1(!tries,'<b>You heard it all.</b> Look at the accents: <i lang="es">'+esc(s)+'</i>');else{bad('<b>Not quite.</b> '+(tries>1?'Look: <i lang="es">'+paint()+'</i>':'Listen once more, slowly.'));inp.classList.add('bad');if(!show.isConnected)ac.append(show);}};
  const show=btn('link','Show the answer',()=>fin1(false,'<b lang="es">'+esc(s)+'</b> '+esc(en)));
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});inp.addEventListener('input',()=>inp.classList.remove('bad'));ac.append(btn('go','Check',go),accents(inp));w.append(q,nv,inp,ac,fb);
 }
 return w;
}
/* ---------- a whole exercise: list of questions ---------- */
const asItems=e=>(e.k==='M'||e.k==='S')?[e.items]:e.items,NOMISS='MSVRGL';
function exercise(e,id,i,onDone){
 const b=el('section','ex'),its=asItems(e),h=el('h4','',esc(e.q)),c=el('small','',''),was=(prog[id]||[])[i];let n=0,ok=0;
 const upd=()=>{c.textContent=n<its.length?(was&&!n?'Done before':n?n+' of '+its.length:its.length>1?its.length+' questions':''):its.length>1?ok+' of '+its.length+' first time':'Done';};
 h.append(c);b.append(h);its.forEach((it,j)=>b.append(item(e.k,it,r=>{n++;study(id);if(r)ok++;if(!NOMISS.includes(e.k))mark(id+':'+i+':'+j,r);if(n===its.length){b.classList.add('exdone');onDone();}upd();})));upd();return b;
}

/* ---------- counts shown around the site ---------- */
function counts(){$$('[data-count]').forEach(e=>{const l=LS.filter(x=>x.lv===e.dataset.count),n=l.filter(x=>isLit(x.id)).length;e.textContent=n?n+' of '+l.length+' lit':l.length+' lessons';});$$('[data-id]').forEach(a=>{a.classList.toggle('lit',isLit(a.dataset.id));a.classList.toggle('gold',isGold(a.dataset.id));});}
counts();

/* ---------- home ---------- */
if($('#map')){
 const card=$('#citycard'),show=id=>{const l=byId[id];if(!l)return;card.className='card lv-'+l.lv;card.innerHTML='<b>'+esc(l.city)+'</b><p><a href="'+l.lv+'.html#'+l.id+'">'+l.lv.toUpperCase()+' lesson '+l.n+': '+esc(l.t)+'</a>'+(isLit(id)?' (lit)':'')+'</p><p lang="es">'+esc(l.post)+'</p>';$$('.dot').forEach(d=>d.classList.toggle('on',d.dataset.id===id));};
 const touch=matchMedia('(hover:none)').matches;
 $$('.dot').forEach(d=>{d.addEventListener('mouseenter',()=>show(d.dataset.id));d.addEventListener('focus',()=>show(d.dataset.id));d.addEventListener('click',e=>{if(touch){e.preventDefault();show(d.dataset.id);card.scrollIntoView({block:'nearest'});}});});
 const next=LS.find(l=>!isLit(l.id)),n=LS.filter(l=>isLit(l.id)).length,started=Object.keys(prog).length;
 show((next||LS[0]).id);$('#lit').textContent=n?n+' of '+LS.length+' cities are lit.':'No city is lit yet. Finish a lesson to light the first one.';
 if(next&&started){const g=$('#go');g.href=next.lv+'.html#'+next.id;g.textContent='Continue in '+next.city;}
 if(!next){const g=$('#go');g.href='practice.html';g.textContent='Practise everything';}
 const rs=$('#reset');if(rs)rs.remove();
}

/* ---------- today: the daily challenge and your numbers ---------- */
if($('#daily')){
 const box=$('#daily'),D=dayN(),DY=()=>store.get('daily',{})
 const lvl=()=>{const o=['a1','a2','b1','b2','c1','c2'];let m=0;LS.forEach(l=>{if(isLit(l.id))m=Math.max(m,o.indexOf(l.lv));});return o[m];};
 /* what you studied today and in the two days before: lessons (std) and flashcards (vc2) */
 const recent=()=>{const st=store.get('std',{}),L=LS.filter(l=>st[l.id]>=D-2),vc=store.get('vc2',{})||{},W=(window.PM_VOC||[]).filter(v=>v[2]!=='s'&&(c=>c&&['r','w'].some(k=>c[k]&&c[k].t>=today-2))(vc[v[0]+':'+v[3]]));return{L,W};},today=Math.floor(Date.now()/864e5);
 const pickDay=()=>{const{L,W}=recent(),r=[],has={},put=q=>{if(r.length<10&&!has[q.key]){has[q.key]=1;r.push(q);}},of=l=>shuffle(EX[l.id].flatMap((e,i)=>'CTOX'.includes(e.k)?e.items.map((it,j)=>({k:e.k,it,head:l.t,id:l.id,key:l.id+':'+i+':'+j})):[]));
  /* words: at most three when there are lessons too */
  if(W.length>3)shuffle(W.slice()).slice(0,L.length?3:6).forEach(v=>{const o=shuffle(PM_VOC.filter(x=>x[2]===v[2]&&x[0]===v[0]&&x[4]!==v[4])).slice(0,3).map(x=>x[4].replace(/\|/g,'/'));put({k:'C',head:'Word',key:'w|'+v[0]+':'+v[3],it:['¿Qué significa **'+v[3]+'**?',[v[4],...o].join('|'),(v[5]||'').replace(/[\[\]]/g,'')]});});
  /* lessons in turn, earlier mistakes first, different kinds of exercise */
  const P=shuffle(L.slice()).map(l=>{const a=of(l),n={};return a.map(q=>[(isMiss(q.key)?0:2)+(n[q.k]=(n[q.k]||0)+1),q]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);});for(let t=0;r.length<10&&t<40;t++)P.forEach(a=>a[t]&&put(a[t]));
  /* nothing studied lately, or not enough: your level */
  const lv=lvl(),F=shuffle(LS.filter(l=>l.lv===lv)).map(of);for(let t=0;r.length<10&&t<20;t++)F.forEach(a=>a[t]&&put(a[t]));return shuffle(r);};
 const about=()=>{const{L,W}=recent(),t=L.slice(0,3).map(l=>'<b>'+esc(l.t)+'</b>');if(L.length>3)t.push((L.length-3)+' more');if(W.length>3)t.push(W.length+' words');return t.length?'Ten questions on what you studied in the last three days: '+(t.length>1?t.slice(0,-1).join(', ')+' and '+t[t.length-1]:t[0])+'.':'Ten questions at level '+lvl().toUpperCase()+'. Do a lesson or some flashcards, and the challenge will follow what you studied in the last three days.';};
 const dt=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
 const card=()=>{const d=DY();box.innerHTML='';const c=el('div','dcard');c.append(el('h2','','Today’s challenge'),el('p','ddate','<span lang="es">'+esc(cap(dt))+'</span>'));
  if(d.d===D){c.append(el('p','','Done: <b>'+d.ok+' of '+(d.n||5)+'</b> right first time. A new one is waiting tomorrow.'));const s=(window.PM_LIST||[]).filter(x=>x.lv===lvl()),x=s[D%s.length];if(x)c.append(el('p','','Still have a few minutes? Read <a href="stories.html#'+x.id+'" lang="es">'+esc(x.t)+'</a>.'));}
  else c.append(el('p','',about()),btn('go','Start',()=>{box.innerHTML='';quiz(box,'Today’s challenge',pickDay(),(r,res)=>{const ok=res.filter(x=>x.ok).length;res.forEach(x=>mark(x.q.key,x.ok));store.set('daily',{d:D,ok,n:res.length});r.append(el('h3','',ok===res.length?'¡Pleno! '+ok+' of '+ok:ok+' of '+res.length+' right first time'),el('p','',ok===res.length?'Not one mistake. That deserves churros.':'What you missed is waiting in <a href="practice.html#mistakes">My mistakes</a>.'),btn('go','Close',card));if(ok>=8)party();stats();});}));
  box.append(c);};
 const stats=()=>{const s=$('#stats'),a=act(),n=streak(),lit=LS.filter(l=>isLit(l.id)).length,gold=LS.filter(l=>isGold(l.id)).length,rd=Object.values(store.get('read',{})).filter(x=>x.length&&x.filter(Boolean).length>=3).length;const wk=[];for(let i=6;i>=0;i--){const d=D-i,v=a[d]||0,nm=new Date((d+.5)*864e5).toLocaleDateString('es-ES',{weekday:'narrow',timeZone:'UTC'});wk.push('<span class="wd'+(v?' on':'')+(i?'':' tdy')+'" title="'+v+' answers"><i style="height:'+Math.min(100,v?18+v*1.6:0)+'%"></i><b>'+nm+'</b></span>');}
  s.innerHTML='<h2>'+(n?n+(n===1?' day':' days')+' in a row':'Your week')+'</h2><div class="week" role="img" aria-label="Answers in the last seven days">'+wk.join('')+'</div><p class="nums"><span><b>'+lit+'</b> of '+LS.length+' cities lit</span><span><b>'+gold+'</b> gold rings</span><span><b>'+rd+'</b> of '+(window.PM_LIST||[]).length+' texts read</span></p>';};
 card();stats();
}

/* ---------- level pages ---------- */
const lessons=$$('.lesson');
if(lessons.length){
 const open=first=>{const id=decodeURIComponent(location.hash.slice(1));let a=lessons.find(l=>l.id===id);if(!a){const n=lessons.find(l=>!isLit(l.id));a=n||lessons[0];}
  lessons.forEach(l=>l.classList.toggle('show',l===a));$$('aside a').forEach(x=>{x.dataset.id===a.id?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current');});
  document.title=$('h2',a).textContent+': Plaza Mayor';const box=$('.exs',a);
  if(!box.dataset.r){box.dataset.r=1;const l=byId[a.id],sw=el('div','litsw'),paint=()=>{const on=isLit(a.id);sw.textContent='';sw.append(el('span','bulb'+(on?' on':'')),el('span','lst',on?'<b>'+esc(l.city)+' is lit.</b> '+(doneN(a.id)<3?'You switched it on yourself.':'You earned it with the exercises.'):'<b>'+esc(l.city)+' is dark.</b> Know this lesson already? You can light the city without the exercises.'),btn(on?'btn ghost':'btn',on?'Switch off':'Light up '+esc(l.city),()=>{const d=$('.done',box);if(isLit(a.id)){if(doneN(a.id)>=3)litm[a.id]=-1;else delete litm[a.id];if(d)d.remove();}else{if(doneN(a.id)>=3)delete litm[a.id];else litm[a.id]=1;party();}store.set('litm',litm);counts();if(isLit(a.id))lit(false);paint();$('button',sw).focus({preventScroll:true});}));},lit=fresh=>{let d=$('.done',box);if(!d){d=el('p','done p-'+l.lv);box.append(d);}d.textContent=isGold(a.id)?l.city+' has its gold ring. You finished every exercise.':l.city+' is lit on your map. Go on for the gold ring.';if(fresh){d.classList.remove('new');void d.offsetWidth;d.classList.add('new');party();}};
   const jump=el('div','exnav');jump.setAttribute('role','group');jump.setAttribute('aria-label','Go to an exercise');EX[a.id].forEach((e,i)=>{const b=btn('',String(i+1),()=>$$('.ex',box)[i].scrollIntoView({behavior:'smooth',block:'start'}));b.title=e.q;if((prog[a.id]||[])[i])b.classList.add('ok');jump.append(b);});box.append(jump);
   EX[a.id].forEach((e,i)=>box.append(exercise(e,a.id,i,()=>{const before=isLit(a.id),g0=isGold(a.id),p=prog[a.id]||[];p[i]=1;prog[a.id]=p;if(litm[a.id]===-1){delete litm[a.id];store.set('litm',litm);}store.set('prog',prog);counts();$$('.exnav button',box)[i].classList.add('ok');if(isLit(a.id))lit(!before||(!g0&&isGold(a.id)));paint();})));if(isLit(a.id))lit(false);paint();const pn=$('.pn',a);pn?pn.before(sw):box.after(sw);}
  if(matchMedia('(max-width:860px)').matches)$('#toc').open=false;
  if(!first||id)a.scrollIntoView();};
 if(matchMedia('(max-width:860px)').matches)$('#toc').open=false;
 addEventListener('hashchange',()=>open(false));open(true);
}

/* ---------- shared with cards.js and numbers.js ---------- */
window.PM={study,mark,isMiss,missDel,missList,item,exercise,quiz,party,bump,streak,act,dayN,EX,isLit,isGold,setMiss,$,$$,el,btn,esc,rich,store,speak,hush,norm,bare,shuffle,cap,accents,LS,byId,pick,SYN_OK:()=>!document.documentElement.classList.contains('novoice'),voices:()=>esV,voice:()=>voice,syn};

/* ---------- one-at-a-time quiz used by practice, level test and verb drill ---------- */
function quiz(box,title,qs,onEnd){let i=0;const res=[];box.textContent='';const w=el('div','qz'),hd=el('div','hd'),bd=el('div'),ft=el('div','ft');w.append(hd,bd,ft);box.append(w);
 const step=()=>{if(i>=qs.length){hd.innerHTML=esc(title);bd.textContent='';ft.textContent='';const r=el('div','res');onEnd(r,res);bd.append(r);return;}
  const q=qs[i];hd.innerHTML='<span>'+esc(q.head||title)+'</span><small>'+(i+1)+' of '+qs.length+'</small>';bd.textContent='';ft.textContent='';bd.append(item(q.k,q.it,ok=>{res.push({q,ok});const b=btn('go',i===qs.length-1?'See my result':'Next',()=>{i++;step();});ft.append(b);b.focus({preventScroll:true});}));const t=$('.ti',bd);if(t&&i)t.focus({preventScroll:true});};step();}

/* ---------- practice ---------- */
const pr=$('#pr');
if(pr){
 const T=[['a1','Yo ___ de Irlanda.','soy|estoy|es','Origin: ser.'],['a1','En la plaza ___ un mercado.','hay|está|es','New information: hay.'],['a1','A Ana le ___ los gatos.','gustan|gusta|gustas','Plural subject.'],['a1','Nosotros ___ a las siete.','nos levantamos|se levantamos|nos levantan','Reflexive, nosotros.'],
 ['a2','Ayer ___ al cine con Luis.','fui|iba|voy','Finished event.'],['a2','Cuando era niño, ___ en la calle.','jugaba|jugué|juego','A habit in the past.'],['a2','¿El libro? ___ doy a Marta mañana.','Se lo|Le lo|Lo le','le + lo → se lo'],['a2','Este regalo es ___ ti.','para|por|a','The receiver.'],
 ['b1','Quiero que ___ conmigo.','vengas|vienes|venir','Wish about another person.'],['b1','Cuando ___ a casa, te llamaré.','llegue|llegaré|llego','Future idea after cuando.'],['b1','Al llegar vi que el bar ya ___.','había cerrado|ha cerrado|cerraba','The earlier past.'],['b1','___ dos años viviendo en Bilbao.','Llevo|Hago|Estoy','llevar + time + gerund'],
 ['b2','Si ___ más dinero, compraría esa casa.','tuviera|tendría|tengo','Imaginary condition.'],['b2','Me habló como si me ___ de toda la vida.','conociera|conoce|conozca','como si + past subjunctive'],['b2','Si me lo hubieras dicho, te ___.','habría ayudado|ayudaría ayer|había ayudado','Impossible past.'],['b2','Al oír la noticia, ___ pálido.','se puso|se hizo|llegó a ser','Quick, temporary change.'],
 ['c1','Digan lo que ___, no voy a cambiar de idea.','digan|dicen|dirán','Doubled subjunctive.'],['c1','Es contigo ___ quiero hablar.','con quien|que|quien','The preposition is repeated.'],['c1','Según la prensa, el ministro ___.','habría dimitido|dimitiera|dimita','Unconfirmed news.'],['c1','___ te calles, me voy.','Como no|Por si no|Siempre que no','A warning: como + subjunctive.'],
 ['c2','Sea cual ___ el resultado, lo aceptaremos.','fuere|fuera a ser|será','A set phrase with the old future subjunctive.'],['c2','Dinero no ___ , pero ganas, todas.','tengo|lo tengo|la tengo','No article in front: no pronoun.'],['c2','¡A ___ horas me lo dices!','buenas|malas|estas','A buenas horas: too late, said with irony.'],['c2','Una vez ___ las cartas, las envió.','firmadas|firmado|firmando','The participle agrees: las cartas.']];
 const lt=$('#lt'),lb=()=>{lt.textContent='';lt.append(btn('go','Start the level test',()=>quiz(lt,'Level test',T.map(([l,s,o,x])=>({k:'C',it:[s,o,x],l})),(r,res)=>{const lvs=['a1','a2','b1','b2','c1','c2'],sc=lvs.map(l=>res.filter(x=>x.q.l===l&&x.ok).length);let g=lvs.findIndex((l,i)=>sc[i]<3);const all=g<0;if(all)g=5;
  r.append(el('h3','',all?'You already handle all six levels well':'Start at '+lvs[g].toUpperCase()));r.append(el('p','','Right first time: '+lvs.map((l,i)=>l.toUpperCase()+' '+sc[i]+' of 4').join(', ')+'. '+(all?'Use C2 to polish the details.':'This is a quick estimate, so move up or down if a lesson feels too easy or too hard.')));r.append(el('p','','<a class="btn" href="'+lvs[g]+'.html">Open '+lvs[g].toUpperCase()+'</a>'));r.append(btn('link','Take the test again',lb));})));};lb();
 if(/^#(level|mistakes|numbers|mix)$/.test(location.hash))setTimeout(()=>{const x=$(location.hash);if(x)x.scrollIntoView();},60);
}

/* ---------- verbs ---------- */
const vt=$('#vt');
if(vt){
 const V=window.PMV,vl=$('#vl'),P6=['yo','tú','él, ella','nosotros','vosotros','ellos'];let sel='tener';
 const TN=[['pres','Present'],['pret','Preterite'],['impf','Imperfect'],['fut','Future'],['cond','Conditional'],['subj','Present subjunctive'],['isub','Imperfect subjunctive']];
 const comp=[['perf','Present perfect'],['plu','Pluperfect'],['futp','Future perfect'],['condp','Conditional perfect'],['psub','Perfect subjunctive'],['plsub','Pluperfect subjunctive']];
 const show=()=>{const e=V.LIST.find(v=>v[0]===sel),c=V.conj(sel),r=V.regular(sel),m=(a,b)=>a===b?esc(a):'<mark>'+esc(a)+'</mark>';
  const dl=(t,rows)=>'<div><h3>'+t+'</h3><dl>'+rows.map(([a,b])=>'<dt>'+a+'</dt><dd lang="es">'+b+'</dd>').join('')+'</dl></div>';
  let h='<div class="vh"><h2 lang="es">'+sel+'</h2><p>'+esc(e[1])+'</p></div><p>Gerund: <i lang="es">'+m(c.ger,r.ger)+'</i>, participle: <i lang="es">'+m(c.part,r.part)+'</i></p><div class="vg">';
  TN.forEach(([k,n])=>h+=dl(n,c[k].map((f,i)=>[P6[i],m(f,r[k][i])])));
  if(c.imp){const ri=r.pres[2];h+=dl('Commands',[['tú',m(c.imp.tu,ri)+', no '+m(c.subj[1],r.subj[1])],['usted',m(c.imp.usted,r.subj[2])],['vosotros',esc(c.imp.vos)+', no '+m(c.subj[4],r.subj[4])],['ustedes',m(c.imp.ustedes,r.subj[5])]]);}
  h+='</div><details><summary>Compound tenses with haber</summary><div class="vg">'+comp.map(([k,n])=>dl(n,V.H[k].split(' ').map((x,i)=>[P6[i],x+' '+m(c.part,r.part)]))).join('')+'</div></details>';vt.innerHTML=h;};
 const list=()=>{const q=bare($('#vs').value);vl.textContent='';const f=V.LIST.filter(v=>bare(v[0]).includes(q)||v[1].toLowerCase().includes(q));f.forEach(v=>{const b=btn('',v[0],()=>{sel=v[0];$$('button',vl).forEach(z=>z.setAttribute('aria-pressed',z===b));show();});b.lang='es';b.setAttribute('aria-pressed',v[0]===sel);vl.append(b);});if(!f.length)vl.textContent='That verb is not in the list. Try another one.';};
 $('#vs').addEventListener('input',list);list();show();
 let on=['pres','pret'];const dm=()=>{const o=$('#dopt');o.textContent='';TN.forEach(([k,n])=>{const b=btn('ch',n,()=>{on=on.includes(k)?on.filter(x=>x!==k):[...on,k];if(!on.length)on=[k];$$('.ch',o).forEach((z,i)=>z.setAttribute('aria-pressed',on.includes(TN[i][0])));});b.setAttribute('aria-pressed',on.includes(k));o.append(b);});
  $('#dbox').textContent='';$('#dbox').append(btn('go','Start the drill',()=>{const pool=V.LIST.filter(v=>v[0]!=='haber'),qs=[],used={};while(qs.length<10){const v=pool[Math.floor(Math.random()*pool.length)][0],k=on[Math.floor(Math.random()*on.length)],i=Math.floor(Math.random()*6),id=v+k+i;if(used[id])continue;used[id]=1;const f=V.conj(v)[k][i],a=[f];if(k==='isub')a.push(V.conj(v).isub2[i]);qs.push({k:'T',head:TN.find(t=>t[0]===k)[1],it:[P6[i]+' ___ ('+v+')',a.join('/'),V.LIST.find(x=>x[0]===v)[1]],v});}
   quiz($('#dbox'),'Verb drill',qs,(r,res)=>{r.append(el('h3','',res.filter(x=>x.ok).length+' of 10 right first time'));const b=[...new Set(res.filter(x=>!x.ok).map(x=>x.q.v))];if(b.length)r.append(el('p','','Look at these again: <i lang="es">'+b.join(', ')+'</i>.'));r.append(btn('go','New drill',dm));});}));};dm();
}
})();

/* Study timer in the header: start, pause, reset. The time is kept in this browser, so it keeps counting from page to page. */
(function(){
 const th=document.getElementById('theme');if(!th)return;
 const K='pm.timer';let st={t:0,s:0};
 try{const v=JSON.parse(localStorage.getItem(K));if(v&&v.t>=0&&v.s>=0)st={t:+v.t||0,s:+v.s||0};}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(st));}catch(e){}};
 const box=document.createElement('div');box.id='timer';
 box.innerHTML='<button type="button" class="tgo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.8h5M12 2.8V6"/></svg><span class="tt" aria-live="off"></span></button><button type="button" class="trs" aria-label="Reset the timer" title="Reset"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v3.6h3.6"/></svg></button>';
 th.parentNode.insertBefore(box,th);
 const go=box.querySelector('.tgo'),rs=box.querySelector('.trs'),tt=box.querySelector('.tt'),p2=n=>String(n).padStart(2,'0');
 const ms=()=>st.t+(st.s?Math.max(0,Date.now()-st.s):0);
 function draw(){const x=Math.floor(ms()/1000),h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=x%60,on=!!st.s,used=on||x>0;
  tt.textContent=used?(h?h+':'+p2(m):p2(m))+':'+p2(s):'';box.classList.toggle('on',on);box.classList.toggle('used',used);rs.hidden=!used;
  const l=on?'Pause the study timer':used?'Continue the study timer':'Start a study timer';go.setAttribute('aria-label',l);go.title=l;}
 let iv=0;const tick=()=>{clearInterval(iv);if(st.s)iv=setInterval(draw,1000);draw();};
 go.addEventListener('click',()=>{if(st.s){st.t=ms();st.s=0;}else st.s=Date.now();save();tick();});
 rs.addEventListener('click',()=>{st={t:0,s:0};save();tick();});
 window.addEventListener('storage',e=>{if(e.key===K){try{st=JSON.parse(e.newValue)||{t:0,s:0};}catch(x){st={t:0,s:0};}tick();}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();});
 tick();
})();

/* Footer: download, upload or reset the progress kept in this browser (everything saved under "pm."). */
(function(){
 const ft=document.querySelector('body>footer');if(!ft)return;
 const keys=()=>{const r=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('pm.')===0)r.push(k);}}catch(e){}return r;};
 const box=document.createElement('div');box.className='prog';
 box.innerHTML='<span class="pl0">Your progress:</span> <button type="button" data-a="down">Download</button> <button type="button" data-a="up">Upload</button> <button type="button" data-a="reset">Reset</button><input type="file" accept=".json,application/json" hidden><p class="pmsg" role="status" aria-live="polite"></p>';
 ft.appendChild(box);
 const msg=box.querySelector('.pmsg'),inp=box.querySelector('input');
 const say=(t,acts)=>{msg.textContent=t;(acts||[]).forEach(([l,f,c])=>{const b=document.createElement('button');b.type='button';b.textContent=l;if(c)b.className=c;b.addEventListener('click',f);msg.appendChild(document.createTextNode(' '));msg.appendChild(b);});};
 const day=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
 function down(){const data={};keys().forEach(k=>{data[k]=localStorage.getItem(k);});
  const n=Object.keys(data).filter(k=>k!=='pm.theme'&&k!=='pm.timer').length;
  const blob=new Blob([JSON.stringify({app:'plaza-mayor',version:1,saved:new Date().toISOString(),data},null,1)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='plaza-mayor-progress-'+day()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  say(n?'Saved as '+a.download+'. Keep the file; you can upload it here or on another device.':'Saved as '+a.download+', but there is no progress in it yet.');}
 function put(data){keys().forEach(k=>localStorage.removeItem(k));Object.keys(data).forEach(k=>localStorage.setItem(k,data[k]));location.reload();}
 function up(f){if(!f)return;const r=new FileReader();
  r.onerror=()=>say('That file could not be read.');
  r.onload=()=>{let o;try{o=JSON.parse(r.result);}catch(e){o=null;}
   const d=o&&o.app==='plaza-mayor'&&o.data&&typeof o.data==='object'?o.data:null,ok=d&&Object.keys(d).length&&Object.keys(d).every(k=>k.indexOf('pm.')===0&&typeof d[k]==='string');
   if(!ok){say('This is not a Plaza Mayor progress file. Nothing was changed.');return;}
   const when=o.saved?' from '+String(o.saved).slice(0,10):'';
   say('Replace the progress in this browser with the file'+when+'? What is here now will be lost.',[['Yes, replace',()=>{try{put(d);}catch(e){say('The progress could not be saved in this browser.');}},'pwarn'],['Cancel',()=>say('')]]);};
  r.readAsText(f);}
 function reset(){say('Delete all your progress in this browser? Lessons, texts, cards, saved sentences, streak and records. This cannot be undone.',[['Yes, delete everything',()=>{keys().forEach(k=>{if(k!=='pm.theme')localStorage.removeItem(k);});location.reload();},'pwarn'],['Download first',down],['Cancel',()=>say('')]]);}
 box.addEventListener('click',e=>{const a=e.target&&e.target.dataset&&e.target.dataset.a;if(a==='down')down();else if(a==='up'){inp.value='';inp.click();}else if(a==='reset')reset();});
 inp.addEventListener('change',()=>up(inp.files&&inp.files[0]));
})();

/* A list of saved words or sentences, with a form to add your own. Used on the Vocabulary and Translate pages. */
window.PM.savedList=function(c){
 const {el,btn,esc,$,$$}=window.PM,w=el('section','mylist');w.id=c.id;let ed=null,all=false,gone=null;
 w.innerHTML='<div class="myh"><h2>'+c.title+' <small></small></h2></div><p class="myi">'+c.intro+'</p><form class="myf"><label>Spanish<input name="es" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="'+c.max+'"></label><label>English<input name="en" autocomplete="off" maxlength="'+c.max+'"></label>'+(c.example?'<label class="wide">Example sentence, if you like<input name="x" lang="es" autocomplete="off" spellcheck="false" maxlength="160"></label>':'')+'<div class="acts"><button class="btn" type="submit">Add to my list</button><button class="link" type="button" hidden>Cancel</button></div></form><p class="mym" role="status"></p><ul class="myl"></ul>';
 const f=$('form',w),m=$('.mym',w),u=$('ul',w),h=$('.myh',w),go=btn('btn',c.practise,()=>c.run()),cancel=$('.link',f),I=n=>f.elements[n];h.append(go);
 const reset=()=>{ed=null;f.reset();$('.btn',f).textContent='Add to my list';cancel.hidden=true;};
 const say=(t,un)=>{m.textContent=t;if(un){m.append(' ',btn('link','Undo',()=>{un();m.textContent='Put back.';draw();}));}};
 function draw(){const L=c.items();$('h2 small',w).textContent=L.length||'';go.hidden=!L.length;u.textContent='';(all?L:L.slice(0,30)).forEach(x=>{const li=el('li','','<button class="say" type="button" data-say="'+esc(x.es).replace(/"/g,'&quot;')+'" aria-label="Listen"></button><span class="mye" lang="es">'+esc(x.es)+'</span><span class="myn">'+esc(x.en)+(x.meta?' <small>'+esc(x.meta)+'</small>':'')+'</span>'),a=el('span','mya');
   if(x.own)a.append(btn('link','Edit',()=>{ed=x;I('es').value=x.es;I('en').value=x.en;if(I('x'))I('x').value=x.x||'';$('.btn',f).textContent='Save the change';cancel.hidden=false;I('es').focus();f.scrollIntoView({block:'center'});}));
   const b=btn('link','Erase',()=>{const back=c.remove(x);if(ed&&ed.id===x.id)reset();say('Erased: '+x.es,back);draw();});b.setAttribute('aria-label','Erase '+x.es);a.append(b);li.append(a);u.append(li);});
  if(!L.length)u.append(el('li','mye0',c.empty));else if(L.length>30&&!all)u.append(el('li','mye0')),u.lastChild.append(btn('link','Show all '+L.length,()=>{all=true;draw();}));}
 cancel.onclick=()=>{reset();m.textContent='';};
 f.addEventListener('submit',e=>{e.preventDefault();const v=n=>I(n)?I(n).value.trim().replace(/\s+/g,' '):'',es=v('es'),en=v('en');if(!es||!en){say(es?'Write the English too.':'Write the Spanish first.');I(es?'en':'es').focus();return;}
  if(c.items().some(x=>window.PM.norm(x.es)===window.PM.norm(es)&&!(ed&&ed.id===x.id))){say('That is already in your list.');return;}
  const was=ed;c.put({id:ed?ed.id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),es,en,x:v('x')},!!ed);reset();say((was?'Changed: ':'Added: ')+es);draw();I('es').focus({preventScroll:true});});
 c.before.before(w);draw();return draw;};
