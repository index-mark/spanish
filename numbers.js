/* Plaza Mayor numbers: endless practice that gives you more of what you find hard. */
(function(){
'use strict';
const {$,$$,el,btn,esc,store,speak,hush,norm,bare,shuffle,accents}=window.PM;
const stage=$('#nstage');if(!stage)return;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),one=a=>a[rnd(0,a.length-1)],day=Math.floor(Date.now()/864e5),touch=matchMedia('(hover:none)').matches;

const {U,T,H,words,forms,fmt,value,VAL,BLOCK,blocks,NAME,BV,SETS,SET,make,lev,es,explain}=window.PM_NUM;

/* ---------- saved ---------- */
const cf=Object.assign({sets:['a','b','c'],mode:'w',len:0,auto:true,sound:true,goal:50},store.get('ncf',{}));cf.sets=cf.sets.filter(s=>SET[s]);if(!cf.sets.length)cf.sets=['a'];
let nb=store.get('nb',{}),ng=store.get('ng',{}),ms=store.get('nms',[]),st=Object.assign({d:0,n:0,ok:0,all:0,streak:0,best:{}},store.get('nst',{}));
if(st.d!==day){st.streak=st.d===day-1?st.streak:0;st.d=day;st.n=0;st.ok=0;}
const keep=()=>{store.set('ncf',cf);store.set('nb',nb);store.set('ng',ng);store.set('nms',ms);store.set('nst',st);};
const weak=b=>{const x=nb[b];return x?1-(x[0]+1)/(x[0]+x[1]+1.6):.3;};
const mark=(b,ok)=>{const x=nb[b]=nb[b]||[0,0];x[ok?0:1]++;if(x[0]+x[1]>24){x[0]*=.7;x[1]*=.7;}};
const weakList=()=>Object.keys(nb).filter(b=>nb[b][1]>0&&nb[b][1]/(nb[b][0]+nb[b][1])>.12).sort((a,b)=>weak(b)-weak(a));

/* ---------- which question next ---------- */
let focus=null,queue=[],count=0,last=[],cur=null;const listens=()=>cf.mode[0]==='l';
function fresh(){if(focus&&focus.range)return'c:'+rnd(...focus.range);if(focus&&focus.block)return withBlock(focus.block);
 if(focus&&focus.miss){const a=ms.filter(k=>!last.slice(-Math.min(3,ms.length-1)||99).includes(k));return a.length?one(a):one(ms);}
 const s=one(cf.sets);return s+':'+SET[s].gen();}
function withBlock(b){const v=BV[b];if(v===1000)return'e:'+SET.e.gen();if(b==='cien')return one(['d:100','f:100000','n:100 casas']);if(v>=100){const x=v+rnd(0,99);return Math.random()<.6?'d:'+x:'e:'+(rnd(1,9)*1000+x);}if(v>=30)return Math.random()<.65?'c:'+(v+rnd(0,9)):'d:'+(rnd(1,9)*100+v+rnd(0,9));if(v>=10)return Math.random()<.5?'b:'+v:'d:'+(rnd(1,9)*100+v);return Math.random()<.3?'a:'+v:Math.random()<.6?'c:'+(rnd(3,9)*10+v):'d:'+(rnd(1,9)*100+rnd(3,9)*10+v);}
function next(){let i=queue.findIndex(q=>q.at<=count);if(i<0&&focus&&focus.miss&&queue.length&&ms.every(k=>queue.some(q=>q.k===k)))i=0;if(i>-1){const q=queue.splice(i,1)[0];return Object.assign(make(q.k),{again:q.r});}
 let c=[];for(let n=0;n<14&&c.length<6;n++){const k=fresh();if(!last.slice(-8).includes(k)&&!queue.some(q=>q.k===k))c.push(k);}if(!c.length)c=[fresh()];
 if(c.length>1&&!focus&&Math.random()<.55)c.sort((a,b)=>Math.max(0,...blocks(make(b).words).map(weak))-Math.max(0,...blocks(make(a).words).map(weak)));return make(c[0]);}

/* ---------- checking and explaining ---------- */
const DIG=v=>v.replace(/[€\s]/g,'');
function digitsOk(it,v){v=v.trim();if(it.time){const m=v.match(/^(\d{1,2})[:.,h ]?(\d{2})?$/);if(!m)return false;const[h,mi]=it.dig.split(':').map(Number);return(+m[1])%12===h%12&&+(m[2]||0)===mi;}if(it.set==='h')return v.split(/[\/.\- ]+/).map(Number).join('/')===it.dig;if(it.set==='p'){const m=DIG(v).replace('.',',').split(','),d=it.dig.split(',');return +m[0]===+d[0]&&(m[1]||'').padEnd(2,'0')===d[1];}const z=v.replace(/[^\d]/g,'');return z!==''&&String(+z)===it.dig;}
function diff(v,t){if(lev(v.toLowerCase(),t.toLowerCase())>Math.max(v.length,t.length)*.45)return[esc(v),esc(t)];const a=[...v],b=[...t],n=a.length,m=b.length,D=Array.from({length:n+1},()=>Array(m+1).fill(0)),eq=(x,y)=>x.toLowerCase()===y.toLowerCase();for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=eq(a[i],b[j])?1+D[i+1][j+1]:Math.max(D[i+1][j],D[i][j+1]);let i=0,j=0,A='',B='';while(i<n||j<m){if(i<n&&j<m&&eq(a[i],b[j])){A+=esc(a[i++]);B+=esc(b[j++]);}else if(j>=m||i<n&&D[i+1][j]>=D[i][j+1])A+='<del>'+esc(a[i++])+'</del>';else B+='<ins>'+esc(b[j++])+'</ins>';}return[A,B];}
const inWords=()=>cf.mode==='w'||cf.mode==='lw';
function check(it,v){if(!inWords())return digitsOk(it,v)?{ok:2}:{ok:0};const n=norm(v);if(it.acc.some(a=>norm(a)===n))return{ok:2};const c=it.acc.find(a=>bare(a)===bare(v));if(c)return{ok:1,c};return{ok:0,why:explain(it,v)};}

/* ---------- options ---------- */
const MODES=[['w','Write the words'],['d','Write the digits'],['ld','Listen, write digits'],['lw','Listen, write words']],LEN=[[0,'Never-ending'],[25,'25 numbers'],[50,'50 numbers'],[100,'100 numbers'],[-2,'2 minutes, fast'],[-5,'5 minutes, fast']];
function options(){const o=$('#nopt');o.textContent='';const mute=!PM.SYN_OK();if(mute&&listens()){cf.mode='w';}
 const m=el('div','seg big');m.setAttribute('role','group');m.setAttribute('aria-label','Way of practising');MODES.forEach(([k,t])=>{const b=btn('',t,()=>{cf.mode=k;restart();});b.setAttribute('aria-pressed',cf.mode===k);b.disabled=mute&&k[0]==='l';m.append(b);});o.append(m);
 if(mute)o.append(el('p','warn plain','This device has no Spanish voice, so listening is switched off. Chrome and Edge usually have one.'));
 const r=el('div','nsets');r.setAttribute('role','group');r.setAttribute('aria-label','Kinds of numbers');
 if(focus){r.append(el('b','nfoc',esc(focus.t)),btn('link','Back to my own choice',()=>{focus=null;restart();}));}
 else SETS.forEach(s=>{const b=btn('ch',esc(s.t)+' <small>'+esc(s.ex)+'</small>',()=>{cf.sets=cf.sets.includes(s.id)?cf.sets.filter(x=>x!==s.id):[...cf.sets,s.id];if(!cf.sets.length)cf.sets=[s.id];restart();});b.setAttribute('aria-pressed',cf.sets.includes(s.id));r.append(b);});if(focus)o.append(r);else{const D=el('details');D.id='nkind';D.open=cf.open==null?innerWidth>620:cf.open;const A=cf.sets.map(x=>SET[x].t);D.innerHTML='<summary>Numbers: <span>'+esc(A.length>4?A.slice(0,3).join(', ')+' and '+(A.length-3)+' more':A.join(', '))+'</span></summary>';$('summary',D).addEventListener('click',()=>{cf.open=!D.open;store.set('ncf',cf);});D.append(r);o.append(D);}
 const l=el('div','nrow'),sel=(t,a,v,f)=>{const x=el('label','',esc(t)),s=el('select');s.innerHTML=a.map(([k,n])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+n+'</option>').join('');s.addEventListener('change',()=>f(+s.value));x.append(s);l.append(x);},tg=(t,k)=>{const b=btn('ch',t+(cf[k]?': on':': off'),()=>{cf[k]=!cf[k];keep();b.textContent=t+(cf[k]?': on':': off');b.setAttribute('aria-pressed',cf[k]);});b.setAttribute('aria-pressed',cf[k]);l.append(b);};
 sel('Round',LEN,cf.len,v=>{cf.len=v;restart();});sel('Daily goal',[25,50,100,200,300].map(x=>[x,x+' numbers']),cf.goal,v=>{cf.goal=v;keep();stats();});if(!mute)tg('Say the answer','sound');tg('Go on automatically','auto');
 const z=$('#nset');z.textContent='';z.append(l);}

/* ---------- one question ---------- */
let run=null,timer=null,auto=null;
const restart=()=>{keep();options();begin();};
function begin(){clearInterval(timer);clearTimeout(auto);hush();queue=[];count=0;last=[];run={n:0,ok:0,log:[],t0:0,bad:new Set(),recent:[]};if(focus&&focus.miss&&!ms.length)focus=null,options();frame();ask();}
function frame(){stage.innerHTML='<div class="nhead"><span id="nrun"></span><button type="button" class="link" id="nmiss"></button></div><div class="fprog" id="nprog" hidden><i></i></div><div class="nq p-a1" id="nq"></div><ol id="nlog" aria-label="Your last answers"></ol><p id="nstat"></p><p id="nadd"></p>';$('#nmiss').addEventListener('click',()=>{focus={miss:1,t:'Only my mistakes'};restart();});stats();}
function stats(){const p=Math.round(run.ok/Math.max(1,run.n)*100);$('#nrun').innerHTML=cf.len>0?'<b>'+Math.min(run.n+1,cf.len)+'</b> of '+cf.len:cf.len<0?'<b id="nclock">'+clock()+'</b> <span>'+run.ok+' right</span>':'<b>'+run.n+'</b> written'+(run.n?', '+p+'% right':'');const m=$('#nmiss');m.hidden=!ms.length||!!(focus&&focus.miss);m.textContent='Repeat my mistakes ('+ms.length+')';const g=$('#nprog');g.hidden=cf.len<=0;if(cf.len>0)$('i',g).style.width=run.n/cf.len*100+'%';
 $('#nstat').innerHTML='<span class="tb"><i style="width:'+Math.min(100,st.n/cf.goal*100)+'%"></i></span><span>Today <b>'+st.n+'</b> of '+cf.goal+(st.n>=cf.goal?', goal reached':'')+'. '+(st.streak>1?st.streak+' days in a row. ':'')+(st.all?st.all.toLocaleString('en')+' in total.':'')+'</span>';
 $('#nlog').innerHTML=run.log.slice(-5).reverse().map(x=>'<li class="'+(x.ok?'y':'n')+'"><b>'+esc(x.s)+'</b> <span lang="es">'+esc(x.w)+'</span></li>').join('');
 const L='abcdefg',hi=Math.max(...cf.sets.map(s=>L.indexOf(s))),r=run.recent.slice(-20),ad=$('#nadd');ad.textContent='';if(!focus&&r.length===20&&r.filter(Boolean).length>=18&&hi>-1&&hi<6&&!cf.sets.includes(L[hi+1]))ad.append(r.filter(Boolean).length+' of your last 20 were right. ',btn('link','Add '+SET[L[hi+1]].t.toLowerCase(),()=>{cf.sets=[...cf.sets,L[hi+1]];restart();}));}
const left=()=>run.t0?Math.max(0,-cf.len*60-Math.floor((Date.now()-run.t0)/1000)):-cf.len*60,clock=()=>{const s=left();return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const tick=()=>{if(cf.len>=0||run.t0)return;run.t0=Date.now();timer=setInterval(()=>{const c=$('#nclock');if(c)c.textContent=clock();if(left()<=0)finish();},250);};
const show=()=>{if($('#nq').getBoundingClientRect().bottom>innerHeight)stage.scrollIntoView({block:'start'});};
function ask(){clearTimeout(auto);if(cf.len>0&&run.n>=cf.len||focus&&focus.miss&&!ms.length){finish();return;}const it=cur=next(),q=$('#nq'),L=listens(),W=inWords(),S=SET[it.set];let fin=false,miss=false;last.push(it.key);
 const heard=it.ask||it.words,say=r=>speak(heard,$('.nsay',q),r||.9),answer=r=>speak(it.words,$('.nsay',q),r||.9);
 q.innerHTML='<small>'+esc(S.t)+(it.again?', once more':'')+'</small>'+(L?'<button type="button" class="nbig nsay" aria-label="Listen again"></button>':cf.mode==='w'?'<p class="nshow'+(it.show.length>9?' lg':'')+'">'+esc(it.show)+'</p>':'<p class="nword" lang="es">'+esc(heard)+'</p>')+(S.hint&&W?'<p class="nhint">'+S.hint+'</p>':'');
 const inp=el('input','fin');inp.type='text';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('autocapitalize','off');if(W){inp.lang='es';inp.placeholder='Write it in Spanish';}else{inp.inputMode=it.time||it.set==='h'?'text':'decimal';inp.placeholder=it.time?'For example 3:15':it.set==='h'?'Day/month, for example 5/11':it.set==='p'?'For example 2,50':it.set==='s'?'The result in digits':'Write it in digits';}inp.setAttribute('aria-label',inp.placeholder);
 const out=el('div','fres'),ac=el('div','acts');out.setAttribute('aria-live','polite');const target=W?it.words:it.set==='p'?it.dig+' €':it.n!=null&&!it.time?fmt(it.n):it.dig;
 const record=(ok,acc)=>{run.n++;count++;run.recent.push(ok);if(ok)run.ok++;else run.bad.add(it.key);run.log.push({ok,s:it.show,w:it.words});if(!st.n)st.streak++;st.n++;st.all++;if(ok)st.ok++;
  const B=blocks(it.words);if(ok&&!acc){B.forEach(b=>mark(b,1));}else if(W){const have=norm(inp.value).split(' ');norm(it.words).split(' ').forEach(w=>{const b=BLOCK(w);if(B.includes(b))mark(b,have.includes(w));});}else if(!ok)B.forEach(b=>mark(b,0));
  if(ok&&W&&it.n>=0&&it.n<100&&'abcd'.includes(it.set))ng[it.n]=(ng[it.n]||0)+1;
  if(!ok||acc){queue.push({k:it.key,at:count+3,r:2});if(!ms.includes(it.key))ms.push(it.key);if(ms.length>150)ms.shift();}else if(it.again===2||focus&&focus.miss&&!it.again)queue.push({k:it.key,at:count+(focus&&focus.miss?4:8),r:1});else if(it.again===1)ms=ms.filter(k=>k!==it.key);keep();grid();weakSpots();};
 const go=()=>{clearTimeout(auto);ask();};
 const close=(html,wait)=>{fin=true;out.innerHTML=html;ac.textContent='';const n=btn('btn','Next',go);ac.append(n);const s=el('button','say fsay');s.type='button';s.setAttribute('aria-label','Listen');s.onclick=()=>answer();if(PM.SYN_OK())ac.append(s);if(cf.sound)answer();stats();show();if(cf.auto&&!wait)auto=setTimeout(go,cf.len<0?350:cf.sound&&PM.SYN_OK()?900+it.words.length*45:800);};
 const test=()=>{if(fin){go();return;}const v=inp.value.trim();if(!v)return;tick();
  if(miss){const ok=W?it.acc.some(a=>norm(a)===norm(v)):digitsOk(it,v);if(ok){inp.className='fin good';go();}else{inp.classList.add('bad');$('.fcopy',out).textContent='Not the same yet. Copy it letter by letter.';}return;}
  const r=check(it,v);if(r.ok){inp.readOnly=true;inp.classList.add('good');record(true,r.ok===1);close(r.ok===1?'<p class="fb y"><b>Right, but mind the accent:</b></p><p class="cmp big">'+diff(v,r.c)[1]+'</p>':'<p class="fb y"><b>Right.</b> '+(cf.mode==='w'?'':es(it.words))+'</p>',r.ok===1);}
  else{record(false);stats();reveal(v,r.why);}};
 const reveal=(v,why)=>{miss=true;const d=v&&W?diff(v,it.words):null;out.innerHTML=(why?'<p class="fb n">'+why+'</p>':'')+(d?'<p class="cmp"><small>You wrote</small>'+d[0]+'</p><p class="cmp big"><small>Correct</small>'+d[1]+'</p>':'<p class="cmp big"><small>Correct</small>'+esc(target)+(W?'':' <span lang="es">'+esc(it.words)+'</span>')+'</p>')+'<p class="fcopy">Write it once yourself. It comes back soon.</p>';inp.value='';inp.classList.add('bad');if(cf.sound||L)answer();inp.focus({preventScroll:true});show();$('.nskip',ac).textContent='Go on without copying';};
 const dunno=()=>{if(fin)return;tick();if(miss){go();return;}record(false);stats();reveal('','');};
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();test();}else if(e.key==='Escape'){e.preventDefault();dunno();}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){const r=e.key==='ArrowDown'?.6:.9;if(fin||miss){e.preventDefault();answer(r);}else if(L){e.preventDefault();say(r);}}});inp.addEventListener('input',()=>{inp.classList.remove('bad');tick();if(!touch)show();});
 ac.append(btn('btn','Check',test));if(W)ac.append(accents(inp));ac.append(btn('link nskip','I don’t know',dunno));q.append(inp,ac,out);
 if(L){const b=$('.nsay',q);b.addEventListener('click',()=>{fin||miss?answer():say();inp.focus();});b.after(btn('link nslow','Slowly',()=>{say(.6);inp.focus();}));if(run.n||run.begun)say();else{b.classList.add('wait1');}}
 if(run.begun||!touch&&stage.dataset.go)inp.focus({preventScroll:true});run.begun=1;stats();}
function finish(){const clean=!!(focus&&focus.miss&&!ms.length);if(clean){focus=null;options();}clearInterval(timer);clearTimeout(auto);hush();const q=$('#nq'),fast=cf.len<0,k=cf.mode+cf.len,old=st.best[k]||0,rec=fast&&run.ok>old;if(rec){st.best[k]=run.ok;keep();}const miss=clean?[]:[...run.bad];stats();
 q.innerHTML='<p class="fbig">'+(clean?'All your mistakes are fixed':fast?run.ok+' right in '+-cf.len+' minutes':run.ok+' of '+run.n+' right')+'</p><p>'+(clean?'You have now written each of them correctly twice.':fast?rec?old?'A new record. Before, it was '+old+'.':'Your first record. Try to beat it.':'Your record is '+old+'.':miss.length?'Repeat the ones you missed while they are fresh.':'All correct. Try a harder set.')+'</p>';
 if(miss.length)q.append(el('ul','vl',miss.map(x=>{const i=make(x);return'<li><button class="say" type="button" data-say="'+esc(i.words)+'" aria-label="Listen"></button><b>'+esc(i.show)+'</b><span lang="es">'+esc(i.words)+'</span></li>';}).join('')));const a=el('div','acts');if(miss.length)a.append(btn('btn','Repeat my mistakes',()=>{focus={miss:1,t:'Only my mistakes'};restart();}));a.append(btn('btn'+(miss.length?' ghost':''),'Another round',begin));q.append(a);$('.btn',a).focus({preventScroll:true});}

/* ---------- 0 to 99 ---------- */
const g=$('#ngrid');
function grid(){if(!g.firstChild){const t=el('div','ng');for(let r=0;r<10;r++){t.append(btn('nr',r?r*10+'s':'0 to 9',()=>{focus={range:[r*10,r*10+9],t:'Only '+r*10+' to '+(r*10+9)};restart();$('#nopt').scrollIntoView();}));for(let c=0;c<10;c++){const n=r*10+c,b=btn('nc',String(n),()=>{speak(words(n));$('#ngw').innerHTML='<b>'+n+'</b> '+es(words(n));});b.id='nc'+n;t.append(b);}}g.append(t,el('p','','&nbsp;'));g.lastChild.id='ngw';}
 let k=0;for(let n=0;n<100;n++){const v=Math.min(4,ng[n]||0);if(v)k++;const b=$('#nc'+n,g);b.dataset.v=v;b.title=words(n);}if(!$('#ngw').dataset.s)$('#ngw').innerHTML=k+' of 100 written correctly at least once.';}
function weakSpots(){const w=$('#nweak'),a=weakList().slice(0,8);w.textContent='';if(!a.length){w.append(el('p','','Nothing yet. After some mistakes, the words you find hard appear here, each with its own exercise.'));return;}a.forEach(b=>{const x=nb[b],d=el('div','nw');d.innerHTML='<b lang="es">'+esc(NAME[b]||b)+'</b><span>'+fmt(BV[b])+'</span><span class="tb"><i style="width:'+Math.round(x[0]/(x[0]+x[1])*100)+'%"></i></span><small>'+Math.round(x[0]/(x[0]+x[1])*100)+'% right</small>';d.append(btn('link','Practise it',()=>{focus={block:b,t:'Numbers with '+(NAME[b]||b)};restart();$('#nopt').scrollIntoView();}));w.append(d);});}
/* ---------- any number in words ---------- */
{const c=$('#nconv'),i=el('input','fin'),o=el('div','ncv');i.type='text';i.inputMode='numeric';i.placeholder='For example 1.984';i.setAttribute('aria-label','A number up to 999.999.999');i.maxLength=13;const r=()=>{const z=i.value.replace(/[^\d]/g,'');if(!z){o.textContent='';return;}if(z.length>9){o.innerHTML='<p>Up to 999.999.999, please.</p>';return;}const n=+z,P=[];const M=Math.floor(n/1e6),K=Math.floor(n%1e6/1000),R=n%1000;if(M)P.push([M*1e6,words(M*1e6)]);if(K)P.push([K*1000,words(K*1000)]);if(R>99){P.push([R===100?100:R-R%100,R===100?'cien':H[Math.floor(R/100)]]);if(R%100)P.push([R%100,words(R%100)]);}else if(R||!n)P.push([R,words(R)]);
 o.innerHTML='<p class="ncw"><button class="say" type="button" data-say="'+words(n)+'" aria-label="Listen"></button><span lang="es">'+words(n)+'</span></p>'+(P.length>1?'<ul>'+P.map(([a,b])=>'<li><b>'+fmt(a)+'</b> <span lang="es">'+b+'</span></li>').join('')+'</ul>':'')+(n%10===1&&n%100!==11?'<p>Before a noun: '+es(words(n,'un')+' libros')+', '+es(words(n,'una')+' casas')+'.</p>':'');};i.addEventListener('input',r);c.append(i,o);i.value='1984';r();}
document.addEventListener('pmvoices',()=>{if(!$('#nset select:focus'))options();});
const fromHash=()=>{const h=location.hash.slice(1),M={write:['w'],digits:['d'],listen:['lw'],prices:['w','p'],time:['w','t'],dates:['w','h']}[h];focus=null;if(h==='mistakes'&&ms.length){focus={miss:1,t:'Only my mistakes'};return true;}if(!M)return false;cf.mode=M[0];if(M[1])cf.sets=[M[1]];else if(cf.sets.every(x=>'pth'.includes(x)))cf.sets=['a','b','c'];keep();return true;};fromHash();addEventListener('hashchange',()=>{if(fromHash())restart();});
stage.dataset.go=1;options();grid();weakSpots();begin();
window.PM_N={words,forms,value,make,SETS,check,explain,cur:()=>cur,cf,digitsOk,run:()=>run,queue:()=>queue,next};
})();
