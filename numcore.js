/* Plaza Mayor: numbers to words and back, shared by Numbers and Translate. */
(function(){
'use strict';
const {esc,norm,bare}=window.PM;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),one=a=>a[rnd(0,a.length-1)];

/* ---------- numbers to words ---------- */
const U=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'],T=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'],H=['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
// end: "uno" (counting), "un" (before a masculine noun), "una" (feminine)
const w99=(n,e)=>n===1?e:n===21?{uno:'veintiuno',un:'veintiún',una:'veintiuna'}[e]:n<30?U[n]:T[Math.floor(n/10)]+(n%10?' y '+(n%10===1?e:U[n%10]):'');
const w999=(n,e,f)=>n===100?'cien':[n>99?(f&&n>199?H[Math.floor(n/100)].replace(/os$/,'as'):H[Math.floor(n/100)]):'',n%100?w99(n%100,e):''].filter(Boolean).join(' ');
const words=(n,e='uno')=>{if(!n)return'cero';const f=e==='una',M=Math.floor(n/1e6),K=Math.floor(n%1e6/1000),R=n%1000;return[M?M===1?'un millón':w999(M,'un')+' millones':'',K?K===1?'mil':w999(K,'un',f)+' mil':'',R?w999(R,e,f):''].filter(Boolean).join(' ');};
// also accepted: treintaicinco (one word), veintiuna mil personas
const ONE={uno:'uno',un:'ún',una:'una',dos:'dós',tres:'trés',seis:'séis'};
const solid=s=>s.replace(/(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y ([a-zúéóí]+)/g,(m,a,b)=>a+'i'+(ONE[b]||b));
const forms=(n,e)=>{const r=[words(n,e)];if(e==='una')r.push(r[0].replace(/veintiún mil/,'veintiuna mil').replace(/ y un mil/,' y una mil'));return[...new Set([...r,...r.map(solid)])];};
const fmt=n=>n>9999?String(n).replace(/\B(?=(\d{3})+$)/g,'.'):String(n);
// words back to a number, forgiving about accents
const VAL={};U.forEach((w,i)=>VAL[bare(w)]=i);T.forEach((w,i)=>{if(w)VAL[w]=i*10;});H.forEach((w,i)=>{if(w){VAL[w]=i*100;VAL[w.replace(/os$/,'as')]=i*100;}});Object.assign(VAL,{un:1,una:1,veintiun:21,veintiuna:21,cien:100,primero:1,primer:1});
const value=s=>{let t=0,c=0;for(let w of bare(s).split(' ')){if(w==='y'||w==='')continue;const m=w.match(/^(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)i(\w+)$/);if(m&&m[2]in VAL){c+=VAL[m[1]]+VAL[m[2]];continue;}if(w==='mil'){t+=(c||1)*1000;c=0;}else if(/^millon(es)?$/.test(w)){t=(t+c||1)*1e6;c=0;}else if(w in VAL)c+=VAL[w];else return NaN;}return t+c;};
// the building blocks of an answer, for finding weak spots
const BLOCK=w=>{w=w.toLowerCase();const b=bare(w).replace(/cientas$/,'cientos');return b==='quinientas'?'quinientos':['un','una'].includes(b)?'uno':['veintiun','veintiuna'].includes(b)?'veintiuno':b;};
const blocks=s=>[...new Set(norm(s).split(' ').map(BLOCK).filter(b=>b in VAL||b==='mil'))];
const NAME={};[...U,...T,...H].filter(Boolean).forEach(w=>NAME[bare(w)]=w);NAME.mil='mil';NAME.cien='cien';const BV={...VAL,mil:1000};

/* ---------- the sets. make(value) builds one question; every question can be rebuilt from its key ---------- */
const num=(id,t,ex,gen)=>({id,t,ex,gen,make:v=>{const n=+v;return{show:fmt(n),words:words(n),acc:forms(n,'uno'),dig:String(n),n};}});
const MON=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],MEN=['January','February','March','April','May','June','July','August','September','October','November','December'],ML=[31,29,31,30,31,30,31,31,30,31,30,31];
const ORD=['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo'];
const NM=['libros','años','días','coches','minutos','metros','árboles','hoteles'],NF=['casas','personas','páginas','horas','semanas','mesas','ventanas','palabras'];
const hora=h=>h===1?'la una':'las '+U[h];
const SETS=[
 num('a','0 to 15','11',()=>rnd(0,15)),num('b','16 to 29','23',()=>rnd(16,29)),num('c','30 to 99','67',()=>rnd(30,99)),
 num('d','100 to 999','540',()=>Math.random()<.25?one([100,101,105,110,115,121,500,501,515,700,707,770,900,909,990]):rnd(100,999)),
 num('e','1000 to 9999','2750',()=>{const r=Math.random();return r<.15?rnd(1,9)*1000+rnd(1,99):r<.3?rnd(10,99)*100:rnd(1000,9999);}),
 num('f','Up to 999.999','48.300',()=>{const r=Math.random();return r<.35?rnd(10,999)*1000:r<.6?rnd(100,9999)*100:rnd(10000,999999);}),
 num('g','Millions','3.200.000',()=>{const r=Math.random();return r<.35?rnd(1,30)*1e6:r<.8?rnd(10,9999)*1e5:rnd(1e6,999999999);}),
 {...num('y','Years','1992',()=>Math.random()<.2?rnd(1000,1799):Math.random()<.5?rnd(1800,1999):rnd(2000,2050)),hint:'Read a year like any other number, not in pairs.'},
 {id:'n',t:'With a noun',ex:'21 casas',hint:'One and the hundreds agree with the noun.',gen:()=>{const r=Math.random(),n=r<.3?one([21,31,41,51,61,71,81,91]):r<.6?rnd(2,9)*100+one([0,0,1,21,31,rnd(2,99)]):r<.72?one([101,121,201,1001,21000,200000,500000]):rnd(2,999);return n+' '+one(Math.random()<.65?NF:NM);},
  make:v=>{const[a,b]=v.split(' '),n=+a,e=NF.includes(b)?'una':'un',f=forms(n,e);return{show:fmt(n)+' '+b,words:f[0]+' '+b,acc:[...f.map(x=>x+' '+b),...f],dig:String(n),n,noun:b,end:e};}},
 {id:'p',t:'Prices',ex:'3,50 €',gen:()=>rnd(Math.random()<.7?2:21,Math.random()<.7?30:199)*100+one([5,10,15,20,25,30,40,45,50,50,55,60,65,70,75,80,90,95,99]),
  make:v=>{const n=+v,e=Math.floor(n/100),c=n%100,E=words(e,'un')+(e===1?' euro':' euros'),A=forms(e,'un').map(x=>x+(e===1?' euro':' euros')),B=forms(c,'uno'),r=[];A.forEach(a=>B.forEach(b=>r.push(a+' con '+b,a+' '+b,a+' y '+b+' céntimos',a+' con '+b+' céntimos')));forms(e,'uno').forEach(a=>B.forEach(b=>r.push(a+' con '+b)));return{show:e+','+String(c).padStart(2,'0')+' €',words:E+' con '+words(c),acc:r,dig:e+','+String(c).padStart(2,'0'),n};}},
 {id:'t',t:'The time',ex:'4:40',gen:()=>rnd(1,12)+':'+String(one([0,5,10,15,15,20,25,30,30,35,40,45,45,50,55])).padStart(2,'0'),
  make:v=>{const[h,m]=v.split(':').map(Number),nx=h%12+1,s=x=>(x===1?'es ':'son ')+hora(x),r=[];let w;const mm=x=>x===15?'cuarto':x===30?'media':U[x]||words(x);
   if(m===0){w=s(h);r.push(w,w+' en punto');}else{if(m<=30)w=s(h)+' y '+mm(m);else{w=s(nx)+' menos '+mm(60-m);const q=m===45?'un cuarto':words(60-m);r.push((m===45?'es ':'son ')+q+' para '+hora(nx),q+' para '+hora(nx));if(m===45)r.push('cuarto para '+hora(nx),'son cuarto para '+hora(nx));}r.push(w,s(h)+' y '+words(m),s(h)+' '+words(m));}
   r.slice().forEach(x=>{const z=x.replace(/^(es|son) /,'');r.push(z,z.replace(/^(la|las) /,''));});return{show:v,words:w,acc:[...new Set([...r,...r.map(solid)])],dig:v,time:1};}},
 {id:'h',t:'Dates',ex:'14 February',gen:()=>{const m=rnd(1,12);return rnd(1,ML[m-1])+'/'+m;},
  make:v=>{const[d,m]=v.split('/').map(Number),r=forms(d,'uno').map(x=>'el '+x+' de '+MON[m-1]);if(d===1)r.push('el primero de '+MON[m-1]);if(m===9)r.push(...r.map(x=>x.replace('septiembre','setiembre')));return{show:d+' '+MEN[m-1],words:r[0],acc:[...r,...r.map(x=>x.slice(3))],dig:v};}},
 {id:'o',t:'First to tenth',ex:'3.º',hint:'The ending follows the noun: º is masculine, ª is feminine.',gen:()=>Math.random()<.2?one(['1x','3x']):rnd(1,10)+one(['o','a']),
  make:v=>{const n=parseInt(v,10),k=v.slice(-1),o=ORD[n],w=k==='x'?o.slice(0,-1)+' piso':k==='a'?o.slice(0,-1)+'a':o;return{show:n+(k==='x'?'.er piso':k==='a'?'.ª':'.º'),words:w,acc:k==='x'?[w,o.slice(0,-1)]:[w],dig:String(n)};}},
 {id:'s',t:'Sums',ex:'15 + 8',hint:'Write only the result.',gen:()=>{const k=one('++--x');if(k==='x')return rnd(2,10)+'×'+rnd(2,10);const a=rnd(3,60),b=rnd(2,39);return k==='+'?a+'+'+b:(a+b)+'-'+b;},
  make:v=>{const[,a,k,b]=v.match(/(\d+)([+×-])(\d+)/),x=+a,y=+b,n=k==='+'?x+y:k==='-'?x-y:x*y;return{show:x+{'+':' + ','-':' − ','×':' × '}[k]+y,words:words(n),acc:forms(n,'uno'),ask:words(x)+{'+':' más ','-':' menos ','×':' por '}[k]+words(y),dig:String(n),n};}}
];
const SET=Object.fromEntries(SETS.map(s=>[s.id,s])),make=k=>{const s=k[0],v=k.slice(2);return Object.assign(SET[s].make(v),{key:k,set:s});};

function lev(a,b){const p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let q=p[0];p[0]=i;for(let j=1;j<=b.length;j++){const t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,q+(a[i-1]===b[j-1]?0:1));q=t;}}return p[b.length];}
const es=s=>'<i lang="es">'+esc(s)+'</i>';
function explain(it,v){const b=bare(v),right=bare(it.words),W=b.split(' '),R=right.split(' ');
 if(/\d/.test(v))return'Write it in words, not in digits.';
 if(it.set==='o'){const s=b.replace(/ piso$/,''),r=right.replace(/ piso$/,'');if(s.slice(0,-1)===r.slice(0,-1)||r+'o'===s)return it.key.endsWith('x')?'Before a masculine noun, '+es('primero')+' and '+es('tercero')+' lose the final o.':it.key.endsWith('a')?'ª is feminine, so it ends in -a.':'º is masculine, so it ends in -o.';}
 if(it.set==='t'){if(/^es las|^son la /.test(b))return'One o’clock is '+es('es la una')+'; all the others are '+es('son las')+'.';if(/menos/.test(right)&&/menos/.test(b)&&bare(it.acc[0])!==b){const h=s=>(s.match(/^(?:es |son )?(?:la |las )?(\w+)/)||[])[1];if(h(b)!==h(right)&&VAL[h(b)]===+it.dig.split(':')[0])return'With '+es('menos')+', name the next hour: at '+it.dig+' it is almost '+es(h(right))+'.';}if(/menos/.test(right)&&/ y /.test(b)&&!/menos/.test(b))return'After half past, name the next hour and take the minutes away with '+es('menos')+'.';}
 if(it.set==='p'&&/ y /.test(b)&&!/centimos/.test(b)&&!/ y /.test(right))return'Join euros and cents with '+es('con')+'.';
 if(it.set==='h'&&(/ en | del /.test(b)||!/ de /.test(b)))return'Day and month are joined with '+es('de')+'.';
 const odd={cincocientos:'quinientos',cincocientas:'quinientas',sietecientos:'setecientos',sietecientas:'setecientas',nuevecientos:'novecientos',nuevecientas:'novecientas'};for(const w of W)if(odd[w])return es(odd[w])+' is irregular: there is no “'+esc(w)+'”.';
 if(/\bun mil\b/.test(b)&&!/(veinti|y )un mil/.test(b)&&!/\bun mil\b/.test(right))return'1000 is just '+es('mil')+', without '+es('un')+'.';
 if(/\b(cien|ciento|\w+cient[oa]s|quinient[oa]s|mil|millon|millones) y\b/.test(b))return'There is no '+es('y')+' after hundreds, thousands or millions. Use it only between tens and units, from 31 to 99.';
 if(/\bveinte y\b|\bdiez y\b|\bdieci \w|\bveinti \w|\bveinte (un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/.test(b))return'From 16 to 29, write one word.';
 if(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) (uno|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/.test(b)&&/ y /.test(right))return'From 31 to 99, put '+es('y')+' between tens and units.';
 if(/\bcien (?!mil\b|millones\b)\w/.test(b)&&/ciento /.test(right))return es('Cien')+' becomes '+es('ciento')+' when a smaller number follows.';
 if(/\bciento($| mil| millones)/.test(b)&&/\bcien\b/.test(right))return'Exactly 100, and before '+es('mil')+', it is '+es('cien')+'.';
 if(/millones/.test(b)!==/millones/.test(right)&&/millon/.test(b))return'One: '+es('un millón')+'. More than one: '+es('millones')+'.';
 const base=s=>s.split(' ').map(w=>w==='y'?w:BLOCK(w)).join(' ');
 if(it.noun&&base(b.replace(' '+bare(it.noun),''))===base(right.replace(' '+bare(it.noun),'')))return it.end==='una'?es(it.noun)+' is feminine: '+es('una, veintiuna, doscientas, quinientas')+'.':es(it.noun)+' is masculine: '+es('un, veintiún, doscientos, quinientos')+'.';
 if(it.n!=null&&it.set!=='p'){const a=value(it.noun?b.replace(new RegExp(' ?'+bare(it.noun)+'$'),''):b);if(a===it.n&&!isNaN(a))return'The parts are right, but not the form.';if(!isNaN(a)&&b){const s=/sesenta/.test(b)&&/setenta/.test(right)||/setenta/.test(b)&&/sesenta/.test(right);return'You wrote '+fmt(a)+'.'+(s?' '+es('Sesenta')+' is 60 and '+es('setenta')+' is 70: think of '+es('seis')+' and '+es('siete')+'.':'');}}
 const bad=W.find(w=>!R.includes(w)),near=bad&&R.filter(w=>!W.includes(w)).map(w=>[lev(w,bad),w]).sort((x,y)=>x[0]-y[0])[0];if(near&&near[1].length>2&&near[0]<=Math.min(3,near[1].length/2)){const full=norm(it.words).split(' ').find(w=>bare(w)===near[1])||near[1];return'Check the spelling of '+es(full)+'.';}
 return'';}

// English words, for Translate
const EU='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),ET=' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const e99=n=>n<20?EU[n]:ET[Math.floor(n/10)]+(n%10?'-'+EU[n%10]:''),e999=n=>[n>99?EU[Math.floor(n/100)]+' hundred':'',n%100?e99(n%100):''].filter(Boolean).join(' and ');
const english=n=>{if(!n)return'zero';const M=Math.floor(n/1e6),K=Math.floor(n%1e6/1000),R=n%1000;const p=[M?e999(M)+' million':'',K?e999(K)+' thousand':''].filter(Boolean).join(', ');return p+(R?(p?R<100?' and ':', ':'')+e999(R):'');};
const EO=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
window.PM_NUM={U,T,H,words,forms,fmt,value,VAL,BLOCK,blocks,NAME,BV,SETS,SET,make,lev,es,explain,english,e99,EO,MON,MEN};
})();
