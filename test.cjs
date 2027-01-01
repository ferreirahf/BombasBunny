const vm=require('vm'),fs=require('fs'),assert=require('assert');
const code=fs.readFileSync('game.js','utf8');
let localStorage={},dom={},cc=new Proxy({},{get:()=>()=>{}});
function load(){
const context=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},querySelector(s){return dom[s]??={getContext:()=>cc,setAttribute(){}}}},performance:{now:()=>0},requestAnimationFrame(){},cancelAnimationFrame(){},Image:class{},localStorage,navigator:{},innerWidth:844,innerHeight:390,devicePixelRatio:2,setTimeout:f=>f()});
vm.runInContext(code,context);vm.runInContext('Math.random=()=>.5',context);return s=>vm.runInContext(s,context);
}
let run=load();
run('start();for(let i=1;i<=27;i++)loop(i*50);let [X,Y]=pos(g.bombs[0]);cv.onpointerdown({clientX:X,clientY:Y})');
assert.equal(run('g.score'),10);
run=load();run('start()');assert.equal(run('g.score'),10);
run('for(let i=1;active&&i<2000;i++)loop(i*50)');
assert.equal(run('g.hp'),1);assert.equal(run('data.max'),2);
run('start();for(let i=1;active&&i<2000;i++)loop(i*50)');
assert.equal(run('g.hp'),0);assert.equal(run('data.max'),2);
run('start();for(let i=1;active&&i<2000;i++){loop(i*50);for(let b of [...g.bombs]){if(b.a>=0){let [clientX,clientY]=pos(b);cv.onpointerdown({clientX,clientY})}}}');
assert.equal(run('g.score'),220);assert.equal(run('g.hp'),20);
console.log(run('data.history'));assert.equal(run('data.max'),3);
vm.runInNewContext(fs.readFileSync('sw.js','utf8')+';files.forEach(check)',{self:{},check:f=>assert(fs.existsSync(f))});
assert.match(dom['#confetti'].innerHTML,/animation-delay/);
assert.equal(dom['#sad'].hidden,true);
run('start();pause()');
assert.equal(dom['#confetti'].innerHTML,'');
assert.equal(dom['#sad'].hidden,true);
run('start();for(let i=1;active&&i<2000;i++)loop(i*50)');
assert.equal(dom['#sad'].hidden,false);
assert.equal(dom['h1'].textContent,'FIM DO JOGO');
assert.equal(dom['#confetti'].innerHTML,'');
run('let checks=0; registration={update:async()=>checks++};start()');
assert.equal(run('checks'),1);
assert.equal(dom['#sad'].hidden,true);
run(`
let kisses=0, shots=0, splashes=0;
kissSound=()=>kisses++;
effect=hit=>hit?shots++:splashes++;
function eventTest(roll,hit){
 Math.random=()=>roll;
 g.bombs=[];spawn();const b=g.bombs[0];draw();
 b.a=.1;draw();
 if(hit){
 const [clientX,clientY]=pos(b);
 cv.onpointerdown({clientX,clientY});
 }else{b.a=b.d;loop(last+10)}
 return b.kind;
}
g.hp=19;g.score=0;
`);
assert.equal(run('eventTest(.04,true)'),'giant');
assert.equal(run('g.score'),50);
assert.equal(run('eventTest(.12,true)'),'kiss');
assert.equal(run('g.hp'),20);
assert.equal(run('eventTest(.12,true);g.hp'),20);
assert.equal(run('eventTest(.02,false);g.hp'),16);
assert.equal(run('eventTest(.11,false);g.hp'),16);
assert.equal(run('g.bombs.length'),0);
assert.equal(run('eventTest(.11,true);g.hp'),17);
assert.equal(run('g.score'),50);
assert.equal(run('kisses'),3);
assert.equal(run('shots'),1);
assert.equal(run('splashes'),1);
assert.equal(run('g.hp=2;eventTest(.01,false);g.hp'),0);
assert.equal(dom['h1'].textContent,'FIM DO JOGO');
console.log('Giant damage, scoring, healing, missed kisses and sound routing passed');
localStorage={};
run=load();
assert.equal(run('data.speed'),1.5);
for(const speed of [1,1.5,2]){
 run('data.run=null;data.pick=1;start()');
 dom['#titleSpeed'].onchange({target:{value:String(speed)}});
 assert.equal(dom['#gameSpeed'].value,String(speed));
 run('for(let i=1;i<=100;i++)loop(i*10)');
 assert(Math.abs(run('g.time')-speed)<1e-8);
 assert(Math.abs(run('g.bombs[0].a')-(speed-1.14))<.021);
 assert.equal(run('g.bombs.length'),speed===2?2:1);
 run('pause()');
 assert.equal(dom['#resultSpeed'].value,String(speed));
 run=load();
 assert.equal(run('data.speed'),speed);
}
run('start()');
const before=run('g.bombs[0].a');
dom['#gameSpeed'].onchange({target:{value:'1'}});
run('loop(50)');
assert(Math.abs(run('g.bombs[0].a')-before-.05)<1e-8);
console.log('All three speeds, spawn cadence, mid-round change and saved preference passed');
function launch(save){localStorage={bombas:typeof save==='string'?save:JSON.stringify(save)};return load()}
const legacyRun={l:5,score:40,hp:12,left:9,time:3,next:3.1,bombs:[{x:.3,y:.69,a:.2,tx:.5,ty:.6,d:3}]};
run=launch({speed:2,max:5,pick:4,best:300,sound:false,history:[{l:4,score:300,win:true}],run:legacyRun,extra:'kept'});
assert.equal(run('JSON.stringify(data)'),JSON.stringify({speed:2,max:5,pick:4,best:300,sound:false,history:[{l:4,score:300,win:true}],run:legacyRun,extra:'kept'}));
run=launch({max:4,pick:9,history:null,run:{l:3}});
assert.equal(run('data.max'),4);assert.equal(run('data.pick'),4);assert.equal(run('data.run'),null);
assert.equal(run('data.history.length'),0);run('start()');assert.equal(run('g.hp'),20);
run=launch('{damaged');
assert.equal(run('storage'),true);assert.equal(run('data.max'),1);
run('var reloads=0;location={reload:()=>reloads++};start();updateReady=true;applyUpdate()');
assert.equal(run('reloads'),0);
run('pause();applyUpdate()');assert.equal(run('reloads'),0);
dom['#home'].onclick();assert.equal(run('reloads'),1);
const version=fs.readFileSync('sw.js','utf8').match(/bombas-([\d.]+)/)[1];
for(const f of ['index.html','game.js','README.md'])assert(fs.readFileSync(f,'utf8').includes('v'+version),f);
console.log('Saved progress repair, deferred updates and version match passed');
