/* Plaza Mayor: Spanish conjugator. Works offline; add a verb to LIST to extend it. */
(function(root){
const P=['yo','tú','él, ella, usted','nosotros/as','vosotros/as','ellos, ellas, ustedes'];
// inf, meaning, options: c=vowel change, y=irregular yo, pt=preterite stem, f=future stem, pp=participle, full overrides
const LIST=[
['ser','to be (what)',{pres:'soy eres es somos sois son',pret:'fui fuiste fue fuimos fuisteis fueron',impf:'era eras era éramos erais eran',subjStem:'se',imp:'sé'}],
['estar','to be (where, how)',{pres:'estoy estás está estamos estáis están',pt:'estuv',subj:'esté estés esté estemos estéis estén',imp:'está'}],
['haber','to have (helper verb)',{pres:'he has ha hemos habéis han',pt:'hub',f:'habr',subjStem:'hay',noimp:1}],
['ir','to go',{pres:'voy vas va vamos vais van',pret:'fui fuiste fue fuimos fuisteis fueron',impf:'iba ibas iba íbamos ibais iban',subjStem:'vay',imp:'ve',ger:'yendo',pp:'ido'}],
['tener','to have',{c:'ie',y:'tengo',pt:'tuv',f:'tendr',imp:'ten'}],
['hacer','to do, make',{y:'hago',pret:'hice hiciste hizo hicimos hicisteis hicieron',f:'har',pp:'hecho',imp:'haz'}],
['poder','can, to be able to',{c:'ue',pt:'pud',f:'podr',ger:'pudiendo'}],
['querer','to want, love',{c:'ie',pt:'quis',f:'querr'}],
['decir','to say, tell',{c:'i',y:'digo',pt:'dij',f:'dir',pp:'dicho',imp:'di'}],
['venir','to come',{c:'ie',y:'vengo',pt:'vin',f:'vendr',imp:'ven',ger:'viniendo'}],
['poner','to put',{y:'pongo',pt:'pus',f:'pondr',pp:'puesto',imp:'pon'}],
['salir','to go out, leave',{y:'salgo',f:'saldr',imp:'sal'}],
['saber','to know (facts)',{y:'sé',pt:'sup',f:'sabr',subjStem:'sep'}],
['conocer','to know (people, places)',{}],
['dar','to give',{pres:'doy das da damos dais dan',pret:'di diste dio dimos disteis dieron',subj:'dé des dé demos deis den',ger:'dando'}],
['ver','to see',{pres:'veo ves ve vemos veis ven',pret:'vi viste vio vimos visteis vieron',impf:'veía veías veía veíamos veíais veían',pp:'visto',y:'veo'}],
['traer','to bring',{y:'traigo',pt:'traj',pp:'traído',ger:'trayendo'}],
['oír','to hear',{pres:'oigo oyes oye oímos oís oyen',y:'oigo',pret:'oí oíste oyó oímos oísteis oyeron',impf:'oía oías oía oíamos oíais oían',f:'oir',pp:'oído',ger:'oyendo'}],
['hablar','to speak',{}],['trabajar','to work',{}],['estudiar','to study',{}],['comprar','to buy',{}],['llamar','to call',{}],
['llegar','to arrive',{}],['pagar','to pay',{}],['buscar','to look for',{}],['explicar','to explain',{}],
['empezar','to start',{c:'ie'}],['pensar','to think',{c:'ie'}],['cerrar','to close',{c:'ie'}],
['encontrar','to find',{c:'ue'}],['recordar','to remember',{c:'ue'}],['jugar','to play',{c:'ue'}],
['comer','to eat',{}],['beber','to drink',{}],['aprender','to learn',{}],['vender','to sell',{}],['romper','to break',{pp:'roto'}],
['leer','to read',{}],['creer','to believe',{}],['caer','to fall',{y:'caigo'}],
['entender','to understand',{c:'ie'}],['perder','to lose',{c:'ie'}],['volver','to return',{c:'ue',pp:'vuelto'}],
['vivir','to live',{}],['escribir','to write',{pp:'escrito'}],['abrir','to open',{pp:'abierto'}],
['pedir','to ask for',{c:'i'}],['servir','to serve',{c:'i'}],['seguir','to follow, continue',{c:'i'}],['elegir','to choose',{c:'i'}],
['sentir','to feel, be sorry',{c:'ie'}],['preferir','to prefer',{c:'ie'}],['dormir','to sleep',{c:'ue'}],['morir','to die',{c:'ue',pp:'muerto'}],
['conducir','to drive',{pt:'conduj'}],['construir','to build',{}]
];
const V='aeiouáéíóú';
const E={pres:{a:['o','as','a','amos','áis','an'],e:['o','es','e','emos','éis','en'],i:['o','es','e','imos','ís','en']},
 pret:{a:['é','aste','ó','amos','asteis','aron'],e:['í','iste','ió','imos','isteis','ieron'],i:['í','iste','ió','imos','isteis','ieron']},
 impf:{a:['aba','abas','aba','ábamos','abais','aban'],e:['ía','ías','ía','íamos','íais','ían'],i:['ía','ías','ía','íamos','íais','ían']},
 fut:['é','ás','á','emos','éis','án'],cond:['ía','ías','ía','íamos','íais','ían'],
 subj:{a:['e','es','e','emos','éis','en'],e:['a','as','a','amos','áis','an'],i:['a','as','a','amos','áis','an']}};
function change(stem,to){const from={ie:'e',ue:/u[^aeiou]*$/.test(stem)&&!/[o][^aeiou]*$/.test(stem)?'u':'o',i:'e',u:'o'}[to];
  const k=stem.lastIndexOf(from);return k<0?stem:stem.slice(0,k)+to+stem.slice(k+1);}
// keep the sound of the last consonant before a different vowel
function spell(stem,end,cl){const f=end[0],front='eéií'.includes(f);
  if(cl==='a'&&front){if(/c$/.test(stem))return stem.slice(0,-1)+'qu'+end;if(/g$/.test(stem))return stem+'u'+end;if(/z$/.test(stem))return stem.slice(0,-1)+'c'+end;}
  if(cl!=='a'&&!front){if(/gu$/.test(stem))return stem.slice(0,-1)+end;if(/g$/.test(stem))return stem.slice(0,-1)+'j'+end;}
  return stem+end;}
const sp=s=>s.split(' ');
function conj(inf,o){
  o=o||(LIST.find(v=>v[0]===inf)||[,,{}])[2];
  const cl=inf.slice(-2,-1).replace('í','i'),st=inf.slice(0,-2),R={};
  const uir=/uir$/.test(inf)&&!/guir$/.test(inf),ch=o.c,ir2=cl==='i'&&ch?{ie:'i',ue:'u',i:'i'}[ch]:null;
  const zc=/[aeiou]c$/.test(st)&&cl!=='a'&&!/hac$|dec$/.test(st)&&!o.y;
  // present
  R.pres=o.pres?sp(o.pres):E.pres[cl].map((e,i)=>{let s=st;const boot=i<3||i===5;if(boot&&ch)s=change(st,ch);if(boot&&uir)s=st+'y';
    if(i===0&&zc)return st.slice(0,-1)+'zco';return spell(s,e,cl);});
  if(o.y)R.pres[0]=o.y;
  // preterite
  const iy=cl!=='a'&&V.includes(st.slice(-1))&&!/gu$/.test(st);
  if(o.pret)R.pret=sp(o.pret);
  else if(o.pt)R.pret=['e','iste','o','imos','isteis',/j$/.test(o.pt)?'eron':'ieron'].map(e=>o.pt+e);
  else R.pret=E.pret[cl].map((e,i)=>{let s=st;if(ir2&&(i===2||i===5))s=change(st,ir2);
    if(iy){if(i===2)return s+'yó';if(i===5)return s+'yeron';if(!uir)return s+e.replace(/^i/,'í');return s+e;}
    return spell(s,e,cl);});
  R.impf=o.impf?sp(o.impf):E.impf[cl].map(e=>st+e);
  const fs=o.f||inf;R.fut=E.fut.map(e=>fs+e);R.cond=E.cond.map(e=>fs+e);
  // present subjunctive
  if(o.subj)R.subj=sp(o.subj);
  else if(o.subjStem)R.subj=E.subj.e.map(e=>o.subjStem+e);
  else R.subj=E.subj[cl].map((e,i)=>{let s;if(o.y||zc||uir)s=R.pres[0].slice(0,-1);
    else{const boot=i<3||i===5;s=ch&&boot?change(st,ch):st;if(!boot&&ir2)s=change(st,ir2);}
    if(/(go|zco|yo|eo)$/.test(R.pres[0])&&(o.y||zc||uir))return s+e;return spell(s,e,cl);});
  // imperfect subjunctive from ellos preterite
  const b=R.pret[5].slice(0,-3),acc=b.slice(0,-1)+{a:'á',e:'é'}[b.slice(-1)];
  R.isub=['ra','ras','ra','ramos','rais','ran'].map((e,i)=>(i===3?acc:b)+e);
  R.isub2=['se','ses','se','semos','seis','sen'].map((e,i)=>(i===3?acc:b)+e);
  R.ger=o.ger||(cl==='a'?st+'ando':(ir2?change(st,ir2):st)+(iy?'yendo':'iendo'));
  R.part=o.pp||(cl==='a'?st+'ado':st+(iy&&!uir?'ído':'ido'));
  R.imp=o.noimp?null:{tu:o.imp||R.pres[2],usted:R.subj[2],vos:(inf==='oír'?'oíd':inf.slice(0,-1)+'d'),ustedes:R.subj[5]};
  return R;}
function regular(inf){const cl=inf.slice(-2,-1).replace('í','i'),st=inf.slice(0,-2);
  return{pres:E.pres[cl].map(e=>st+e),pret:E.pret[cl].map(e=>st+e),impf:E.impf[cl].map(e=>st+e),fut:E.fut.map(e=>inf+e),cond:E.cond.map(e=>inf+e),
   subj:E.subj[cl].map(e=>st+e),isub:(b=>['ra','ras','ra','ramos','rais','ran'].map((e,i)=>(i===3?b.slice(0,-1)+{a:'á',e:'é'}[b.slice(-1)]:b)+e))(st+(cl==='a'?'a':'ie')),
   ger:st+(cl==='a'?'ando':'iendo'),part:st+(cl==='a'?'ado':'ido')};}
const H={perf:'he has ha hemos habéis han',plu:'había habías había habíamos habíais habían',futp:'habré habrás habrá habremos habréis habrán',condp:'habría habrías habría habríamos habríais habrían',psub:'haya hayas haya hayamos hayáis hayan',plsub:'hubiera hubieras hubiera hubiéramos hubierais hubieran'};
root.PMV={P,LIST,conj,regular,H};
})(typeof window!=='undefined'?window:globalThis);
