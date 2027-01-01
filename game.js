'use strict';
const $=s=>document.querySelector(s), id=s=>$('#'+s), click=(s,f)=>id(s).onclick=f,
 icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',
 play=icon('M4 3Q4 0 7 2L22 11Q23 12 22 13L7 22Q4 24 4 21Z'),
 star='<span style="color:#ffdc42">★</span>';
id('menu').innerHTML=icon('M2 4H22V7H2ZM2 10H22V13H2ZM2 16H22V19H2Z');
id('pause').innerHTML=icon('M5 4H10V20H5ZM14 4H19V20H14Z');
let data={speed:1.5,max:1,pick:1,best:0,sound:true,history:[],run:null},storage=true;
let saved;
try{saved=localStorage.bombas}catch{storage=false}
try{Object.assign(data,JSON.parse(saved||'{}'))}catch{}
function repair(){
 const whole=(v,min)=>Number.isFinite(Number(v))&&Number(v)>=min?Math.floor(Number(v)):min,
  finite=(o,keys)=>o&&typeof o==='object'&&keys.every(k=>Number.isFinite(o[k]));
 data.history=Array.isArray(data.history)?data.history.filter(a=>finite(a,['l','score'])):[];
 data.max=whole(data.max,1);
 data.pick=Math.min(data.max,whole(data.pick,1));
 data.best=data.history.reduce((best,a)=>Math.max(best,a.score),whole(data.best,0));
 data.sound=data.sound!==false;
 if(!finite(data.run,['l','score','hp','left','time','next'])||!Array.isArray(data.run.bombs))data.run=null;
 else data.run.bombs=data.run.bombs.filter(b=>finite(b,['x','y','a','tx','ty','d']));
}
repair();
const speedControls=['titleSpeed','gameSpeed','resultSpeed'];
function setSpeed(value){
 data.speed=[1,1.5,2].includes(value)?value:1.5;
 for(const control of speedControls)id(control).value=String(data.speed);
}
setSpeed(data.speed);
for(const control of speedControls){
 id(control).onchange=e=>{setSpeed(Number(e.target.value));save()};

}
function save(){
 try{localStorage.bombas=JSON.stringify(data)}catch{storage=false}
 if(!storage)id('status').textContent='Não foi possível guardar o progresso neste dispositivo.';
}
let active=false,g,ctx,raf,last,fx=[],aim,mode='title';
const cv=$('canvas'),c=cv.getContext('2d'),img=new Image();
img.src='bomb.svg';
let w,h,u;
function resize(){
 w=innerWidth;h=innerHeight;u=Math.min(w,h);let d=Math.min(devicePixelRatio,2);
 cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);
 if(active&&getComputedStyle(id('rotate')).display!=='none')pause();
 if(g&&mode!=='title')draw();
}
window.addEventListener('resize',resize);resize();
function soundIcon(){
 id('audio').innerHTML=icon('M2 8H7L13 3V21L7 16H2Z'+(data.sound?'M15 8Q20 12 15 16L16 18Q24 12 16 6ZM18 4Q27 12 18 20L20 22Q30 12 20 2Z':'M15 9L17 7L19 10L22 7L24 9L21 12L24 15L22 17L19 14L17 17L15 15L18 12Z'));
 id('audio').setAttribute('aria-pressed',data.sound);
}
function audioOn(){
 if(!data.sound)return;
 try{ctx??=new AudioContext();ctx.resume()}catch{}
}
function effect(hit){
 if(!ctx||!data.sound)return;
 const t=ctx.currentTime,d=hit?.26:.48,b=ctx.createBuffer(1,ctx.sampleRate*d,ctx.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();
 n.buffer=b;f.frequency.setValueAtTime(hit?11000:3400,t);f.frequency.exponentialRampToValueAtTime(hit?100:650,t+d);
 v.gain.setValueAtTime(hit?.95:.5,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
 n.connect(f).connect(v).connect(ctx.destination);n.start();
 for(let i=0;i<(hit?1:10);i++){
 let o=ctx.createOscillator(),k=ctx.createGain(),s=t+i*.031,p=hit?190:130+Math.random()*440;
 o.frequency.setValueAtTime(p,s);o.frequency.exponentialRampToValueAtTime(hit?42:p*2,s+.085);
 k.gain.setValueAtTime(hit?.65:.14,s);k.gain.exponentialRampToValueAtTime(.001,s+.11);
 o.connect(k).connect(ctx.destination);o.start(s);o.stop(s+.12);
 }
}
click('audio',()=>{data.sound=!data.sound;audioOn();soundIcon();save()});
const sounds={};
let playing=null;
function prepareSounds(){
 if(!ctx||!data.sound)return;
 for(const name of ['win','loss','kiss']){
  sounds[name]??=fetch(name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>{delete sounds[name]});
 }
}
function kissSound(){
 if(!ctx||!data.sound)return;
 sounds.kiss?.then(buffer=>{
  if(!buffer||!data.sound)return;
  const source=ctx.createBufferSource();
  source.buffer=buffer;source.connect(ctx.destination);source.start();
 });
}
function outcome(win){
 if(win){
 const colors=['#ff427b','#ffd735','#5ef8fd','#84ff42','#ae77ff','#ffffff'];
 id('confetti').innerHTML=Array.from({length:110},(_,i)=>
 '<i style="left:'+Math.random()*100+'%;background:'+colors[i%6]+';width:'+(5+Math.random()*6)+'px;height:14px;--drift:'+(Math.random()*30-15)+'vw;animation-duration:'+(1.3+Math.random()*1.5)+'s;animation-delay:'+Math.random()*.9+'s"></i>').join('');
 }else id('sad').hidden=false;
 const buffer=sounds[win?'win':'loss'];
 if(ctx&&data.sound&&buffer)buffer.then(b=>{
 if(!b||mode!=='result'||!data.sound)return;
 playing=ctx.createBufferSource();playing.buffer=b;playing.connect(ctx.destination);playing.start();
 });
}
function show(m){
 if(playing){playing.stop();playing=null}
 id('sad').hidden=true;id('confetti').innerHTML='';

 mode=m;for(let s of ['title','hud','result'])id(s).hidden=m!==s;
}
function home(){
 show('title');c.clearRect(0,0,w,h);soundIcon();
 id('best').innerHTML='<span style="color:#ffda35">'+icon('M5 2H19V4H23Q23 13 17 13Q16 15 14 16V19H18V22H6V19H10V16Q8 15 7 13Q1 13 1 4H5ZM5 6H3Q3 10 6 11ZM19 6L18 11Q21 10 21 6Z')+'</span> RECORDE '+data.best;
 id('start').innerHTML=play+(data.run?'CONTINUAR':'JOGAR');
 id('select').innerHTML='NÍVEL '+data.pick+icon('M4 9L7 6L12 11L17 6L20 9L12 17Z');
}
home();
function panel(tab){
 id('veil').hidden=false;
 document.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('active',i===tab);b.onclick=()=>panel(i)});
 const list=id('list');list.innerHTML='';list.scrollTop=0;
 if(tab===0){
 if(data.run)list.innerHTML='<p>Se escolheres um nível, perdes a ronda em curso.</p>';
 if(data.max>12){
 const input=document.createElement('input');input.type='number';input.placeholder='Ir para o nível (1–'+data.max+')';
 input.onchange=()=>{if(input.valueAsNumber>=1&&input.valueAsNumber<=data.max&&input.validity.valid)pick(input.valueAsNumber)};list.append(input);
 }
 for(let i=data.max;i>Math.max(0,data.max-100);i--){
 let b=document.createElement('button');b.textContent='Nível '+i+(i===data.pick?' ✓':'');b.onclick=()=>pick(i);list.append(b)
 }
 list.insertAdjacentHTML('beforeend','<small>Conclui o nível '+data.max+' para desbloqueares o nível '+(data.max+1)+'</small>');
 }else if(tab===1){
 if(!data.history.length)list.innerHTML='<p>Ainda não jogaste nenhuma ronda</p><small>Termina uma ronda para veres aqui a tua pontuação.</small>';
 for(let a of data.history)list.insertAdjacentHTML('beforeend','<div class="row">Nível '+a.l+'<small>'+(a.win?'Concluído':'Perdido')+'</small><strong>'+a.score+' pontos</strong></div>');
 }else list.innerHTML='<p><strong>Dificuldade</strong><br>Escolhe a velocidade no topo do ecrã. Fácil mantém o ritmo original, Avançado é 50% mais rápido e Especialista duplica a velocidade.</p><p>Toca nas bombas de cocó antes que te atinjam!</p><p><strong> +10 pontos</strong> por cada bomba rebentada<br>Cada bomba que te atingir tira-te ¼ de coração.</p><p>🐰 <strong>Coelho gigante</strong><br>Rebenta a bomba gigante para ganhares 50 pontos. Se te atingir, perdes um coração inteiro.</p><p>💋 <strong>Beijos da mãe</strong><br>Toca num beijo para recuperares ¼ de coração, até ao máximo de cinco. Se o deixares passar, desaparece sem te fazer mal.</p><p>Sobrevive ao ataque para desbloqueares o nível seguinte. Começas cada ronda com cinco corações.</p><small>O teu progresso fica guardado neste dispositivo.</small>';
}
function pick(l){data.run=null;data.pick=l;save();id('veil').hidden=true;home()}
click('menu',()=>panel(1));click('select',()=>panel(0));click('close',()=>id('veil').hidden=true);
click('veil',e=>{if(e.target===id('veil'))id('veil').hidden=true});
function stats(){
 id('score').innerHTML=star+g.score;
 id('level').textContent='NÍVEL '+g.l;
 id('hearts').innerHTML=Array.from({length:5},(_,i)=>'<i style="--hp:'+Math.max(0,Math.min(100,(g.hp-4*i)*25))+'%"></i>').join('');
}
function start(){
 update();audioOn();prepareSounds();navigator.storage?.persist?.().catch(()=>{});
 const l=data.pick;
 g=data.run||{l,score:0,hp:20,left:18+l*2,time:0,next:.3,bombs:[]};
 data.run=g;fx=[];aim=null;stats();show('hud');active=true;save();last=performance.now();raf=requestAnimationFrame(loop);
}
click('start',start);
function result(paused){
 active=false;cancelAnimationFrame(raf);show('result');
 id('round').textContent='NÍVEL '+g.l;
 $('h1').textContent=paused?'EM PAUSA':g.hp?'NÍVEL CONCLUÍDO!':'FIM DO JOGO';
 id('points').innerHTML=star+' '+g.score+' PONTOS';
 id('again').textContent=paused?'Continuar':g.hp?'Próximo nível':'Tentar de novo';
 save();
}
function pause(){if(active)result(true)}
click('pause',pause);click('again',start);click('home',()=>{home();applyUpdate()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else update()});
window.addEventListener('pagehide',pause);
function finish(){
 data.history.unshift({l:g.l,score:g.score,win:g.hp>0});
 data.best=Math.max(data.best,g.score);data.pick=g.l+Number(g.hp>0);data.max=Math.max(data.max,data.pick);data.run=null;result(false);outcome(g.hp>0);
}
const spots=[[.11,.7],[.22,.72],[.31,.69],[.37,.64],[.63,.65],[.74,.7],[.86,.73],[.92,.49],[.15,.42],[.27,.53],[.81,.49],[.47,.66]];
function spawn(){
 const roll=Math.random();
 const kind=roll<.08?'giant':roll<.14?'kiss':'normal';
 let choices=spots.filter(([x,y])=>(kind!=='giant'||y>.6)&&!g.bombs.some(b=>b.a<.32&&Math.abs(b.x-x)<.09));
 let [x,y]=choices[Math.floor(Math.random()*choices.length)]||spots[0];
 g.bombs.push({kind,x,y,a:-.84,tx:.15+Math.random()*.7,ty:.55+Math.random()*.23,d:.95+2.55/(1+.09*(g.l-1))});
 g.next=g.time+(.34+1.35/(1+.15*(g.l-1)))*(.85+Math.random()*.3);g.left--;save();
}
function pos(b){
 let p=Math.max(0,b.a/b.d);
 const origin=b.kind==='giant'?.13:b.kind==='kiss'?.105:.07;
 const size=b.kind==='giant'?1.85:b.kind==='kiss'?1.1:1;
 return [(b.x+(b.tx-b.x)*p)*w,(b.y-origin+(b.ty-b.y+origin)*p-.25*Math.sin(Math.PI*p))*h,size*Math.max(19,u*(.042+.084*p*p))];
}
function loop(t){
 if(!active)return;
 let dt=Math.min(.08,(t-last)/1000)*data.speed;last=t;g.time+=dt;
 if(g.left&&g.next<=g.time)spawn();
 for(let b of [...g.bombs]){
 b.a+=dt;
 if(b.a>=b.d){
 g.bombs.splice(g.bombs.indexOf(b),1);
 if(b.kind==='kiss'){save();continue}
 g.hp=Math.max(0,g.hp-(b.kind==='giant'?4:1));effect(false);stats();
 fx.push({x:b.tx*w,y:b.ty*h,t:g.time,miss:true});save();
 if(!g.hp)break;
 }
 }
 draw();
 if(g.time%0.5<dt)save();
 if(!g.hp||(!g.left&&!g.bombs.length)){
 active=false;setTimeout(finish,420);return;
 }
 raf=requestAnimationFrame(loop);
}
cv.onpointerdown=e=>{
 if(!active)return;
 let x=e.clientX,y=e.clientY;aim={x,y,t:g.time};
 let closest,dist=Infinity;
 for(let b of g.bombs){
 if(b.a<0)continue;
 let [X,Y,r]=pos(b),d=Math.hypot(X-x,Y-y);
 if(d<Math.max(31,r*1.17)&&d<dist){closest=b;dist=d}
 }
 if(closest){
 g.bombs.splice(g.bombs.indexOf(closest),1);
 let label;
 if(closest.kind==='kiss'){
  label=g.hp<20?'+¼ ♥':'♥';
  g.hp=Math.min(20,g.hp+1);kissSound();
 }else{
  const points=closest.kind==='giant'?50:10;
  g.score+=points;label='+'+points;effect(true);
 }
 stats();save();
 fx.push({x,y,t:g.time,label,kiss:closest.kind==='kiss'});
 }
};
cv.onpointermove=e=>{if(active&&e.pointerType==='mouse')aim={x:e.clientX,y:e.clientY,t:g.time}};
function oval(x,y,a,b,color,stroke,angle=0){
 c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
}
function bunny(b){
 const turn=b.a>-.4,white='#fffaf1',line='#4d3755',s=Math.max(26,u*.063)/44*(b.kind==='giant'?1.85:1);
 c.save();c.translate(w*b.x,h*b.y);
 c.scale(s,s*Math.min(1,(b.a+.84)*6,1-b.a*3));
 oval(0,0,32,6,'#16263d66');
 for(let i of [-1,1]){
 oval(13*i,-63,9,24,white,line,.24*i);oval(13*i,-63,5,17,'#ff9bb1',null,.24*i);
 oval(17*i,-6,12,7,white,line);
 }
 oval(0,-21,25,20,white,line);oval(0,-43,27,22,white,line);
 if(turn){oval(0,-19,30,19,'#eee4e6',line);oval(0,-21,13,12,white,'#c7b6c4')}
 else{
 for(let i of [-1,1]){
 oval(11*i,-44,4,6,line);oval(10*i,-46,1.8,2,'white');oval(18*i,-35,5,3,'#ffb4bc');
 oval(i*20,-17,7,9,white,line)
 }
 oval(0,-33,5,5,line);oval(0,-37,5,3,'#f77d91');
 }
 c.restore();
}
function mother(b){
 const s=Math.max(29,u*.073)/44,skin='#ffc498',hair='#662e29',ink='#44223b';
 c.save();c.translate(w*b.x,h*b.y);
 c.scale(s,s*Math.min(1,(b.a+.84)*6,1-b.a*3));
 oval(0,0,33,6,'#16263d66');
 oval(9,-75,16,13,hair,ink);
 oval(0,-46,32,34,hair,ink);
 oval(0,-14,27,17,'#e64183',ink);
 oval(0,-47,26,26,skin,ink);
 oval(-13,-66,18,8,hair,null,-.55);
 oval(16,-65,15,7,hair,null,.64);
 for(const i of [-1,1]){
  oval(i*11,-47,3,4,ink);
  oval(i*17,-40,6,3,'#fd8b88');
  oval(i*27,-36,3,4,'#ffde47',ink);
 }
 oval(0,-37,5,4,'#cb2153');
 const t=Math.min(1,Math.max(0,(b.a+.34)*3));
 oval(6+17*t,-32+12*t,9,7,skin,ink,-.35);
 c.restore();
}
function draw(){
 c.clearRect(0,0,w,h);
 for(let b of g.bombs)if(b.a<.32){
  if(b.kind==='kiss')mother(b);else bunny(b);
 }
 for(let b of g.bombs){
 if(b.a<0)continue;
 let [x,y,r]=pos(b);
 c.save();c.translate(x,y);c.rotate(.35*Math.sin(b.a*5));
 c.shadowColor='#fff';c.shadowBlur=6;
 if(b.kind==='kiss'){
  c.globalAlpha=Math.min(1,(b.d-b.a)*6);
  oval(0,0,r*.93,r*.93,'#ffdaed','#fff');
  c.font=(r*1.35)+'px "Apple Color Emoji","Noto Color Emoji",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText('💋',0,0);
 }else if(img.complete)c.drawImage(img,-r,-r,r*2,r*2);
 c.restore();
 }
 let x=aim?.x??w/2,y=aim?.y??h/2,R=Math.max(19,u*.038);
 c.save();c.translate(x,y);
 for(let i of [4,2]){
 c.strokeStyle=i===4?'#0c2036':'white';c.lineWidth=i;c.beginPath();c.arc(0,0,R,0,2*Math.PI);
 for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.moveTo(0,R*.6);c.lineTo(0,R*1.35)}c.stroke();
 }
 oval(0,0,3,3,'#ff3949');c.restore();
 fx=fx.filter(f=>g.time-f.t<.65);
 for(let f of fx){
 const p=(g.time-f.t)/.65;c.save();c.translate(f.x,f.y);c.globalAlpha=Math.min(1,(1-p)*2);
 if(f.miss){
 let r=u*(.12+Math.min(.13,p));
 oval(0,0,r,r*.79,'#703318');
 for(let j=0;j<22;j++){
 c.rotate(2.4);oval(r*(.8+.06*(j%10)),0,r*(.42-.035*(j%11)),r*(.2-.018*(j%10)),'#703318');
 }
 oval(-r*.4,-r*.45,r*.23,r*.08,'#a5592a',null,-.6);
 }else{
 for(let j=0;j<12;j++){c.rotate(Math.PI/6);oval(u*(.04+p*.13),0,9*(1-p),4*(1-p),j%2?'#ffcd17':'white')}
 c.font='900 '+Math.max(26,u*.055)+'px Arial';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#342148';c.fillStyle=f.kiss?'#ff9bce':'#ffea50';c.strokeText(f.label,0,-p*u*.16);c.fillText(f.label,0,-p*u*.16);
 }
 c.restore();
 }
}
var registration,updateReady=false;
function applyUpdate(){if(updateReady&&mode==='title')location.reload()}
function update(){registration?.update().catch(()=>{})}
window.addEventListener('pageshow',update);
window.addEventListener('online',update);
if('serviceWorker' in navigator){
 let controlled=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.oncontrollerchange=()=>{
 if(controlled){updateReady=true;applyUpdate()}
 controlled=true;
 };
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 registration=r;update();return navigator.serviceWorker.ready;
 }).then(()=>{if(storage)id('status').textContent='Disponível offline · v1.3.1'}).catch(()=>id('status').textContent='Modo offline indisponível');
}else id('status').textContent='Modo offline indisponível';
