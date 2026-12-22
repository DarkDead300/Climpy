const ROOMS={banheiro:"Banheiro",cozinha:"Cozinha",quarto:"Quarto",sala:"Sala"};
// [id, cômodo, nome, dias, minutos, itens, passos]
const T=[
["vaso","banheiro","Vaso sanitário",7,10,"Luvas, escova sanitária, pano separado e desinfetante de banheiro",["Dê descarga.","Aplique o produto por dentro, embaixo da borda.","Espere o tempo indicado no rótulo.","Esfregue com a escova e dê descarga.","Passe o pano com desinfetante na tampa, no assento e por fora."]],
["box","banheiro","Box",7,15,"Luvas, esponja macia, rodo, detergente e água",["Tire os frascos e o cabelo do ralo.","Passe água com detergente no vidro e nas paredes.","Esfregue o chão e os cantos.","Enxágue bem.","Puxe a água com o rodo."]],
["pia-b","banheiro","Pia e espelho",7,8,"Esponja macia, pano seco e detergente",["Tire os objetos de cima da pia.","Esfregue a pia e a torneira com detergente.","Enxágue e seque.","Passe um pano levemente úmido no espelho e depois o seco."]],
["pia-c","cozinha","Louça e pia",1,15,"Esponja e detergente",["Jogue os restos de comida no lixo.","Lave copos, depois talheres, pratos e por último panelas.","Lave a pia e limpe o ralo."]],
["fogao","cozinha","Fogão e bancada",3,10,"Esponja macia, pano e detergente",["Espere o fogão esfriar. Se for elétrico, tire da tomada.","Tire os farelos.","Passe a esponja com detergente.","Retire o sabão com pano úmido e seque."]],
["geladeira","cozinha","Geladeira",15,20,"Pano, esponja e detergente neutro",["Jogue fora o que venceu ou estragou.","Tire os alimentos de uma prateleira por vez.","Limpe com água e detergente neutro.","Seque e guarde."]],
["cama","quarto","Roupa de cama",7,15,"Lençol e fronha limpos, sabão para roupa",["Tire lençol e fronhas.","Coloque para lavar seguindo a etiqueta.","Ponha os limpos na cama."]],
["chao-q","quarto","Chão do quarto",7,15,"Vassoura, pá, rodo, pano de chão e desinfetante",["Recolha roupas e objetos.","Varra do fundo para a porta.","Passe o pano com desinfetante diluído como diz o rótulo.","Confira antes se o produto serve para o seu piso."]],
["sofa","sala","Sofá",15,15,"Aspirador ou escova macia e pano levemente úmido",["Tire almofadas e objetos.","Aspire ou escove, inclusive nas frestas.","Mancha: veja a etiqueta do sofá e teste num canto escondido.","Não encharque o tecido."]],
["chao-s","sala","Chão e móveis da sala",7,20,"Pano seco, vassoura, pá, rodo, pano de chão e desinfetante",["Tire o pó dos móveis com pano seco.","Varra o chão.","Passe o pano com produto próprio para o seu piso."]]
];
const BASE=["banheiro","cozinha","quarto","sala"];
Object.assign(ROOMS,{area:"Área de serviço",quintal:"Quintal",pets:"Pets",geral:"Casa toda"});
const FIXOS=Object.keys(ROOMS);
// sugestões de um toque: [nome, cômodo, dias, minutos]
const SUG=[["Tirar o lixo","geral",2,5],["Lavar roupa","area",7,15],["Limpar a área de serviço","area",15,15],["Varrer o quintal","quintal",7,15],["Cuidar das plantas","quintal",2,10]];
// tarefas que um cômodo novo já ganha
const MODELOS={quarto:["cama","chao-q"],banheiro:["vaso","box","pia-b"],lavabo:["vaso","pia-b"],cozinha:["pia-c","fogao","geladeira"],sala:["sofa","chao-s"],outro:["chao-q"]};
const TIPOS={quarto:"Quarto",sala:"Sala",banheiro:"Banheiro",lavabo:"Lavabo",cozinha:"Cozinha",area:"Área de serviço",quintal:"Quintal",outro:"Outro"};
const VEZ=["almoço","jantar"];
let S={rooms:BASE.slice(),done:{}},tab="hoje",rapido=false,ed=null,certeza="",recado="",alvoRecado="aviso";
try{const v=JSON.parse(localStorage.getItem("casa"));if(v&&v.rooms&&v.done)S=v}catch(e){}
for(const k of ["start","freq","prev","log","resp","turn","edit","vezes","fila","ini","by","pet","mov"])S[k]=S[k]||{};
S.extra=S.extra||[];S.people=S.people||[];S.quartos=S.quartos||[];S.pets=S.pets||[];S.del=S.del||[];S.hist=S.hist||[];
S.setup=S.setup||S.people.length>0;S.faxinas=Array.isArray(S.faxinas)?S.faxinas:[];
// jogo: XP, nível e conquistas
const jogoNovo=!Number.isFinite(S.xp);
S.conq=S.conq&&typeof S.conq==="object"?S.conq:{};S.xpDia=S.xpDia&&typeof S.xpDia==="object"?S.xpDia:{};
S.xp=Number.isFinite(S.xp)?S.xp:S.hist.reduce((n,h)=>n+(h.x??15),0);
S.total=Number.isFinite(S.total)?S.total:S.hist.length;
S.modoLimpeza=S.modoLimpeza==="dia"?"dia":"semana";S.diaFaxina=Number.isInteger(S.diaFaxina)&&S.diaFaxina>=0&&S.diaFaxina<=6?S.diaFaxina:6;
// dias da faxina: um ou vários (ex.: seg, qua e sex); diaFaxina guarda o último deles e marca o fim da semana da sequência
function normDias(a,f){const v=[...new Set((Array.isArray(a)?a:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<=6))].sort((x,y)=>x-y);return v.length?v:[f]}
S.diasFaxina=normDias(S.diasFaxina,S.diaFaxina);S.diaFaxina=Math.max(...S.diasFaxina);
// guarda a escolha da tela "Como você prefere limpar?": semana, um dia só ou vários dias
function aplicaRotina(){S.modoLimpeza=modoEsc==="semana"?"semana":"dia";S.diasFaxina=normDias(modoEsc==="dia"?faxDias.slice(-1):faxDias,6);S.diaFaxina=Math.max(...S.diasFaxina)}
// tela de boas-vindas: só na primeira abertura (o Climpy não tem contas; os botões só levam ao app)
const jaEntrou=()=>{try{return localStorage.getItem("climpy-entrada")==="1"}catch(e){return false}};
let entrada=!S.setup&&!jaEntrou();
let trocando="",passo="inicio",quantos=2,resumo="",avisoSeg=false,guia=null,modoEsc=S.modoLimpeza==="dia"&&S.diasFaxina.length>1?"dias":S.modoLimpeza,faxDias=S.diasFaxina.slice();
let semSalvar=false,pediuPersist=false;
const avisoSalvar=()=>{const a=document.getElementById("aviso-salvar");if(a)a.hidden=!semSalvar};
const save=()=>{try{localStorage.setItem("casa",JSON.stringify(S));
 if(semSalvar){semSalvar=false;avisoSalvar()}
 // pede ao navegador para não apagar os dados do app (o Safari limpa sites que ficam dias sem uso)
 if(S.setup&&!pediuPersist){pediuPersist=true;try{navigator.storage?.persist?.()}catch(e){}}}
 catch(e){if(!semSalvar){semSalvar=true;avisoSalvar()}}};
// testa logo de início se o celular deixa guardar (aba anônima ou memória cheia)
try{localStorage.setItem("climpy-teste","1");localStorage.removeItem("climpy-teste")}catch(e){semSalvar=true}
const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
for(const d of Object.values(S.done))S.log[d]=S.log[d]||1;
const esc=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const novoId=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
const quarto=r=>S.quartos.find(q=>q.id===r);
// tarefas já com as edições aplicadas: [id, cômodo, nome, dias, minutos, itens, passos]
function all(){
 return T.filter(t=>!S.del.includes(t[0])).concat(S.extra.map(x=>{const m=T.find(t=>t[0]===x[5]);return [x[0],x[1],x[2],x[3],x[4],m?.[5],m?.[6]]}))
 .map(t=>{const e=S.edit[t[0]];return e?[t[0],e.room in ROOMS?e.room:t[1],e.nome,t[3],e.min,t[5],t[6]]:t})}
const base=t=>t.base||t[0];
const DIAS=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"],DIAS_C=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const freqRaw=t=>t.base?1:S.freq[t[0]]??t[3];
// faxina num dia só: tarefas de 7 dias ou mais caem no dia escolhido, em semanas inteiras
const faxina=t=>S.modoLimpeza==="dia"&&freqRaw(t)>=7;
const freq=t=>{const f=freqRaw(t);return faxina(t)?Math.max(7,Math.round(f/7)*7):f};
const semDia=d=>(d+4)%7;
const proxFax=(d,F)=>d+((F-semDia(d)+7)%7);
const perto=(d,F)=>d+((F-semDia(d)+10)%7)-3;
const has=r=>r==="pets"?S.pets.length>0:r==="geral"||S.rooms.includes(r)||!!quarto(r);
const ativas=()=>all().filter(t=>has(t[1])&&freq(t)>0);
// quem é 2x por dia vira duas: almoço e jantar
const mine=()=>ativas().flatMap(t=>S.vezes[t[0]]===2?VEZ.map((v,i)=>Object.assign([...t],{0:t[0]+"~"+i,2:t[2]+" ("+v+")",base:t[0],slot:i})):[t]);
// faxina em vários dias: cada cômodo vai inteiro para o dia mais leve; com menos cômodos que dias, divide por tarefa
let atrib={sig:"",m:{}};
function diaDe(t){
 const ds=S.diasFaxina;if(ds.length===1)return ds[0];
 const l=ativas().filter(faxina),sig=ds.join()+"|"+l.map(x=>x[0]+":"+x[1]+":"+x[4]+":"+freq(x)).join();
 if(atrib.sig!==sig){
  const m={},carga=ds.map(()=>0),peso=x=>x[4]*7/freq(x),salas=[...new Set(l.map(x=>x[1]))];
  const grupos=salas.length>=ds.length?salas.map(r=>l.filter(x=>x[1]===r)):l.map(x=>[x]);
  grupos.map(g=>[g,g.reduce((n,x)=>n+peso(x),0)]).sort((a,b)=>b[1]-a[1]||String(a[0][0][0]).localeCompare(String(b[0][0][0]))).forEach(([g,w])=>{
   const i=carga.indexOf(Math.min(...carga));carga[i]+=w;for(const x of g)m[x[0]]=ds[i]});
  atrib={sig,m}}
 return atrib.m[t[0]]??ds[0]}
const ancora=t=>{const a=S.done[t[0]]!=null?S.done[t[0]]+freq(t):S.start[t[0]]??day();
 return !faxina(t)?a:S.done[t[0]]!=null?perto(a,diaDe(t)):proxFax(a,diaDe(t))};
// datas previstas; S.mov guarda o que foi adiado, adiantado ou cancelado (dia negativo)
function datas(t,ate){
 const r=[],f=freq(t);
 for(let o=ancora(t),n=0;o<=ate+f&&n<800;o+=f,n++){const d=S.mov[t[0]+"@"+o]??o;if(d>=0)r.push({o,d})}
 return r}
function left(t){
 if(!Object.keys(S.mov).some(k=>k.startsWith(t[0]+"@")))return ancora(t)-day();
 const d=datas(t,day()+120).map(x=>x.d);
 return d.length?Math.min(...d)-day():999}
const every=n=>n==1?"todo dia":"a cada "+n+" dias";
const rotulo=t=>esc(t[2])+(quarto(t[1])?" · "+ROOMS[t[1]]:"");
const pessoa=i=>S.people.find(p=>p.id===i);
const filaDe=ids=>{const f=(ids||[]).map(pessoa).filter(Boolean);return f.length?f:S.people};
// fila diária anda pela data; as outras andam a cada "Já fiz"
function vezDe(fila,diaria,vezes,slot,d,ini,turn){
 const i=diaria?(d-ini)*vezes+slot:turn;
 return fila[((i%fila.length)+fila.length)%fila.length]}
function dono(t,d=day()){
 const b=base(t),r=S.resp[b];
 if(r!=="rot")return pessoa(r)||(S.people.length===1?S.people[0]:undefined);
 if(!S.people.length)return;
 return vezDe(filaDe(S.fila[b]),freq(t)===1,S.vezes[b]===2?2:1,t.slot||0,d,S.ini[b]??day(),S.turn[b]||0)}
function parte(t,p){
 const b=base(t);
 if(S.resp[b]==="rot"&&S.people.length){const f=filaDe(S.fila[b]);return f.some(x=>x.id===p.id)?1/f.length:0}
 return p.id?(S.resp[b]===p.id?1:0):(dono(t)?0:1)}
// espalha o que nunca foi feito: até uns 35 minutos por dia
function plan(){
 const list=mine(),load={};
 for(const t of list)if(S.done[t[0]]==null&&S.start[t[0]]!=null&&!faxina(t)){const d=Math.max(S.start[t[0]],day());load[d]=(load[d]||0)+t[4]}
 let changed=false;
 for(const t of list.filter(t=>S.done[t[0]]==null&&S.start[t[0]]==null).sort((a,b)=>freq(a)-freq(b))){
  let d=day();while(!t.base&&!faxina(t)&&load[d]&&load[d]+t[4]>35)d++;
  S.start[t[0]]=d;if(!faxina(t))load[d]=(load[d]||0)+t[4];changed=true}
 if(changed)save()}
const urg=t=>(1-left(t))/freq(t);
function pick(due,max){let sum=0;return [...due].sort((a,b)=>urg(b)-urg(a)).filter(t=>sum+t[4]<=max&&(sum+=t[4],true))}
// sequência: 1 folga a cada 7 dias seguidos (a cada 4 semanas na faxina de um dia só), no máximo 2
const uni=n=>S.modoLimpeza==="dia"?(n===1?"semana seguida":"semanas seguidas"):(n===1?"dia seguido":"dias seguidos");
function sequencia(){
 const dia=S.modoLimpeza==="dia",hoje=day(),un=d=>dia?Math.floor((d+3-S.diaFaxina)/7):d,cur=un(hoje),meta=dia?4:7;
 const us=[...new Set(Object.keys(S.log).map(Number).filter(d=>S.log[d]>0&&d<=hoje).map(un))].sort((a,b)=>a-b);
 let n=0,folgas=0,melhor=0,prev=null;const cobertos=new Set();
 const cobre=(de,falta)=>{for(let k=1;k<=falta;k++)cobertos.add(de+k)};
 for(const u of us){
  if(prev!=null){const falta=u-prev-1;
   if(falta>0){if(falta<=folgas){folgas-=falta;cobre(prev,falta)}else{n=0;folgas=0}}}
  n++;if(n%meta===0)folgas=Math.min(2,folgas+1);
  melhor=Math.max(melhor,n);prev=u}
 const feitoHoje=prev===cur;
 if(prev!=null&&!feitoHoje){const falta=cur-1-prev;
  if(falta>folgas){n=0;folgas=0}else if(falta>0){folgas-=falta;cobre(prev,falta)}}
 return {n,melhor,folgas,feitoHoje,cobertos,dia,cur,feitas:new Set(us)}}
const streak=()=>sequencia().n;
function cartaoSeq(){
 const q=sequencia(),hoje=day();
 const marco=(q.dia?[2,4,8,12,26,52]:[3,7,14,30,60,100]).find(m=>m>q.n);
 let dias;
 if(q.dia){
  dias=Array.from({length:7},(_,k)=>{const u=q.cur-6+k,d=7*u+3+S.diaFaxina,st=q.feitas.has(u)?"feito":u===q.cur?"hoje":q.cobertos.has(u)?"folga":"perdido";
   const nome={feito:"faxina feita",folga:"folga usada",hoje:"esta semana",perdido:"sem faxina"}[st];
   return `<div class="sd ${st}" role="listitem" aria-label="Semana da faxina de ${texto(d,{day:"numeric",month:"long"})}: ${nome}"><small>${texto(d,{day:"2-digit",month:"2-digit"})}</small><i>${st==="feito"?"✓":st==="folga"?"🛡":""}</i></div>`}).join("")}
 else{
  const ini=hoje-dataUTC(hoje).getUTCDay();
  dias=Array.from({length:7},(_,k)=>{const d=ini+k,st=S.log[d]?"feito":q.cobertos.has(d)?"folga":d===hoje?"hoje":d>hoje?"futuro":"perdido";
   const nome={feito:"feito",folga:"folga usada",hoje:"hoje",futuro:"",perdido:"sem tarefas"}[st];
   return `<div class="sd ${st}" role="listitem" aria-label="${texto(d,{weekday:"long"})}${nome?": "+nome:""}"><small>${["D","S","T","Q","Q","S","S"][k]}</small><i>${st==="feito"?"✓":st==="folga"?"🛡":""}</i></div>`}).join("")}
 const msg=q.dia
  ?(q.feitoHoje?"Sequência garantida esta semana!"+(marco?" Próxima meta: "+marco+" semanas.":""):q.n?"Faça a faxina até "+DIAS[S.diaFaxina]+" para manter a sequência.":"Faça a faxina para começar sua sequência.")
  :(q.feitoHoje?"Sequência garantida hoje!"+(marco?" Próxima meta: "+marco+" dias.":""):q.n?"Faça uma tarefa hoje para manter a sequência.":"Faça uma tarefa hoje para começar sua sequência.");
 return `<section class="seqcard"><div class="seqtopo"><span class="fogo ${q.feitoHoje?"":"cinza"}" aria-hidden="true">🔥</span><div><b>${q.n} ${uni(q.n)}</b><small>Recorde: ${q.melhor} · 🛡 ${q.folgas} ${q.folgas===1?"folga":"folgas"}</small></div></div><div class="semana" role="list">${dias}</div><p>${msg}</p></section>`}
// fila do modo Começar: o que é meu ou sem dono; no modo 15 minutos, só o que cabe
const devidas=()=>mine().filter(t=>left(t)<=0).sort((a,b)=>urg(b)-urg(a)||(a.slot||0)-(b.slot||0));
// rota da faxina: cômodo por cômodo, com o chão por último em cada um
const ORDEM=["quarto","sala","banheiro","lavabo","cozinha","area","quintal","pets","geral"];
const tipoDe=t=>quarto(t[1])?.tipo||t[1];
const posFax=t=>{const i=ORDEM.indexOf(tipoDe(t));return i<0?99:i};
const ehChao=t=>/ch[ãa]o/i.test(t[2])?1:0;
const rotaFaxina=l=>l.map((t,i)=>[t,i]).sort((a,b)=>posFax(a[0])-posFax(b[0])||String(a[0][1]).localeCompare(String(b[0][1]))||ehChao(a[0])-ehChao(b[0])||a[1]-b[1]).map(x=>x[0]);
const hm=m=>m>=60?Math.floor(m/60)+"h"+(m%60?String(m%60).padStart(2,"0"):""):m+" min";
function filaGuia(due){
 let l=due.slice();
 if(S.people.length>1&&pessoa(S.eu)){const meus=l.filter(t=>{const p=dono(t);return !p||p.id===S.eu});if(meus.length)l=meus}
 if(rapido){const p=pick(l,15);if(p.length)l=p}
 if(S.modoLimpeza==="dia"&&l.some(faxina))l=rotaFaxina(l);
 return l}
const lembreProdutos=t=>/desinfetante|detergente|sabão|sanitária|alvejante/i.test(t[5]||"")?`<p class="soft"><small>⚠ Nunca misture produtos de limpeza.</small></p>`:"";
// tempo da faxina: soma o intervalo entre um toque e outro, sem contar pausas longas
function marcaTempo(min,feita){
 const g=guia,agora=Date.now();
 if(S.fax?.d!==day())S.fax={d:day(),seg:0,n:0,est:0};
 S.fax.seg+=Math.min(agora-g.ult,40*6e4);g.ult=agora;
 if(feita){S.fax.n++;S.fax.est+=min}
 save()}
// só guarda a faxina que foi até o fim, sem pular nada; o recorde compara faxinas de tamanho parecido
function registraFaxina(g){
 g.reg=true;
 const f=S.fax;
 if(g.puladas||g.feitas<2||f?.d!==day()||!f.est)return;
 const min=Math.max(1,Math.round(f.seg/6e4)),antes=S.faxinas.filter(x=>x.d!==day()),
  comp=antes.filter(x=>Math.abs(x.est-f.est)<=.3*f.est).map(x=>x.min);
 Object.assign(g,{min,n:f.n,primeira:!comp.length,recorde:comp.length>0&&min<Math.min(...comp),melhor:Math.min(min,...comp)});
 S.faxinas=antes.concat({d:day(),min,n:f.n,est:f.est}).slice(-30);
 const nv0=nivelDe(S.xp).n;S.xp+=30;g.xp=(g.xp||0)+30;
 celebra("🧽 Faxina completa! +30 XP",verificaConquistas({recorde:g.recorde}),nv0);
 save()}
const fimFax=g=>`<p><b>Tempo total: ${hm(g.min)}</b></p>`+(g.recorde?`<p><span class="selo ganho">🏆 Novo recorde de tempo!</span></p>`:g.primeira?`<p class="soft">Primeira faxina registrada. Da próxima vez, tente bater este tempo!</p>`:`<p class="soft">Seu melhor tempo: ${hm(g.melhor)}</p>`)+`<button class="rapido" data-fax-compartilhar>Compartilhar minha faxina</button>${caixaTexto()}<p id="aviso-f" role="status"></p>`;
function salaGuia(g,lista,resto,t){
 const salas=[...new Set(g.ids.map(id=>lista.find(x=>x[0]===id)?.[1]).filter(Boolean))],prox=resto.find(x=>x[1]!==t[1]);
 return `<h2>🧽 ${ROOMS[t[1]]}</h2><p class="soft">Cômodo ${salas.indexOf(t[1])+1} de ${salas.length}${prox?" · depois: "+ROOMS[prox[1]]:" · último cômodo"}</p>`}
function guiado(){
 const g=guia,lista=mine();
 while(g.i<g.ids.length&&!lista.find(t=>t[0]===g.ids[g.i]))g.i++;
 const resto=g.ids.slice(g.i).map(id=>lista.find(t=>t[0]===id)).filter(Boolean),t=resto[0];
 if(!t&&g.fx&&!g.reg)registraFaxina(g);
 if(!t)return `<div class="guia fim"><span class="fogo" aria-hidden="true">${g.feitas?"🎉":"👍"}</span><h2>${g.min?"Faxina completa!":g.feitas?"Missão cumprida!":"Por hoje é isso"}</h2><p>${g.feitas} ${g.feitas===1?"tarefa feita":"tarefas feitas"}${g.puladas?" · "+g.puladas+(g.puladas===1?" pulada":" puladas"):""}</p>${g.min?fimFax(g):""}${g.xp?`<p><span class="selo ganho">+${g.xp} XP nesta sessão</span></p>`:""}${cartaoNivel()}${cartaoSeq()}<button class="primary rapido" data-sair>Voltar para Hoje</button></div>`;
 const total=g.ids.length,p=dono(t),min=resto.reduce((n,x)=>n+x[4],0),pct=g.fx&&g.est?Math.max(0,Math.min(100,100*(1-min/g.est))):100*g.i/total,sala=g.fx?salaGuia(g,lista,resto,t):"";
 const como=t[5]?`<p><b>Pegue:</b> ${t[5]}</p><ol>${t[6].map(x=>"<li>"+x+"</li>").join("")}</ol>${lembreProdutos(t)}`:`<p class="soft">Faça do seu jeito e toque em "Já fiz" quando terminar.</p>`;
 return `<div class="guia"><div class="guia-topo"><button data-sair aria-label="Sair do passo a passo">✕ Sair</button><b>Tarefa ${g.i+1} de ${total}</b></div><div class="barra" aria-hidden="true"><i style="width:${pct}%"></i></div><p class="soft">Faltam uns ${min} min no total</p>${sala}<article class="cartao"><div class="topo">${figura(t)}<span class="info"><b>${esc(t[2])}</b>${quarto(t[1])?`<span class="pill">${ROOMS[t[1]]}</span>`:""}<span class="pill">${t[4]} min</span>${p?`<span class="pill">${av(p)}${esc(p.nome)}</span>`:""}</span></div>${como}</article><button class="primary rapido" data-guia-feito>${resto.length>1?"Já fiz, próxima":"Já fiz, terminar"}</button><button class="rapido" data-guia-pular>Pular esta</button></div>`}
const open=new Set();
// [cor, desenho] por tipo de cômodo
const ICONE={
banheiro:["#1c8ed6",'<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11Z"/>'],
cozinha:["#e8710a",'<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM2 10h20M9 6V3M15 6V3"/>'],
quarto:["#8456d8",'<path d="M3 19V6M3 15h18v4M21 15v-2a4 4 0 0 0-4-4h-6v6M7 12h.1"/>'],
sala:["#d6457a",'<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 11v7h18v-7a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0ZM6 18v2M18 18v2"/>'],
area:["#3f8f3a",'<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7h.1M11 7h.1"/>'],
geral:["#078a75",'<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>']};
ICONE.pets=["#a0622d",'<path d="M12 12c-3 0-6 4-5 6.5s3 .8 5 .8 4 1.700 5-.8-2-6.500-5-6.5Z"/><circle cx="5" cy="11" r="1.600"/><circle cx="9" cy="6" r="1.800"/><circle cx="15" cy="6" r="1.800"/><circle cx="19" cy="11" r="1.600"/>'];
ICONE.quintal=["#2f8f5b",'<path d="M12 21v-9M12 12C7 12 5 9 5 5c5 0 7 3 7 7ZM12 15c4 0 7-2 7-6-4 0-7 2-7 6ZM6 21h12"/>'];
ICONE.lavabo=ICONE.banheiro;ICONE.outro=ICONE.geral;
const unicas=l=>[...new Map(l.map(t=>[base(t),t])).values()];
const quemFez=i=>S.people.length>1?`<label class="fez">Feito por <select id="by-${i}" data-by="${i}">${opcoes([["","?"],...S.people.map(p=>[p.id,esc(p.nome)])],S.by[i]||"")}</select></label>`:"";
function cardDuplo(t){
 const b=base(t),vezes=mine().filter(x=>x.base===b),nome=all().find(x=>x[0]===b)[2];
 const aberto=open.has(b),ajuda=t[5];
 const linhas=vezes.map(v=>{const feito=S.done[v[0]]===day(),p=dono(v),rot=S.resp[b]==="rot";
  return `<div class="vez"><span><b>${v.slot?"Jantar":"Almoço"}</b>${!feito&&p?`<small>${av(p)}${rot?"vez de ":""}${esc(p.nome)}</small>`:""}${feito?quemFez(v[0]):""}</span><button class="${feito?"":"primary"}" data-done="${v[0]}" aria-label="${feito?"Desfazer":"Já fiz"}: ${esc(v[2])}">${feito?"Desfazer":"Já fiz"}</button></div>`}).join("");
 return `<article class="cartao"><div class="topo">${figura(t)}<span class="info"><b>${esc(nome)}</b>${quarto(t[1])?`<span class="pill">${ROOMS[t[1]]}</span>`:""}<span class="pill">${t[4]} min</span><span class="pill">almoço e jantar</span></span>${ajuda?`<button class="ajuda" data-ajuda="${b}" aria-expanded="${aberto}" aria-label="Como fazer: ${esc(nome)}">?</button>`:""}</div>${ajuda&&aberto?`<p><b>Pegue:</b> ${t[5]}</p><ol>${t[6].map(x=>"<li>"+x+"</li>").join("")}</ol>${lembreProdutos(t)}`:""}${linhas}</article>`}
const cards=l=>unicas(l).map(t=>t.base?cardDuplo(t):card(t)).join("");
const EMOJIS=["😀","😎","🥳","🤓","👩","👨","👧","👦","👵","👴","🐶","🐱","🐰","🐦","🐠","🐹"];
function av(p,g){
 const cl=`av${g?" g":""}`,cor=CORES[p.cor]||"#a0622d";
 if(p.foto)return `<img class="${cl}" style="--cor:${cor}" src="${p.foto}" alt="">`;
 return `<span class="${cl}" style="--cor:${cor}" aria-hidden="true">${p.emoji||esc(Array.from(p.nome)[0]||"?").toUpperCase()}</span>`}
function figura(t){
 const pet=S.pets.find(p=>p.id===S.pet[base(t)]);
 if(pet)return av(pet,true);
 const [cor,desenho]=ICONE[quarto(t[1])?.tipo||t[1]];
 return `<span class="icone" style="--cor:${cor}"><svg viewBox="0 0 24 24" aria-hidden="true">${desenho}</svg></span>`}
const alvo=i=>S.people.concat(S.pets).find(p=>p.id===i);
// linha de pessoa ou pet, com troca de avatar
function perfil(p,detalhe=""){
 const painel=trocando===p.id?`<div class="painel"><div class="chips">${EMOJIS.map(e=>`<button type="button" data-emoji="${e}" aria-label="Usar ${e}">${e}</button>`).join("")}</div><label class="arquivo">Escolher foto<input id="foto" type="file" accept="image/*" data-foto="${p.id}"></label><p class="soft"><small>A foto fica só neste celular. Se você compartilhar o código da casa, ela vai junto.</small></p><button type="button" data-emoji="">Usar a inicial</button></div>`:"";
 return `<div class="perfil"><div class="linha"><button type="button" class="troca" data-avatar="${p.id}" aria-expanded="${trocando===p.id}" aria-label="Trocar avatar de ${esc(p.nome)}">${av(p,true)}</button><span class="nome">${esc(p.nome)}${detalhe}</span>${perigo(p.id,"Remover")}</div>${painel}</div>`}
// pet: tarefas que ele já ganha [nome, dias, minutos, vezes]
const ESPECIES={cachorro:["Cachorro","🐶",[["Ração",1,5,2],["Água fresca",1,3],["Passeio",1,20]]],gato:["Gato","🐱",[["Ração",1,5,2],["Água fresca",1,3],["Caixa de areia",1,5]]],outro:["Outro","🐰",[["Comida",1,5],["Água fresca",1,3],["Limpar o cantinho",7,15]]]};
function novoPet(nome,especie){
 const id=novoId("a");
 S.pets.push({id,nome,emoji:ESPECIES[especie][1]});
 for(const [n,f,m,v] of ESPECIES[especie][2]){const t=novoId("x");S.extra.push([t,"pets",n+" · "+nome,f,m]);S.pet[t]=id;S.start[t]=day();if(v===2)S.vezes[t]=2}
 save();render()}
// recorta a foto em um quadradinho pequeno antes de guardar
function guardarFoto(arquivo,id){
 const img=new Image(),url=URL.createObjectURL(arquivo);
 img.onload=()=>{const c=document.createElement("canvas"),l=Math.min(img.width,img.height);c.width=c.height=96;
  c.getContext("2d").drawImage(img,(img.width-l)/2,(img.height-l)/2,l,l,0,0,96,96);URL.revokeObjectURL(url);
  const p=alvo(id);if(p){p.foto=c.toDataURL("image/jpeg",.8);delete p.emoji;trocando="";save();render()}};
 img.onerror=()=>{URL.revokeObjectURL(url);alerta("Não consegui abrir essa foto. Tente uma JPG ou PNG.")};
 img.src=url}
function alerta(x){const f=document.getElementById("fala");f.textContent=x}
function card(t){
 const l=left(t),feito=S.done[t[0]]===day(),when=feito?"feita":l>1?"em "+l+" dias":l===1?"amanhã":l<0?"atrasada":"hoje";
 const tom=feito?"ok":l<0?"atraso":l===0?"hoje":"";
 const aberto=open.has(t[0]),ajuda=t[5];
 const p=dono(t,feito?day():day()+Math.max(0,l)),rodizio=S.resp[base(t)]==="rot";
 const quem=p?`<span class="pill">${av(p)}${rodizio?(feito&&freq(t)>1?"próxima: ":"vez de "):""}${esc(p.nome)}</span>`:"";
 return `<article class="cartao"><div class="topo">${figura(t)}<span class="info"><b>${esc(t[2])}</b><span class="pill ${tom}">${when}</span>${quarto(t[1])?`<span class="pill">${ROOMS[t[1]]}</span>`:""}<span class="pill">${t[4]} min</span><span class="pill">${t.base?"2x por dia":every(freq(t))}</span>${quem}</span>${ajuda?`<button class="ajuda" data-ajuda="${t[0]}" aria-expanded="${aberto}" aria-label="Como fazer: ${esc(t[2])}">?</button>`:""}</div>${ajuda&&aberto?`<p><b>Pegue:</b> ${t[5]}</p><ol>${t[6].map(x=>"<li>"+x+"</li>").join("")}</ol>${lembreProdutos(t)}`:""}${feito?quemFez(t[0]):""}<button class="feito ${feito?"":"primary"}" data-done="${t[0]}">${feito?"Desfazer":"Já fiz"}</button></article>`}
function pintar(){
 const r=document.documentElement,t=r.dataset.theme;
 const m=S.modo||(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"escuro":"colorido");
 r.dataset.modo=m;
 document.getElementById("tema").setAttribute("aria-checked",m==="escuro")}
let audio;
function toca(notas,tipo,volume,dur){
 if(S.mudo)return;
 try{audio=audio||new AudioContext();audio.resume();
  notas.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11;
   o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
   o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur)})}catch(e){}}
function pula(){const m=document.getElementById("mascote");m.classList.remove("pula");void m.offsetWidth;m.classList.add("pula")}
function fala(){pula();toca([520,780,650],"sine",.2,.12)}
// plim a cada "Já fiz"; melodia quando acaba o dia
function som(fim){pula();toca(fim?[523,659,784,1047]:[880,1319],"triangle",.75,.38)}
function mascote(due){
 const reage=!!reacao&&Date.now()<reacaoAte,feliz=reage||(!due.length&&mine().length>0),n=sequencia().n;
 document.getElementById("boca").setAttribute("d",feliz?"M168 274Q195 316 222 274Z":"M176 276Q195 304 214 276Z");
 document.getElementById("brilhos").style.display=feliz?"":"none";
 document.getElementById("fala").textContent=feliz?"Tudo em dia! "+(n>1?n+" "+uni(n)+", continue assim!":"Estou brilhando de alegria."):due.length?(due.length===1?"Falta só 1 tarefa hoje. Vamos?":"Hoje temos "+due.length+" tarefas. Uma de cada vez!"):"Vamos adicionar suas tarefas?";
 if(due.length)document.getElementById("fala").textContent=unicas(due).length===1?"Falta só 1 tarefa hoje. Vamos?":"Hoje temos "+unicas(due).length+" tarefas. Uma de cada vez!";
 const q=document.getElementById("seq");q.hidden=!n;q.textContent="🔥 "+n+" "+uni(n);
 if(guia&&tab==="hoje")document.getElementById("fala").textContent=guia.i<guia.ids.length?(guia.fx?"Cômodo por cômodo, você consegue!":"Você consegue! Só esta agora."):(guia.min?"Faxina completa! Você arrasou!":"Missão cumprida!");
 if(reage)document.getElementById("fala").textContent=reacao;
 document.getElementById("nivel").textContent="⭐ Nível "+nivelDe(S.xp).n;
 barraXp()}
const opcoes=(lista,atual)=>lista.map(([v,n])=>`<option value="${v}"${String(v)===String(atual)?" selected":""}>${n}</option>`).join("");
const perigo=(chave,texto,extra="")=>`<button type="button" data-apagar="${chave}" ${extra}>${certeza===chave?"Confirmar?":texto}</button>`;
const abertas=new Set(["moradores"]);
const secao=(k,titulo,corpo)=>`<details class="sec" data-sec="${k}"${abertas.has(k)?" open":""}><summary>${titulo}</summary>${corpo}</details>`;
// ---------- jogo: XP, níveis e conquistas ----------
// XP para chegar a cada nível: 120, 280, 480, 720... (cada nível pede um pouco mais)
const limiar=L=>(L-1)*(80+20*L);
const TITULOS=[[1,"Iniciante"],[3,"Ajudante"],[5,"Caprichoso"],[8,"Brilhante"],[12,"Mestre da limpeza"],[18,"Lenda do brilho"]];
const tituloDe=n=>TITULOS.filter(x=>n>=x[0]).pop()[1];
function nivelDe(xp){let n=1;while(xp>=limiar(n+1))n++;return {n,atual:xp-limiar(n),prox:limiar(n+1)-limiar(n),titulo:tituloDe(n)}}
// cada tarefa vale 10 XP mais 1 por minuto (até 60); o dia completo vale mais 20
const xpTarefa=t=>10+Math.min(60,t?.[4]||5);
// [id, emoji, nome, descrição, bônus de XP, ok(contexto), progresso(contexto)]
function conquistas(){
 const sem=S.modoLimpeza==="dia",ns=sem?[2,4,8,12,26]:[3,7,14,30,60],xs=[30,60,100,200,400];
 const cont=[[1,"primeira","🌱","Primeira limpeza","Marque sua primeira tarefa.",20],[10,"t10","🧽","10 tarefas","Marque 10 tarefas.",30],[50,"t50","🧼","50 tarefas","Marque 50 tarefas.",60],[100,"t100","🏅","100 tarefas","Marque 100 tarefas.",100],[250,"t250","🏆","250 tarefas","Marque 250 tarefas.",200]]
  .map(([n,id,emoji,nome,desc,xp])=>({id,emoji,nome,desc,xp,ok:c=>c.total>=n,prog:c=>[Math.min(c.total,n),n]}));
 const seq=ns.map((n,i)=>({id:"seq"+(i+1),emoji:"🔥",nome:n+" "+uni(n),desc:(sem?"Faça a faxina por ":"Faça tarefas por ")+n+" "+uni(n)+".",xp:xs[i],ok:c=>c.seq>=n,prog:c=>[Math.min(c.seq,n),n]}));
 const nivel=[[5,"nv5","⭐",50],[10,"nv10","🌟",100]].map(([n,id,emoji,xp])=>({id,emoji,nome:"Nível "+n,desc:"Chegue ao nível "+n+".",xp,ok:c=>c.nv>=n,prog:c=>[Math.min(c.nv,n),n]}));
 return [...cont,...seq,
  {id:"perfeito",emoji:"✨",nome:"Dia perfeito",desc:"Termine todas as tarefas de um dia.",xp:30,ok:c=>!!c.ev.dia},
  {id:"cedo",emoji:"☀️",nome:"Madrugador",desc:"Marque uma tarefa antes das 8h.",xp:25,ok:c=>c.ev.hora<8},
  {id:"coruja",emoji:"🌙",nome:"Coruja",desc:"Marque uma tarefa depois das 22h.",xp:25,ok:c=>c.ev.hora>=22},
  {id:"pet",emoji:"🐾",nome:"Amigo dos pets",desc:"Cuide de um pet.",xp:25,ok:c=>!!c.ev.pet},
  {id:"equipe",emoji:"🤝",nome:"Casa em equipe",desc:"Duas pessoas da casa marcaram tarefas.",xp:40,ok:c=>c.eq>=2},
  {id:"folga",emoji:"🛡",nome:"Folga bem usada",desc:"Use uma folga para salvar sua sequência.",xp:20,ok:c=>c.cob>0},
  {id:"faxina",emoji:"🧹",nome:"Faxina completa",desc:"Termine uma faxina guiada até o fim.",xp:50,ok:c=>c.fax>=1},
  {id:"recorde",emoji:"⚡",nome:"Recorde de faxina",desc:"Bata seu melhor tempo de faxina.",xp:50,ok:c=>!!c.ev.recorde},
  ...nivel]}
// ev: o que acabou de acontecer (hora, dia completo, pet, recorde); o resto vem do histórico
function ctxJogo(ev){
 const q=sequencia();
 return {total:S.total,seq:q.melhor,fax:S.faxinas.length,nv:nivelDe(S.xp).n,cob:q.cobertos.size,eq:new Set(S.hist.map(h=>h.p).filter(Boolean)).size,ev:ev||{}}}
// libera o que foi conquistado e soma o bônus; repete porque o bônus pode subir de nível e liberar outra
function verificaConquistas(ev){
 const novas=[],c=ctxJogo(ev);let mudou=true;
 while(mudou){mudou=false;
  for(const k of conquistas())if(!S.conq[k.id]&&k.ok(c)){S.conq[k.id]=day();S.xp+=k.xp;novas.push(k);mudou=true;c.nv=nivelDe(S.xp).n}}
 return novas}
// avisos que sobem na tela, um de cada vez
const filaToast=[];let toastOn=false;
function avisa(msg,tipo=""){
 if(tipo==="xp")for(let i=filaToast.length-1;i>=0;i--)if(filaToast[i][1]==="xp")filaToast.splice(i,1);
 filaToast.push([msg,tipo]);if(!toastOn)proximoToast()}
function proximoToast(){
 const el=document.getElementById("toast"),x=filaToast.shift();
 if(!el)return;
 if(!x){toastOn=false;el.textContent="";el.className="";return}
 toastOn=true;el.textContent=x[0];el.className=x[1];
 setTimeout(proximoToast,x[1]==="gde"?3000:1800)}
// o mascote comemora conquista e subida de nível por alguns segundos
let reacao="",reacaoAte=0;
function celebra(msg,novas,nv0){
 const nv=nivelDe(S.xp),subiu=nv.n>nv0;
 if(msg)avisa(msg,"xp");
 for(const k of novas)avisa(k.emoji+" Conquista: "+k.nome+" (+"+k.xp+" XP)","gde");
 if(subiu)avisa("⭐ Nível "+nv.n+": "+nv.titulo+"!","gde");
 if(subiu||novas.length){
  reacao=subiu?"Subimos para o nível "+nv.n+"! Eu amei! 🎉":"Conquista nova: "+novas[0].nome+"! 🏆";
  reacaoAte=Date.now()+6000;
  setTimeout(()=>{if(S.setup&&Date.now()>=reacaoAte)mascote(mine().filter(t=>left(t)<=0))},6100);
  setTimeout(()=>toca(subiu?[523,659,784,1047,1319]:[784,988,1319],"triangle",.75,.3),1200)}}
// barra de XP fixa embaixo da tela
let nvBarra=null;
function barraXp(){
 const el=document.getElementById("xpbar"),i=el&&el.firstElementChild;
 if(!el)return;
 el.hidden=!S.setup;if(!S.setup)return;
 const n=nivelDe(S.xp),pct=Math.min(100,100*n.atual/n.prox);
 if(nvBarra!=null&&n.n>nvBarra){
  i.style.width="100%";
  setTimeout(()=>{i.style.transition="none";i.style.width="0%";void i.offsetWidth;i.style.transition="";i.style.width=Math.min(100,100*nivelDe(S.xp).atual/nivelDe(S.xp).prox)+"%"},1000)}
 else i.style.width=pct+"%";
 nvBarra=n.n}
function cartaoNivel(resumo=true){
 const n=nivelDe(S.xp),pct=Math.min(100,Math.round(100*n.atual/n.prox)),lista=conquistas(),ganhas=lista.filter(k=>S.conq[k.id]).length;
 return `<section class="nivelcard"><div class="seqtopo"><span class="estrela" aria-hidden="true">⭐</span><div><b>Nível ${n.n} · ${n.titulo}</b><small>${n.atual} de ${n.prox} XP para o nível ${n.n+1}${resumo?` · 🏆 ${ganhas}/${lista.length}`:""}</small></div></div><div class="barra" role="progressbar" aria-label="XP para o nível ${n.n+1}" aria-valuemin="0" aria-valuemax="${n.prox}" aria-valuenow="${n.atual}"><i style="width:${pct}%"></i></div></section>`}
function conquistasTab(){
 const lista=conquistas(),c=ctxJogo(),q=sequencia(),ganhas=lista.filter(k=>S.conq[k.id]).length,sem7=S.hist.filter(h=>h.d>day()-7);
 const rank=S.people.length>1?S.people.map(p=>[p,sem7.filter(h=>h.p===p.id).reduce((n,h)=>n+(h.x??15),0)]).sort((a,b)=>b[1]-a[1]).map(([p,x])=>`<div class="linha"><span>${av(p)}${esc(p.nome)}</span><b>${x} XP</b></div>`).join(""):"";
 const cards=lista.map(k=>{const ok=!!S.conq[k.id],p=!ok&&k.prog?k.prog(c):null;
  return `<li class="conq${ok?" ganha":""}"><span class="emj" aria-hidden="true">${k.emoji}</span><div><b>${esc(k.nome)}</b><small>${k.desc}</small>${ok?`<span class="pill ok">✓ Conquistada · +${k.xp} XP</span>`:p?`<div class="barra" role="progressbar" aria-label="Progresso: ${esc(k.nome)}" aria-valuemin="0" aria-valuemax="${p[1]}" aria-valuenow="${p[0]}"><i style="width:${100*p[0]/p[1]}%"></i></div><small>${p[0]} de ${p[1]} · +${k.xp} XP</small>`:`<span class="pill">+${k.xp} XP</span>`}</div></li>`}).join("");
 return cartaoNivel(false)
  +`<div class="stats"><div><b>${S.total}</b><small>tarefas feitas</small></div><div><b>${S.xp}</b><small>XP no total</small></div><div><b>${q.melhor}</b><small>${q.dia?"semanas":"dias"} de recorde</small></div></div>`
  +(rank?`<h2>XP da semana</h2>`+rank:"")
  +`<h2>Conquistas (${ganhas}/${lista.length})</h2><ul class="conqs">${cards}</ul>`
  +secao("xp","Como ganhar XP",`<p>Cada tarefa vale 10 XP, mais 1 XP por minuto dela (até 60).</p><p>Terminar todas as tarefas do dia dá +20 XP. Terminar uma faxina guiada dá +30 XP.</p><p>Cada conquista dá um bônus de XP.</p><p class="soft">${S.modoLimpeza==="dia"?"A cada 4 semanas seguidas você ganha 1 folga (máximo 2). Ela salva a sequência se você pular uma semana.":"A cada 7 dias seguidos você ganha 1 folga (máximo 2). Ela salva a sequência se você ficar um dia sem fazer tarefas."}</p>`)}
function rotinaUI(){
 const dia=modoEsc==="dia",dias=modoEsc==="dias";
 const botoes=()=>`<div class="chips">${DIAS_C.map((n,i)=>`<button type="button" data-sem="${i}" aria-pressed="${faxDias.includes(i)}">${n}</button>`).join("")}</div>`;
 const texto=dias?"As tarefas semanais são divididas entre os dias que você marcar, um cômodo por vez. As diárias continuam todo dia.":dia?"As tarefas semanais ficam todas no dia escolhido. As diárias continuam todo dia.":"O app espalha as tarefas pela semana, em uns 35 minutos por dia.";
 return `<div class="chips"><button type="button" data-rotina="semana" aria-pressed="${!dia&&!dias}">Um pouco por dia</button><button type="button" data-rotina="dia" aria-pressed="${dia}">Faxina num dia só</button><button type="button" data-rotina="dias" aria-pressed="${dias}">Escolher os dias</button></div><p class="soft">${texto}</p>${dia?`<p><b>Qual dia?</b></p>${botoes()}`:dias?`<p><b>Quais dias?</b> <span class="soft">Marque quantos quiser.</span></p>${botoes()}`:""}`}
function casa(){
 const check=FIXOS.filter(k=>k!=="geral"&&k!=="pets").map(k=>`<label class="check"><input type="checkbox" id="r-${k}" data-room="${k}"${S.rooms.includes(k)?" checked":""}>${ROOMS[k]}</label>`).join("");
 const meus=S.quartos.map(q=>`<div class="linha"><span>${esc(q.nome)}<br><small class="soft">${TIPOS[q.tipo]}</small></span>${perigo(q.id,"Remover")}</div>`).join("");
 const pets=S.pets.map(p=>perfil(p)).join("");
 const gente=S.sozinho?`<button class="rapido" data-junto>Agora moro com mais gente</button>`:divisao();
 return secao("moradores","Moradores e divisão",gente)
 +(S.sozinho?"":secao("convidar","Convidar a família",convidarUI()))
 +secao("rotina","Como você limpa",rotinaUI())
 +secao("pets","Pets",`${pets}<form id="pet"><label>Nome<input id="pet-nome" required maxlength="20"></label><label>Tipo<select id="pet-tipo">${opcoes(Object.entries(ESPECIES).map(([k,v])=>[k,v[0]]),"cachorro")}</select></label><button class="primary todo">Adicionar pet</button></form>`)
 +secao("comodos","Cômodos",`${meus}<form id="comodo"><label class="todo">Nome do cômodo<input id="c-nome" required maxlength="30" placeholder="Ex.: Quarto das crianças"></label><label class="todo">Tipo<select id="c-tipo">${opcoes(Object.entries(TIPOS),"quarto")}</select></label><button class="primary todo">Adicionar cômodo</button></form><h2>Cômodos gerais</h2>${check}`)
 +secao("som","Som",`<label class="check"><input type="checkbox" data-som${S.mudo?"":" checked"}>Tocar os sons do Climpy</label>`)
 +secao("backup","Backup e outro celular",codigo())
 +secao("zerar","Recomeçar",`<p class="soft">Apaga tudo deste celular e volta para as boas-vindas.</p><button class="rapido" data-zerar>${certeza==="zerar"?"Confirmar? Apaga tudo":"Começar do zero"}</button>`)}
// ---------- edição de tarefas ----------
function rascunho(id){
 if(id==="novo")return {id,nome:"",room:"geral",min:10,f:"7",quem:"",fila:[]};
 const t=all().find(t=>t[0]===id);
 return {id,nome:t[2],room:t[1],min:t[4],f:S.vezes[id]===2?"2x":String(freqRaw(t)),quem:S.resp[id]||"",fila:(S.fila[id]||[]).filter(pessoa)}}
function escala(){
 if(ed.quem!=="rot"||!S.people.length)return "";
 const fila=filaDe(ed.fila),diaria=ed.f==="1"||ed.f==="2x",n=ed.f==="2x"?2:1;
 if(!diaria)return `<p class="todo"><b>Ordem:</b> ${fila.map(p=>esc(p.nome)).join(" → ")}. A vez passa a cada "Já fiz".</p>`;
 const ini=S.ini[ed.id]??day();
 return `<div class="todo"><b>Escala</b><ul>${[0,1,2,3].map(k=>{const d=day()+k,q=i=>esc(vezDe(fila,true,n,i,d,ini,0).nome);
  return `<li>${k===0?"Hoje":k===1?"Amanhã":new Date(d*864e5).toLocaleDateString("pt-BR",{weekday:"long",timeZone:"UTC"})}: ${n===2?"almoço "+q(0)+", jantar "+q(1):q(0)}</li>`}).join("")}</ul></div>`}
function editor(){
 const freqs=[...new Set([1,2,3,7,15,30,+ed.f||1])].sort((a,b)=>a-b).map(o=>[o,every(o)]);
 const chips=ed.quem==="rot"?`<div class="todo"><span class="soft">Toque na ordem do revezamento. Sem escolher, entram todos.</span><div class="chips">${S.people.map(p=>{const i=ed.fila.indexOf(p.id);return `<button type="button" data-fila="${p.id}" aria-pressed="${i>=0}">${i>=0?i+1+". ":""}${esc(p.nome)}</button>`}).join("")}</div></div>`:"";
 return `<form id="editar" class="cartao"><label class="todo">Nome<input id="e-nome" data-ed="nome" required maxlength="40" value="${esc(ed.nome)}"></label>
 <label>Cômodo<select id="e-room" data-ed="room">${opcoes(Object.entries(ROOMS).filter(([k])=>has(k)||k===ed.room||(FIXOS.includes(k)&&k!=="pets")),ed.room)}</select></label>
 <label>Minutos<input id="e-min" data-ed="min" type="number" min="1" max="240" required value="${ed.min}"></label>
 <label class="todo">Frequência<select id="e-f" data-ed="f">${opcoes([["2x","2x por dia (almoço e jantar)"],...freqs,[0,"não fazer"]],ed.f)}</select></label>
 <label class="todo">Quem faz<select id="e-quem" data-ed="quem">${opcoes([["","ninguém definido"],...S.people.map(p=>[p.id,esc(p.nome)]),...(S.people.length>1?[["rot","revezar"]]:[])],ed.quem)}</select></label>
 ${S.people.length?"":'<p class="todo soft">Adicione as pessoas na aba Casa para escolher quem faz.</p>'}${chips}${escala()}
 <button class="primary todo">Salvar</button><button type="button" data-fechar>Cancelar</button>${ed.id==="novo"?"":perigo(ed.id,"Excluir")}</form>`}
function sugestoes(k){
 const q=quarto(k),tipo=q?q.tipo:k,aqui=S.extra.filter(t=>t[1]===k);
 const prontas=q?(MODELOS[tipo]||[]).filter(m=>!aqui.some(t=>t[5]===m)).map(m=>`<button data-modelo="${k}|${m}">+ ${m.startsWith("chao")?"Chão":T.find(t=>t[0]===m)[2]}</button>`)
  :T.filter(t=>t[1]===k&&S.del.includes(t[0])).map(t=>`<button data-volta="${t[0]}">+ ${t[2]}</button>`);
 const soltas=SUG.map((x,i)=>x[1]===tipo&&!aqui.some(t=>t[2]===x[0])?`<button data-sug="${i}" data-em="${k}">+ ${x[0]}</button>`:"");
 return prontas.concat(soltas).join("")}
function tarefas(){
 const solta=ed?.id==="novo"&&!ed.noComodo;
 let h=solta?editor():`<button class="primary rapido" data-editar="novo">+ Nova tarefa</button>`;
 const falta=Object.keys(ROOMS).filter(has).reduce((n,k)=>n+(sugestoes(k).match(/<button/g)||[]).length,0);
 if(falta)h+=`<button class="rapido" data-todas>Adicionar todas as sugestões (${falta})</button>`;
 h+=`<p class="soft">Crie as suas ou toque em uma sugestão.</p>`;
 for(const [k,nome] of Object.entries(ROOMS)){
  if(!has(k))continue;
  const c=all().filter(t=>t[1]===k),sug=sugestoes(k);
  h+=`<h2>${nome}</h2>`+c.map(t=>{if(ed?.id===t[0])return editor();
   const r=S.resp[t[0]],quem=r==="rot"?"revezam":pessoa(r)?esc(pessoa(r).nome):"";
   return `<div class="linha"><span>${esc(t[2])}<br><small class="soft">${freq(t)===0?"não fazer":S.vezes[t[0]]===2?"2x por dia":every(freq(t))} · ${t[4]} min${quem?" · "+quem:""}</small></span><div><button data-editar="${t[0]}" aria-label="Editar ${esc(t[2])}">Editar</button>${perigo(t[0],"Excluir",`aria-label="Excluir ${esc(t[2])}"`)}</div></div>`}).join("");
  h+=ed?.noComodo&&ed.id==="novo"&&ed.noComodo===k?editor():`<div class="chips"><button class="primary" data-novo="${k}" aria-label="Nova tarefa em ${nome}">+ Tarefa</button>${sug}</div>`}
 return h}
function salvar(){
 const nome=ed.nome.trim();if(!nome)return;
 const min=Math.min(240,Math.max(1,Math.round(+ed.min)||10)),f=ed.f==="2x"?1:+ed.f;
 let id=ed.id;
 if(id==="novo"){id=novoId("x");S.extra.push([id,ed.room,nome,f||7,min]);S.start[id]=day()}
 else S.edit[id]={nome,room:ed.room,min};
 S.freq[id]=f;
 if(ed.f==="2x"){
  // o que já foi feito hoje conta como almoço
  if(S.vezes[id]!==2&&S.done[id]!=null)S.done[id+"~0"]=S.done[id];
  S.vezes[id]=2}
 else delete S.vezes[id];
 S.resp[id]=ed.quem;S.fila[id]=ed.fila;
 if(ed.quem==="rot")S.ini[id]=S.ini[id]??day();
 if(FIXOS.includes(ed.room)&&ed.room!=="geral"&&!S.rooms.includes(ed.room))S.rooms.push(ed.room);
 ed=null;save()}
const ESCOLHER=["quarto","sala","cozinha","banheiro","area","quintal"];
const qtd={},nomes={};
function boasVindas(){
 if(passo==="rotina")return `<h2>Como você prefere limpar?</h2>${rotinaUI()}<button class="primary rapido" data-rotina-ok>Continuar</button>`;
 if(passo==="comodos")return `<h2>Quais são os cômodos da sua casa?</h2><p class="soft">Diga quantos há de cada e dê um nome, se quiser.</p><form id="meus-comodos" class="lista">${ESCOLHER.map(k=>{const n=qtd[k]||0;
  return `<div class="todo grupo"><label class="quantos">${ROOMS[k]}<select id="w-${k}" data-qtd="${k}">${opcoes([0,1,2,3,4,5,6].map(i=>[i,i]),n)}</select></label>${Array.from({length:n},(_,i)=>`<input id="w-${k}-${i}" data-nome="${k}-${i}" maxlength="30" value="${esc(nomes[k+"-"+i]||"")}" aria-label="Nome: ${ROOMS[k]} ${i+1}" placeholder="${n>1?ROOMS[k]+" "+(i+1):"Nome (opcional)"}">`).join("")}</div>`}).join("")}<p id="aviso" class="todo" role="status"></p><button class="primary todo">Continuar</button></form>`;
 if(passo==="nomes")return `<h2>Quem mora aí?</h2><form id="moradores"><label class="todo">Seu nome<input id="m-0" required maxlength="20"></label>${Array.from({length:quantos-1},(_,i)=>`<label class="todo">Morador ${i+2}<input id="m-${i+1}" required maxlength="20"></label>`).join("")}<button class="primary todo">Começar</button><button type="button" class="todo" data-passo="inicio">Voltar</button></form>`;
 if(passo==="codigo")return `<h2>Código da casa</h2><textarea id="codigo" rows="4" aria-label="Código da casa" placeholder="Cole aqui o código recebido"></textarea><button class="primary rapido" data-usar>Usar este código</button><button class="rapido" data-passo="inicio">Voltar</button><p id="aviso" role="status"></p>`;
 return `<h2>Antes de começar: quem mora na casa?</h2><button class="primary rapido" data-sozinho>Moro sozinho(a)</button><h2>Moro com mais gente</h2><p class="soft">Quantas pessoas são, contando você?</p><div class="chips">${[2,3,4,5,6].map(n=>`<button data-quantos="${n}">${n}</button>`).join("")}</div><button class="rapido" data-passo="codigo">Recebi um código da casa</button>`}
const quemSou=()=>`<h2>Quem é você?</h2><p class="soft">Para o app saber quem marcou neste celular.</p><div class="chips">${S.people.map(p=>`<button data-eu="${p.id}">${esc(p.nome)}</button>`).join("")}</div>`;
function doDia(){
 const feitas=mine().filter(t=>S.done[t[0]]===day());
 return [...S.people,{nome:"Sem nome"}].map(p=>({p,t:feitas.filter(t=>p.id?S.by[t[0]]===p.id:!pessoa(S.by[t[0]]))})).filter(x=>x.p.id||x.t.length)}
function quadro(){
 return `<h2>Quem fez o quê hoje</h2>`+doDia().map(x=>`<div class="linha"><span><b>${x.p.id?`${av(x.p)}`:""}${esc(x.p.nome)}</b><br><small class="soft">${x.t.map(t=>esc(t[2])).join(", ")||"nada ainda"}</small></span></div>`).join("")+`<button class="rapido" data-resumo>Enviar resumo do dia</button><button class="rapido" data-resumo-sem>Enviar resumo da semana</button><button class="rapido" data-convidar>Convidar alguém da família</button>${resumo?`<textarea id="texto" rows="6" readonly aria-label="Resumo do dia">${esc(resumo)}</textarea>`:""}<p id="aviso" role="status"></p>`}
// usa o compartilhar do celular; se não houver, copia o texto
async function compartilhar(texto,copiado,alvo="aviso",url=""){
 try{await navigator.share(url?{text:texto,url}:{text:texto});return}catch(e){if(e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(url?texto+"\n"+url:texto);recado=copiado;resumo=""}
 catch(e){resumo=url?texto+"\n"+url:texto;recado="Selecione o texto e copie."}
 alvoRecado=alvo;render()}
const caixaTexto=()=>resumo?`<textarea id="texto" rows="6" readonly aria-label="Texto para copiar">${esc(resumo)}</textarea>`:"";
const enviar=()=>compartilhar(`Climpy, ${new Date().toLocaleDateString("pt-BR")}\n`+doDia().map(x=>`${x.p.nome}: ${x.t.map(t=>t[2]).join(", ")||"nada ainda"}`).join("\n"),"Resumo copiado. Cole no grupo da família.");
function textoSemana(){
 const h=S.hist.filter(x=>x.d>day()-7),n=h.length;
 const linhas=[...S.people,{id:"",nome:"Sem nome"}].map(p=>[p.nome,h.filter(x=>p.id?x.p===p.id:!pessoa(x.p)).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 return `Climpy, resumo dos últimos 7 dias\n`+(n?linhas.map(([nome,k])=>`${nome}: ${k} ${k===1?"tarefa":"tarefas"} (${Math.round(100*k/n)}%)`).join("\n")+`\nTotal: ${n} ${n===1?"tarefa":"tarefas"}`:"Ninguém marcou tarefas ainda.")}
// convite: o link do app vai pelo WhatsApp; o código da casa vai em seguida
const linkApp=()=>doArquivo()?location.href.split("#")[0].split("?")[0]:"";
function convidar(){
 const link=linkApp(),
  msg="Oi! Tô usando o Climpy pra gente dividir as tarefas da casa. É simples, mostra quem faz o quê e tem um mascote que comemora cada tarefa feita 😄"+(link?"\n\nAbre aqui: "+link:"")+"\n\nDepois eu te mando o código da casa: no app, toque em \"Recebi um código da casa\" e cole ele lá.";
 const w=window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank");
 S.convidou=true;save();
 if(w)render();else compartilhar(msg,"Convite copiado. Cole no WhatsApp.","aviso-c")}
const convidarUI=()=>`<p class="soft">São 2 passos: primeiro o convite com o link do app, depois o código da casa para a pessoa colar lá. Assim ela vê as mesmas tarefas.</p><button class="primary rapido" data-convidar>1. Convidar pelo WhatsApp</button><button class="rapido" data-codigo-zap>2. Enviar o código da casa</button>${linkApp()?"":`<p class="soft"><small>O link do app entra no convite quando você abre o Climpy pelo endereço publicado (o do Netlify).</small></p>`}${caixaTexto()}<p id="aviso-c" role="status"></p>`;
function compartilharFax(){
 const g=guia,q=sequencia().n;
 compartilhar(`🧼 Faxina feita no Climpy!\n${g.n} ${g.n===1?"tarefa":"tarefas"} em ${hm(g.min)}${g.recorde?" · novo recorde 🏆":""}\n🔥 ${q} ${uni(q)} · ⭐ Nível ${nivelDe(S.xp).n}`,"Texto copiado. Cole onde quiser.","aviso-f",linkApp())}
let mes=null,sel=null,mexendo="";
const dataUTC=d=>new Date(d*864e5);
const texto=(d,o)=>dataUTC(d).toLocaleDateString("pt-BR",{...o,timeZone:"UTC"});
// o que cai em cada dia, do mês mostrado até o fim dele
function agenda(ate){
 const mapa={},hoje=day(),poe=(d,x)=>(mapa[d]=mapa[d]||[]).push(x);
 for(const t of mine()){
  if(S.done[t[0]]===hoje)poe(hoje,{t,feito:true,p:pessoa(S.by[t[0]])});
  const vistos=new Set();let n=0;
  for(const x of datas(t,ate+60).sort((a,b)=>a.d-b.d)){
   const d=Math.max(x.d,hoje);if(vistos.has(d)||d>ate)continue;vistos.add(d);
   if(d===hoje&&S.done[t[0]]===hoje)continue;
   const b=base(t),fila=S.resp[b]==="rot"&&freq(t)>1&&S.people.length;
   poe(d,{t,p:fila?vezDe(filaDe(S.fila[b]),false,1,0,d,0,(S.turn[b]||0)+n):dono(t,d),atrasada:x.d<hoje});n++}}
 return mapa}
function calendario(){
 const hoje=day();sel=sel==null||sel<hoje?hoje:sel;
 const h0=dataUTC(hoje);mes=mes??0;
 const ano=h0.getUTCFullYear(),m=h0.getUTCMonth()+mes;
 const ini=Date.UTC(ano,m,1)/864e5,fim=Date.UTC(ano,m+1,0)/864e5,mapa=agenda(Math.max(fim,sel));
 let celulas="<span></span>".repeat(dataUTC(ini).getUTCDay());
 for(let d=ini;d<=fim;d++){const c=mapa[d]||[];
  celulas+=`<button class="dia${d===hoje?" agora":""}" data-dia="${d}" aria-pressed="${d===sel}" title="${texto(d,{day:"numeric",month:"long"})}"${d<hoje?" disabled":""}>${dataUTC(d).getUTCDate()}${d===hoje?'<span class="sr"> (hoje)</span>':""}<small>${d>=hoje&&c.length?c.length+'<span class="sr"> '+(c.length===1?"tarefa":"tarefas")+"</span>":""}</small></button>`}
 const itens=(mapa[sel]||[]).sort((a,b)=>(a.p?.nome||"~").localeCompare(b.p?.nome||"~"));
 const linhas=itens.map(x=>{const id=x.t[0],aberto=mexendo===id&&!x.feito;
  const painel=aberto?`<div class="painel"><div class="chips"><button data-mover="-1"${sel<=hoje?" disabled":""}>Adiantar 1 dia</button><button data-mover="1">Adiar 1 dia</button><button data-mover="x">Cancelar neste dia</button></div><label class="arquivo">Ou mudar para<input type="date" id="nova-data" data-data="1" min="${dataUTC(hoje).toISOString().slice(0,10)}" value="${dataUTC(sel).toISOString().slice(0,10)}"></label></div>`:"";
  return `<div class="linha"><span><b>${x.p?av(x.p)+esc(x.p.nome):(S.people.length?"Sem responsável":"Você")}</b><br>${rotulo(x.t)}${x.atrasada&&sel===hoje?` <small class="pill atraso">atrasada</small>`:""}</span>${x.feito?`<small class="pill ok">feita</small>`:`<button data-mexer="${id}" aria-expanded="${aberto}">Mudar</button>`}</div>${painel}`}).join("");
 const fora=mine().filter(t=>Object.keys(S.mov).some(k=>k.startsWith(t[0]+"@")&&S.mov[k]===-sel)).map(t=>`<div class="linha"><span><s>${rotulo(t)}</s><br><small class="soft">cancelada</small></span><button data-restaurar="${t[0]}">Restaurar</button></div>`).join("");
 return `<div class="mes"><button data-mes="-1" aria-label="Mês anterior"${mes<=0?" disabled":""}>‹</button><h2>${texto(ini,{month:"long",year:"numeric"})}</h2><button data-mes="1" aria-label="Próximo mês"${mes>=3?" disabled":""}>›</button></div><div class="grade">${["D","S","T","Q","Q","S","S"].map(x=>`<b>${x}</b>`).join("")}${celulas}</div><h2>${sel===hoje?"Hoje, ":""}${texto(sel,{weekday:"long",day:"2-digit",month:"2-digit"})}</h2>${linhas||"<p>Nada marcado neste dia.</p>"}${fora}${doArquivo()?`<h2>Lembretes no celular</h2><p class="soft">Baixe os próximos 14 dias e abra no calendário do celular. Baixe de novo quando mudar as tarefas.</p><label class="arquivo">Horário do aviso<input type="time" id="hora" value="19:00"></label><button class="rapido" data-lembretes>Baixar lembretes</button>`:""}`}
// move ou cancela tudo o que aparece da tarefa no dia escolhido
function mover(id,destino){
 const t=mine().find(t=>t[0]===id),hoje=day();if(!t)return;
 for(const x of datas(t,sel+60))if(Math.max(x.d,hoje)===sel)S.mov[id+"@"+x.o]=destino;
 if(destino>=0)sel=destino;
 const h0=dataUTC(hoje),s0=dataUTC(sel);
 mes=Math.min(3,Math.max(0,(s0.getUTCFullYear()-h0.getUTCFullYear())*12+s0.getUTCMonth()-h0.getUTCMonth()));
 mexendo="";save();render()}
// depois de redesenhar a tela, devolve o foco do teclado ao mesmo botão
function chaveFoco(){
 const a=document.activeElement,v=document.getElementById("view");
 if(!a||a===document.body||!v.contains(a))return null;
 const q=x=>x.replace(/["\\]/g,"\\$&");
 if(a.id)return `[id="${q(a.id)}"]`;
 for(const at of a.attributes)if(at.name.startsWith("data-"))return `[${at.name}="${q(at.value)}"]`;
 return null}
function voltaFoco(k){
 if(!k)return;
 const el=document.querySelector("#view "+k);
 if(el&&el!==document.activeElement)el.focus({preventScroll:true})}
function render(){
 S.quartos.forEach(q=>ROOMS[q.id]=esc(q.nome));
 pintar();avisoSalvar();
 const novo=!S.setup;
 const ent=novo&&entrada,tela=document.getElementById("entrada");
 if(tela.hidden===ent){tela.hidden=!ent;document.querySelector("main").inert=ent;document.documentElement.style.overflow=ent?"hidden":""}
 for(const x of document.querySelectorAll("nav,#seguranca,#nivel,#xpbar"))x.hidden=novo;
 document.getElementById("aviso-seg").hidden=novo||!avisoSeg;
 document.getElementById("seguranca").setAttribute("aria-expanded",String(!novo&&avisoSeg));
 if(novo){document.getElementById("view").innerHTML=boasVindas();document.getElementById("fala").textContent="Oi, eu sou o Climpy! Vamos montar sua casa?";return}
 plan();
 for(const k of ["hoje","cal","tarefas","casa","conq"])document.getElementById("t-"+k).setAttribute("aria-pressed",k===tab);
 const list=mine(),due=list.filter(t=>left(t)<=0).sort((a,b)=>urg(b)-urg(a)||(a.slot||0)-(b.slot||0));let h="";
 if(tab==="casa")h=casa();

 else if(tab==="cal")h=calendario();
 else if(tab==="conq")h=conquistasTab();
 else if(tab==="tarefas")h=tarefas();
 else if(guia)h=guiado();
 else{const pend=new Set(due.map(base));
  const ok=list.filter(t=>S.done[t[0]]===day()&&!pend.has(base(t))),soon=list.filter(t=>left(t)>0&&S.done[t[0]]!==day()&&!pend.has(base(t))).sort((a,b)=>left(a)-left(b));
  const min=x=>x.reduce((n,t)=>n+t[4],0),nd=unicas(due).length,no=unicas(ok).length,n=no+nd;
  if(S.people.length>1&&!pessoa(S.eu))h+=quemSou();
  if(S.people.length>1&&!S.convidou)h+=`<section class="seqcard convite"><b>Chame a família!</b><p class="soft">O Climpy fica melhor quando todo mundo marca o que fez.</p><button class="primary rapido" data-convidar>Convidar pelo WhatsApp</button><button class="rapido" data-convite-nao>Agora não</button><p id="aviso-c" role="status"></p></section>`;
  h+=cartaoNivel()+cartaoSeq();
  if(S.modoLimpeza==="dia"){const ds=S.diasFaxina,dist=x=>(x-semDia(day())+7)%7,f=Math.min(...ds.map(dist)),prox=ds.find(x=>dist(x)===f),nomes=ds.map(x=>DIAS_C[x]);
   h+=`<p class="soft"><b>${f===0?"Hoje é dia de faxina!":(ds.length>1?"Próxima faxina: ":"Dia da faxina: ")+DIAS[prox]+(f===1?" (amanhã)":" (em "+f+" dias)")}</b></p>`+(ds.length>1?`<p class="soft">Seus dias de faxina: ${nomes.slice(0,-1).join(", ")} e ${nomes[nomes.length-1]}</p>`:"")}
  if(n)h+=`<p><b>${no} de ${n} feitas hoje</b></p><div class="barra" aria-hidden="true"><i style="width:${100*no/n}%"></i></div>`;
  if(nd){const f=filaGuia(due),fx=S.modoLimpeza==="dia"&&f.some(faxina),ult=S.faxinas[S.faxinas.length-1];
   if(f.length)h+=`<button class="primary rapido" data-guia>${fx?"🧽 Começar a faxina":"Começar"} · ${f.length} ${f.length===1?"tarefa":"tarefas"} · ${min(f)} min</button>${fx&&ult?`<p class="soft">Sua última faxina: ${hm(ult.min)}</p>`:""}`;
   h+=`<button class="rapido" data-rapido>${rapido?"Ver tudo de hoje":"Tenho 15 minutos"}</button>`}
  if(rapido&&nd){const p=pick(due,15);h+=p.length?"<h2>Cabe em 15 min: "+min(p)+" min</h2>"+cards(p):"<h2>Cabe em 15 min</h2><p>As tarefas de hoje são mais longas que isso. Comece uma e faça o que der.</p>"}
  else h+="<h2>Para hoje: "+nd+(nd?" · "+min(due)+" min":"")+"</h2>"+(cards(due)||"<p>Nada pendente.</p>");
  if(no)h+="<h2>Feito hoje</h2>"+cards(ok);
  if(S.people.length>1&&!rapido)h+=quadro();
  if(soon.length&&!rapido)h+="<h2>Nos próximos dias</h2>"+cards(soon)}
 if(tab==="hoje"&&!list.length)h=`<h2>Sua casa ainda não tem tarefas</h2><p class="soft">Escolha o que precisa ser feito em cada cômodo.</p><button class="primary rapido" data-ir>Adicionar tarefas</button>`;
 const foco=chaveFoco();
 document.getElementById("view").innerHTML=h;
 voltaFoco(foco);
 const a=document.getElementById(alvoRecado)||document.getElementById("aviso");if(a){a.textContent=recado;recado=""}alvoRecado="aviso";
 mascote(due)}
const CORES=["#2a78d6","#e8710a","#8456d8","#d6457a","#3f8f3a","#b88a00"];
const semana=t=>t[4]*7/freq(t);
function novaPessoa(nome){
 const cor=CORES.findIndex((c,i)=>!S.people.some(p=>p.cor===i));
 if(cor<0)return;
 S.people.push({id:novoId("p"),nome,cor});save();render()}
// reparte tudo: a tarefa mais demorada vai para quem está com menos minutos
function dividir(){
 const carga=S.people.map(p=>[p.id,0]),peso=t=>semana(t)*(S.vezes[t[0]]===2?2:1);
 for(const t of ativas().sort((a,b)=>peso(b)-peso(a))){carga.sort((a,b)=>a[1]-b[1]);S.resp[t[0]]=carga[0][0];carga[0][1]+=peso(t)}
 save();render()}
function pizza(titulo,tasks,grande){
 const total=tasks.reduce((n,t)=>n+semana(t),0);
 const partes=[...S.people,{nome:"Sem responsável",cor:-1}].map(p=>{const meus=tasks.filter(t=>parte(t,p)>0);
  return {quem:p.id?p:null,nome:p.nome,cor:CORES[p.cor]??"#9aa5a3",min:meus.reduce((n,t)=>n+semana(t)*parte(t,p),0),meus}}).filter(p=>p.meus.length);
 let ini=0;const fatias=partes.map(p=>{const a=ini;ini+=100*p.min/total;return `${p.cor} ${a}% ${ini}%`}).join(",");
 return `<div class="pizza${grande?" grande":""}"><figure style="background:conic-gradient(${fatias})" aria-hidden="true"></figure><div><h3>${titulo}</h3><ul>${partes.map(p=>`<li>${p.quem?av(p.quem):`<span class="ponto" style="--cor:${p.cor}"></span>`}<b>${esc(p.nome)}</b> ${Math.round(100*p.min/total)}%${grande?" · "+Math.round(p.min)+" min/semana":""}<br><span class="soft">${unicas(p.meus).map(t=>{const o=all().find(x=>x[0]===base(t));return (grande?rotulo(o):esc(o[2]))+(S.resp[base(t)]==="rot"?" (reveza)":"")}).join(", ")}</span></li>`).join("")}</ul></div></div>`}
function divisao(){
 const n=S.people.length,list=mine();
 let h=`<h2>Pessoas na casa: ${n}</h2>`+S.people.map(p=>perfil(p)).join("");
 if(n<CORES.length)h+=`<form id="gente" class="pessoa"><input id="g-nome" required maxlength="20" placeholder="Nome da pessoa" aria-label="Nome da pessoa"><button class="primary">Adicionar</button></form>`;
 if(!n)return h+"<p>Adicione quem mora aí, inclusive você, para dividir as tarefas.</p>";
 if(!list.length)return h+"<p>Adicione tarefas na aba Tarefas para dividir.</p>";
 h+=`<button class="primary rapido" data-dividir>Dividir automaticamente</button><button class="rapido" data-revezar>Revezar todas as tarefas</button>${n>1?`<p class="soft">Ou deixe tudo com uma pessoa só:</p><div class="chips">${S.people.map(p=>`<button data-tudo="${p.id}">${p.id===S.eu?"Eu faço tudo":"Só "+esc(p.nome)+" faz tudo"}</button>`).join("")}</div>`:""}<p class="soft">Para escolher quem faz cada uma, use a aba Tarefas.</p>`;
 const rooms=Object.entries(ROOMS).map(([k,r])=>[r,list.filter(t=>t[1]===k)]).filter(x=>x[1].length);
 if(n<2)return h+`<p class="soft">Com uma pessoa só, tudo fica com ela.</p>`;
 return h+`<h2>Quem faz o quê</h2><div class="pizzas">${pizza("Casa toda, no total",list,true)}${rooms.map(([r,c])=>pizza(r==="Casa toda"?"Tarefas gerais":r,c)).join("")}</div>`}
// ---------- código da casa ----------
const CAMPOS=["rooms","quartos","extra","edit","freq","vezes","people","resp","fila","ini","turn","done","start","log","by","setup","sozinho","pets","pet","del","mov","hist","modoLimpeza","diaFaxina","diasFaxina","faxinas","xp","total","conq","xpDia"];
const gerarCodigo=()=>JSON.stringify(Object.fromEntries(CAMPOS.map(k=>[k,S[k]])));
const codigo=()=>`<p class="soft">Copie o código e guarde em um lugar seguro, ou envie para quem mora com você colar aqui. É uma cópia do momento, não atualiza sozinha. O código tem nomes e fotos: envie só para quem mora com você. Usar um código substitui o que está neste celular.</p><button class="rapido" data-copiar>Copiar código da casa</button><textarea id="codigo" rows="3" aria-label="Código da casa" placeholder="Cole aqui o código recebido"></textarea><button class="rapido" data-usar>Usar este código</button><p id="aviso" role="status"></p>`;
function copiar(){
 const c=document.getElementById("codigo"),a=document.getElementById("aviso");
 c.value=gerarCodigo();
 const manual=()=>{c.select();a.textContent="Selecione o texto e copie."};
 try{navigator.clipboard.writeText(c.value).then(()=>a.textContent="Código copiado.",manual)}catch(e){manual()}}
// o código vem de fora: só entra o que tem o formato esperado
function usar(){
 const cara=p=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p.foto)?{foto:p.foto}:EMOJIS.includes(p.emoji)?{emoji:p.emoji}:{};
 try{const v=JSON.parse(document.getElementById("codigo").value);
  const mapa=(o,ok)=>Object.fromEntries(Object.entries(o||{}).filter(([,x])=>ok(x)));
  const nums=o=>mapa(o,x=>Number.isFinite(x)&&x>=0),texto=x=>typeof x==="string";
  const quartos=(v.quartos||[]).filter(q=>/^r[a-z0-9]+$/.test(q.id)&&texto(q.nome)&&Object.hasOwn(TIPOS,q.tipo)).map(q=>({id:q.id,nome:q.nome,tipo:q.tipo}));
  const room=r=>FIXOS.includes(r)||quartos.some(q=>q.id===r);
  Object.assign(S,{quartos,prev:{},
   rooms:v.rooms.filter(r=>FIXOS.includes(r)),
   extra:v.extra.filter(t=>/^x[a-z0-9]+$/.test(t[0])&&room(t[1])&&texto(t[2])&&t[3]>0&&t[4]>0).map(t=>[t[0],t[1],t[2],+t[3],+t[4],T.some(m=>m[0]===t[5])?t[5]:undefined]),
   edit:Object.fromEntries(Object.entries(mapa(v.edit,e=>e&&texto(e.nome)&&room(e.room)&&e.min>0)).map(([k,e])=>[k,{nome:e.nome,room:e.room,min:+e.min}])),
   people:v.people.filter(p=>/^p[a-z0-9]+$/.test(p.id)&&texto(p.nome)&&CORES[p.cor]).slice(0,6).map(p=>({id:p.id,nome:p.nome,cor:+p.cor,...cara(p)})),
   pets:(v.pets||[]).filter(p=>/^a[a-z0-9]+$/.test(p.id)&&texto(p.nome)).map(p=>({id:p.id,nome:p.nome,...cara(p)})),pet:mapa(v.pet,texto),mov:mapa(v.mov,x=>Number.isInteger(x)),del:(v.del||[]).filter(i=>T.some(m=>m[0]===i)),hist:(Array.isArray(v.hist)?v.hist:[]).filter(h=>h&&Number.isInteger(h.d)&&typeof h.i==="string"&&typeof h.p==="string").map(h=>({d:h.d,i:h.i,p:h.p,x:Number.isFinite(h.x)&&h.x>=0?Math.round(h.x):15})),
   resp:mapa(v.resp,texto),fila:mapa(v.fila,x=>Array.isArray(x)&&x.every(texto)),vezes:mapa(v.vezes,x=>x===2),
   by:mapa(v.by,texto),faxinas:(Array.isArray(v.faxinas)?v.faxinas:[]).filter(x=>x&&Number.isInteger(x.d)&&Number.isFinite(x.min)&&x.min>0&&Number.isFinite(x.est)&&x.est>0).slice(-30).map(x=>({d:x.d,min:Math.round(x.min),n:Math.round(x.n)||0,est:Math.round(x.est)})),setup:true,sozinho:v.sozinho===true,modoLimpeza:v.modoLimpeza==="dia"?"dia":"semana",diaFaxina:Number.isInteger(v.diaFaxina)&&v.diaFaxina>=0&&v.diaFaxina<=6?v.diaFaxina:6,freq:nums(v.freq),ini:nums(v.ini),turn:nums(v.turn),done:nums(v.done),start:nums(v.start),log:nums(v.log)});
  Object.keys(ROOMS).filter(k=>!FIXOS.includes(k)).forEach(k=>delete ROOMS[k]);
  S.xp=Number.isFinite(v.xp)&&v.xp>=0?Math.round(v.xp):S.hist.reduce((n,h)=>n+h.x,0);
  S.total=Number.isInteger(v.total)&&v.total>=0?v.total:S.hist.length;
  S.conq=Object.fromEntries(Object.entries(v.conq||{}).filter(([k,x])=>conquistas().some(c=>c.id===k)&&Number.isInteger(x)));
  S.xpDia=mapa(v.xpDia,x=>Number.isFinite(x)&&x>=0);
  S.diasFaxina=normDias(v.diasFaxina,S.diaFaxina);S.diaFaxina=Math.max(...S.diasFaxina);
  modoEsc=S.modoLimpeza==="dia"&&S.diasFaxina.length>1?"dias":S.modoLimpeza;faxDias=S.diasFaxina.slice();ed=null;recado="Casa carregada.";save();render()}
 catch(e){document.getElementById("aviso").textContent="Esse código não funcionou. Copie o texto inteiro e tente de novo."}}
// ---------- ações ----------
function add(nome,room,f,m){
 const id=novoId("x");
 S.extra.push([id,room,nome,f,m]);S.start[id]=day();
 if(FIXOS.includes(room)&&room!=="geral"&&!S.rooms.includes(room))S.rooms.push(room);
 save();render()}
function novoComodo(nome,tipo){
 const id=novoId("r");
 S.quartos.push({id,nome,tipo});
 save();render()}
function zerar(){
 const modo=S.modo;
 for(const k in S)delete S[k];
 Object.assign(S,{modo,rooms:[],done:{},extra:[],people:[],quartos:[],pets:[],del:[],hist:[],faxinas:[],xp:0,total:0,conq:{},xpDia:{},modoLimpeza:"semana",diaFaxina:6,diasFaxina:[6]});
 for(const k of ["start","freq","prev","log","resp","turn","edit","vezes","fila","ini","by","pet","mov"])S[k]={};
 Object.keys(ROOMS).filter(k=>!FIXOS.includes(k)).forEach(k=>delete ROOMS[k]);
 for(const k in qtd)delete qtd[k];for(const k in nomes)delete nomes[k];
 modoEsc="semana";faxDias=[6];passo="inicio";tab="hoje";ed=null;certeza="";save()}
// sem data fixa: o plano espalha pela semana
function todas(){
 for(const k of Object.keys(ROOMS).filter(has)){
  const caixa=document.createElement("div");caixa.innerHTML=sugestoes(k);
  for(const {dataset:d} of caixa.querySelectorAll("button")){
   if(d.volta){S.del=S.del.filter(x=>x!==d.volta);delete S.done[d.volta];delete S.start[d.volta]}
   else if(d.modelo){const m=d.modelo.split("|")[1],t=T.find(t=>t[0]===m);S.extra.push([novoId("x"),k,m.startsWith("chao")?"Chão":t[2],t[3],t[4],m])}
   else{const [n,,f,min]=SUG[d.sug];S.extra.push([novoId("x"),k,n,f,min])}}}
 save()}
// lembretes: um arquivo que o calendário do celular importa
const doArquivo=()=>!/claude/.test(location.hostname);
function lembretes(){
 const hora=(document.getElementById("hora").value||"19:00").replace(":","")+"00",hoje=day(),mapa=agenda(hoje+13);
 const limpa=x=>String(x).replace(/\\/g,"\\\\").replace(/([,;])/g,"\\$1");
 const l=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Climpy//PT"];
 for(let d=hoje;d<hoje+14;d++){
  const itens=(mapa[d]||[]).filter(x=>!x.feito&&(!pessoa(S.eu)||!x.p||x.p.id===S.eu));if(!itens.length)continue;
  const data=dataUTC(d).toISOString().slice(0,10).replace(/-/g,""),nome="Climpy: "+itens.length+(itens.length===1?" tarefa":" tarefas");
  l.push("BEGIN:VEVENT","UID:climpy-"+d+"@climpy","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+data+"T"+hora,"DURATION:PT15M","SUMMARY:"+nome,"DESCRIPTION:"+itens.map(x=>limpa(x.t[2])).join("\\n"),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+nome,"TRIGGER:PT0M","END:VALARM","END:VEVENT")}
 l.push("END:VCALENDAR");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([l.join("\r\n")],{type:"text/calendar"}));a.download="climpy-lembretes.ics";document.body.append(a);a.click();a.remove()}
function apagar(i){
 const ehBase=T.some(t=>t[0]===i); // "pia-b" e "pia-c" começam com "p", mas são tarefas, não pessoas
 if(!ehBase&&i.startsWith("p")){S.people=S.people.filter(p=>p.id!==i);for(const k in S.resp)if(S.resp[k]===i)delete S.resp[k]}
 else if(!ehBase&&i.startsWith("r")){S.quartos=S.quartos.filter(q=>q.id!==i);S.extra=S.extra.filter(t=>(S.edit[t[0]]?.room??t[1])!==i);delete ROOMS[i];
  for(const k in S.edit)if(S.edit[k].room===i)delete S.edit[k]}
 else if(!ehBase&&i.startsWith("a")){S.pets=S.pets.filter(p=>p.id!==i);S.extra=S.extra.filter(t=>S.pet[t[0]]!==i);for(const k in S.pet)if(S.pet[k]===i)delete S.pet[k]}
 else{if(ehBase){if(!S.del.includes(i))S.del.push(i)}else{S.extra=S.extra.filter(t=>t[0]!==i);delete S.edit[i]}
  if(ed?.id===i)ed=null}
 save()}
function toggle(i){
 const d=day(),b=i.split("~")[0],t=mine().find(t=>t[0]===i),feito=S.done[i]===d,nv0=nivelDe(S.xp).n;
 let ganho=0;
 if(feito){const h=S.hist.find(h=>h.i===i&&h.d===d);S.xp=Math.max(0,S.xp-(h?.x??15));S.total=Math.max(0,S.total-1);S.hist=S.hist.filter(h=>!(h.i===i&&h.d===d))}
 else{ganho=xpTarefa(t);S.xp+=ganho;S.total++;S.hist=S.hist.filter(h=>h.d>d-60).concat({d,i,p:(t&&dono(t)?.id)||pessoa(S.eu)?.id||"",x:ganho})}
 if(!feito)S.by[i]=(t&&dono(t)?.id)||pessoa(S.eu)?.id||"";else delete S.by[i];
 if(feito){S.prev[i]==null?delete S.done[i]:S.done[i]=S.prev[i];delete S.prev[i];if(--S.log[d]<=0)delete S.log[d]}
 else{if(S.done[i]!=null)S.prev[i]=S.done[i];S.done[i]=d;S.log[d]=(S.log[d]||0)+1}
 if(S.resp[b]==="rot"&&t&&freq(t)>1)S.turn[b]=Math.max(0,(S.turn[b]||0)+(feito?-1:1));
 const fim=!mine().some(t=>left(t)<=0);
 if(!feito)som(fim);
 // bônus do dia completo: sai de novo se a tarefa for desfeita
 if(feito&&S.xpDia[d]&&!fim){S.xp=Math.max(0,S.xp-S.xpDia[d]);delete S.xpDia[d]}
 let dia=false;
 if(!feito&&fim&&!S.xpDia[d]&&mine().length){S.xpDia[d]=20;S.xp+=20;ganho+=20;dia=true}
 for(const k of Object.keys(S.xpDia))if(+k<d-60)delete S.xpDia[k];
 if(!feito)celebra("+"+ganho+" XP"+(dia?" · dia completo! 🎉":""),verificaConquistas({hora:new Date().getHours(),dia,pet:!!S.pet[b]}),nv0);
 open.delete(i);save();return ganho}
// ignora o segundo toque de um toque duplo (a lista se reorganiza e o toque cairia em outra tarefa)
let ultimoToque=0;const rapidoDemais=()=>{const a=Date.now();if(a-ultimoToque<300)return true;ultimoToque=a;return false};
document.addEventListener("click",e=>{
 const b=e.target.closest("button");
 if(!b)return;
 const d=b.dataset;
 if(d.entrar){entrada=false;try{localStorage.setItem("climpy-entrada","1")}catch(e){}render();window.scrollTo(0,0);const h=document.querySelector("#view h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}return}
 if(b.id==="mascote"){fala();return}
 if(d.apagar){if(certeza!==d.apagar)certeza=d.apagar;else{certeza="";apagar(d.apagar)}render();return}
 if(!b.hasAttribute("data-zerar"))certeza="";
 if(b.id==="seguranca"){avisoSeg=!avisoSeg;render();return}
 if(b.hasAttribute("data-guia")){const f=filaGuia(devidas());if(f.length){const fx=S.modoLimpeza==="dia"&&f.some(faxina);guia={ids:f.map(t=>t[0]),i:0,feitas:0,puladas:0,fx,est:f.reduce((n,t)=>n+t[4],0),ult:Date.now()};if(fx&&S.fax?.d!==day())S.fax={d:day(),seg:0,n:0,est:0}}render();window.scrollTo(0,0);return}
 if(b.hasAttribute("data-sair")){guia=null;render();return}
 if(b.hasAttribute("data-guia-feito")&&guia){if(rapidoDemais())return;const id=guia.ids[guia.i],min=mine().find(t=>t[0]===id)?.[4]||0;let fez=false;if(S.done[id]!==day()){guia.xp=(guia.xp||0)+toggle(id);guia.feitas++;fez=true}if(guia.fx)marcaTempo(fez?min:0,fez);guia.i++;render();window.scrollTo(0,0);return}
 if(b.hasAttribute("data-guia-pular")&&guia){if(rapidoDemais())return;guia.puladas++;if(guia.fx)marcaTempo(0,false);guia.i++;render();window.scrollTo(0,0);return}
 if(d.rotina||d.sem!==undefined){
  if(d.rotina){modoEsc=d.rotina;if(modoEsc==="dia")faxDias=[faxDias[faxDias.length-1]];else if(modoEsc==="dias"&&faxDias.length<2)faxDias=[1,3,5]}
  if(d.sem!==undefined){const i=+d.sem;faxDias=modoEsc==="dias"?(faxDias.includes(i)?(faxDias.length>1?faxDias.filter(x=>x!==i):faxDias):[...faxDias,i].sort((a,b)=>a-b)):[i]}
  if(S.setup){aplicaRotina();save()}render();return}
 if(b.hasAttribute("data-rotina-ok")){aplicaRotina();S.setup=true;tab="tarefas";save();render();return}
 if(d.tudo){for(const t of ativas()){S.resp[t[0]]=d.tudo;delete S.fila[t[0]]}save();render();return}
 if(d.fila){const i=ed.fila.indexOf(d.fila);i<0?ed.fila.push(d.fila):ed.fila.splice(i,1);render();return}
 if(b.hasAttribute("data-fechar")){ed=null;render();return}
 if(d.dia){sel=+d.dia;mexendo="";render();return}
 if(d.mes){mes+=+d.mes;const h=dataUTC(day());sel=Math.max(day(),Date.UTC(h.getUTCFullYear(),h.getUTCMonth()+mes,1)/864e5);mexendo="";render();return}
 if(d.mexer){mexendo=mexendo===d.mexer?"":d.mexer;render();return}
 if(d.mover){mover(mexendo,d.mover==="x"?-sel:sel+Number(d.mover));return}
 if(d.restaurar){for(const k in S.mov)if(k.startsWith(d.restaurar+"@")&&S.mov[k]===-sel)S.mov[k]=sel;save();render();return}
 if(d.volta){S.del=S.del.filter(x=>x!==d.volta);delete S.done[d.volta];S.start[d.volta]=day();save();render();return}
 if(d.modelo){const [r,m]=d.modelo.split("|"),t=T.find(t=>t[0]===m),id=novoId("x");S.extra.push([id,r,m.startsWith("chao")?"Chão":t[2],t[3],t[4],m]);S.start[id]=day();save();render();return}
 if(d.novo){ed=rascunho("novo");ed.room=ed.noComodo=d.novo;render();document.getElementById("e-nome").focus();return}
 if(b.hasAttribute("data-zerar")){if(certeza!=="zerar")certeza="zerar";else zerar();render();return}
 if(b.hasAttribute("data-ir")){tab="tarefas";render();return}
 if(b.hasAttribute("data-todas")){todas();render();return}
 if(b.hasAttribute("data-lembretes")){lembretes();return}
 if(d.avatar){trocando=trocando===d.avatar?"":d.avatar;render();return}
 if(d.emoji!==undefined){const p=alvo(trocando);if(p){delete p.foto;d.emoji?p.emoji=d.emoji:delete p.emoji;trocando="";save()}render();return}
 if(b.closest("form")&&!d.passo)return;
 if(d.passo){passo=d.passo;render();return}
 if(d.quantos){quantos=+d.quantos;passo="nomes";render();return}
 if(b.hasAttribute("data-sozinho")){S.people=[];S.resp={};S.sozinho=true;passo="comodos";render();return}
 if(b.hasAttribute("data-junto")){S.sozinho=false;tab="casa";save();render();return}
 if(d.eu){S.eu=d.eu;save();render();return}
 if(b.hasAttribute("data-resumo")){enviar();return}
 if(b.hasAttribute("data-resumo-sem")){compartilhar(textoSemana(),"Resumo copiado. Cole no grupo da família.");return}
 if(b.hasAttribute("data-convidar")){convidar();return}
 if(b.hasAttribute("data-convite-nao")){S.convidou=true;save();render();return}
 if(b.hasAttribute("data-codigo-zap")){compartilhar(gerarCodigo(),"Código copiado. Cole na conversa com a pessoa.","aviso-c");return}
 if(b.hasAttribute("data-fax-compartilhar")&&guia&&guia.min){compartilharFax();return}
 if(b.id==="tema"){S.modo=document.documentElement.dataset.modo==="escuro"?"colorido":"escuro";save();pintar();return}
 if(d.ajuda){open.has(d.ajuda)?open.delete(d.ajuda):open.add(d.ajuda);render();document.querySelector(`[data-ajuda="${d.ajuda}"]`)?.focus();return}
 if(d.editar){ed=rascunho(d.editar);render();document.getElementById("editar").scrollIntoView({block:"nearest"});return}
 if(b.hasAttribute("data-revezar")){for(const t of ativas()){S.resp[t[0]]="rot";delete S.fila[t[0]];S.ini[t[0]]=S.ini[t[0]]??day()}save();render();return}
 if(b.hasAttribute("data-dividir")){dividir();return}
 if(b.hasAttribute("data-copiar")){copiar();return}
 if(b.hasAttribute("data-usar")){const c=document.getElementById("codigo");if(S.setup&&c&&c.value.trim()&&!confirm("Usar este código vai substituir tudo que está neste celular (pessoas, tarefas e progresso). Continuar?"))return;usar();return}
 if(b.id.startsWith("t-")){tab=b.id.slice(2);rapido=false;ed=null;guia=null;resumo=""}
 else if(d.done){if(rapidoDemais())return;toggle(d.done)}
 else if(b.hasAttribute("data-rapido"))rapido=!rapido;
 else if(d.sug){const [n,r,f,m]=SUG[d.sug];add(n,d.em||r,f,m);return}
 render()});
document.addEventListener("submit",e=>{e.preventDefault();
 const v=i=>document.getElementById(i).value.trim();
 if(e.target.id==="moradores"){
  const nomes=Array.from({length:quantos},(_,i)=>v("m-"+i));if(nomes.some(n=>!n))return;
  S.people=nomes.map((nome,i)=>({id:novoId("p"),nome,cor:i}));S.eu=S.people[0].id;S.resp={};S.sozinho=false;passo="comodos";render()}
 else if(e.target.id==="meus-comodos"){
  const tem=ESCOLHER.filter(k=>qtd[k]>0);
  if(!tem.length){document.getElementById("aviso").textContent="Escolha a quantidade de pelo menos um cômodo.";return}
  S.rooms=[];S.quartos=[];
  // um só e sem nome é o cômodo geral; os demais ganham nome próprio
  for(const k of tem)for(let i=0;i<qtd[k];i++){const nome=(nomes[k+"-"+i]||"").trim();
   if(qtd[k]===1&&!nome)S.rooms.push(k);else S.quartos.push({id:novoId("r"),nome:nome||ROOMS[k]+" "+(i+1),tipo:k})}
  // casa nova começa sem tarefas: as prontas viram sugestões
  S.del=T.map(t=>t[0]);passo="rotina";save();render()}
 else if(e.target.id==="pet"){if(v("pet-nome"))novoPet(v("pet-nome"),v("pet-tipo"))}
 else if(e.target.id==="gente"){if(v("g-nome"))novaPessoa(v("g-nome"))}
 else if(e.target.id==="comodo"){if(v("c-nome"))novoComodo(v("c-nome"),v("c-tipo"))}
 else{salvar();render()}});
document.addEventListener("input",e=>{if(e.target.dataset.nome)nomes[e.target.dataset.nome]=e.target.value;const k=e.target.dataset.ed;if(k&&ed)ed[k]=e.target.value});
document.addEventListener("change",e=>{const {room,ed:k,by,foto}=e.target.dataset;
 if(e.target.hasAttribute("data-som")){S.mudo=!e.target.checked;save();return}
 if(e.target.dataset.data&&e.target.value){const n=Date.parse(e.target.value)/864e5;if(n>=day())mover(mexendo,n)}
 const q=e.target.dataset.qtd;if(q){qtd[q]=+e.target.value;render();document.getElementById("w-"+q).focus()}
 if(foto&&e.target.files[0])guardarFoto(e.target.files[0],foto);
 if(by){S.by[by]=e.target.value;for(const h of S.hist)if(h.i===by&&h.d===day())h.p=e.target.value;save();const id=e.target.id;render();document.getElementById(id)?.focus()}
 if(room){S.rooms=e.target.checked?[...S.rooms,room]:S.rooms.filter(x=>x!==room);save();render()}
 if(k&&ed){ed[k]=e.target.value;if(k==="f"||k==="quem"){const id=e.target.id;render();document.getElementById(id).focus()}}});
document.addEventListener("toggle",e=>{const k=e.target.dataset?.sec;if(k)e.target.open?abertas.add(k):abertas.delete(k)},true);
new MutationObserver(pintar).observe(document.documentElement,{attributeFilter:["data-theme"]});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",pintar);
if(jogoNovo&&S.setup){verificaConquistas();save()}
render();
// virou o dia com o app aberto: atualiza a tela
let diaVisto=day();
const viraDia=()=>{if(day()!==diaVisto){diaVisto=day();render()}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)viraDia()});
addEventListener("focus",viraDia);addEventListener("pageshow",viraDia);
setInterval(viraDia,6e4);
// funciona sem internet e pode ser instalado (só no site publicado)
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)&&doArquivo())navigator.serviceWorker.register("sw.js").catch(()=>{});
