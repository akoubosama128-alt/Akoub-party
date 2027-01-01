/* Shadow City — الجاسوس والعملاء */
const SC=(()=>{
const W=1200,H=900,XS=[40,520,680,1160],YS=[40,370,530,860];
/* [الاسم، x، y، عرض، ارتفاع، بابx، بابy، رصيف، لون السقف] */
const B=[['🏦 البنك',80,90,190,240,175,330,370,'#3d4a63'],['☕ المقهى',310,90,170,240,395,330,370,'#5a3f35'],['📡 الاتصالات',730,90,380,240,920,330,370,'#2f5358'],['📦 المستودع',80,570,390,240,275,570,530,'#4c4c3c'],['🚉 المحطة',730,570,380,240,920,570,530,'#4a3558']];
const TASKS=['سرقة ملف','تبديل حقيبة','زرع جهاز تنصت','نسخ المخططات','استلام رسالة'];
const COLS=['#8d99ae','#b56576','#6d9f71','#c9a227','#5e81ac','#a1887f','#9575cd','#d08770'];
const rnd=a=>a[Math.random()*a.length|0],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ===== المحرك (عند المضيف فقط) ===== */
let R,loop;
const light=()=>(R.clock/6|0)%2;
function make(ids){
  const people=mix(Array.from({length:30+ids.length},(_,i)=>{const n=[Math.random()*4|0,Math.random()*4|0];return{x:XS[n[0]],y:YS[n[1]],n,b:0,path:[],wait:Math.random()*2,col:rnd(COLS),pl:i<ids.length?ids[i]:null,car:null,inp:{x:0,y:0}}}));
  const cars=[[200,425,0,1],[800,425,0,1],[400,475,Math.PI,1],[1000,475,Math.PI,1],[575,200,Math.PI/2,1],[625,700,-Math.PI/2,1],[120,350,0,0],[1050,550,0,0],[540,800,Math.PI/2,0]].map(([x,y,a,auto],i)=>({x,y,a,auto,drv:null,col:['#c0392b','#2980b9','#d4d4d4','#222831','#e1a100'][i%5]}));
  const spy=rnd(ids);
  R={people,cars,spy,time:240,clock:0,tasks:mix([0,1,2,3,4]).slice(0,3).map(b=>({b,x:B[b][1]+40+Math.random()*(B[b][3]-80),y:B[b][2]+60+Math.random()*(B[b][4]-110),done:false})),prog:0,sus:0,near:0,door:-99,lives:Object.fromEntries(ids.filter(i=>i!==spy).map(i=>[i,2])),msg:'',msgT:0,over:null,cool:{}};
}
const me=id=>R.people.find(p=>p.pl===id);
function npc(p,dt){
  if(p.wait>0){p.wait-=dt;return}
  if(!p.path.length){
    if(p.b){const d=B[p.b-1];p.path=[[d[5],d[6]],[d[5],d[7],'out']];p.n=[d[5]<600?0:2,YS.indexOf(d[7])];p.path.push([XS[p.n[0]],d[7]]);return}
    const [i,j]=p.n,k=B.findIndex(d=>d[7]===YS[j]&&(d[5]<600)===(i<2));
    if(Math.random()<.15){p.wait=1+Math.random()*3;return}
    if(k>=0&&Math.random()<.2){const d=B[k];p.path=[[d[5],d[7]],[d[5],d[6],'in',k+1],[d[1]+20+Math.random()*(d[3]-40),d[2]+20+Math.random()*(d[4]-40),'stay']];return}
    const n=rnd([[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&a<4&&b>=0&&b<4));
    const cross=n[0]+i===3&&n[0]!==i?0:n[1]+j===3&&n[1]!==j?1:null;
    p.path=[[XS[n[0]],YS[n[1]],'',cross]];p.n=n;
  }
  const t=p.path[0];
  if(t[2]===''&&t[3]!==null){if(light()!==t[3])return;t[3]=null}
  const dx=t[0]-p.x,dy=t[1]-p.y,d=Math.hypot(dx,dy),s=55*dt;
  if(d<=s){p.x=t[0];p.y=t[1];p.path.shift();if(t[2]==='in')p.b=t[3];if(t[2]==='out')p.b=0;if(t[2]==='stay')p.wait=2+Math.random()*6}
  else{p.x+=dx/d*s;p.y+=dy/d*s}
}
const blocked=(x,y)=>B.some(d=>x>d[1]-6&&x<d[1]+d[3]+6&&y>d[2]-6&&y<d[2]+d[4]+6);
function suspect(id,v){if(id===R.spy)R.sus=clamp(R.sus+v,0,100)}
function step(dt){
  if(R.over)return;
  R.clock+=dt;R.time-=dt;R.msgT-=dt;
  for(const p of R.people){
    if(!p.pl){npc(p,dt);continue}
    const {x,y,r}=p.inp;
    if(p.car!==null){
      const c=R.cars[p.car];
      if(x||y){c.a=Math.atan2(y,x);const nx=clamp(c.x+x*190*dt,20,W-20),ny=clamp(c.y+y*190*dt,20,H-20);
        if(!blocked(nx,ny)){c.x=nx;c.y=ny}
        for(const o of R.people)if(o!==p&&!o.b&&o.car===null&&dist(o,c)<20&&R.clock>(o.hit||0)){o.hit=R.clock+2;o.wait=1;suspect(p.pl,25)}}
      p.x=c.x;p.y=c.y;continue;
    }
    const s=(r?120:55)*dt;let nx=p.x+x*s,ny=p.y+y*s;
    if(p.b){const d=B[p.b-1];nx=clamp(nx,d[1]+10,d[1]+d[3]-10);ny=clamp(ny,d[2]+10,d[2]+d[4]-10)}
    else{nx=clamp(nx,10,W-10);ny=clamp(ny,10,H-10);if(blocked(nx,p.y))nx=p.x;if(blocked(nx,ny))ny=p.y}
    p.x=nx;p.y=ny;
    if(r&&(x||y)){suspect(p.pl,12*dt);if(R.people.some(o=>o!==p&&o.b===p.b&&o.car===null&&dist(o,p)<12))suspect(p.pl,8*dt)}
  }
  for(const c of R.cars){
    if(!c.auto||c.drv)continue;
    const dx=Math.cos(c.a),dy=Math.sin(c.a),hor=Math.abs(dx)>.5;
    const toStop=hor?(600-c.x)*dx:(450-c.y)*dy;
    if(toStop>65&&toStop<80&&light()!==(hor?0:1))continue;
    if(R.people.some(o=>!o.b&&o.car===null&&(o.x-c.x)*dx+(o.y-c.y)*dy>0&&dist(o,c)<32))continue;
    c.x=(c.x+dx*90*dt+W)%W;c.y=(c.y+dy*90*dt+H)%H;
  }
  const s=me(R.spy);
  if(s){
    const t=R.tasks.find(t=>!t.done&&s.b===t.b+1&&dist(s,t)<35);
    R.prog=t&&s.inp.h?R.prog+dt/4:0;
    if(R.prog>=1){t.done=true;R.prog=0}
    R.near=t&&!s.inp.h?R.near+dt:0;
    suspect(R.spy,R.near>4?5*dt:-3*dt);
    if(R.tasks.every(t=>t.done)&&!s.b&&dist(s,{x:1160,y:860})<40)return win('spy','الجاسوس هرب من المدينة!');
  }
  if(R.time<=0)win('spy','انتهى الوقت والجاسوس ما انكشف!');
}
function win(side,why){R.over={side,why};G.phase='end';const ids=side==='spy'?[R.spy]:Object.keys(R.lives);ids.forEach(i=>{const p=by(i);if(p)p.score+=30});clearInterval(loop);sync()}
function interact(id){
  const p=me(id);if(!p)return;
  if(p.car!==null){const c=R.cars[p.car];const spot=[[0,30],[0,-30],[30,0],[-30,0]].map(([a,b])=>[c.x+a,c.y+b]).find(q=>!blocked(...q));if(!spot)return;[p.x,p.y]=spot;c.drv=null;c.auto=0;p.car=null;return}
  const k=B.findIndex((d,i)=>(!p.b||p.b===i+1)&&Math.hypot(p.x-d[5],p.y-d[6])<35);
  if(k>=0){const d=B[k],out=d[6]<d[7]?16:-16;if(R.clock-R.door<8)suspect(id,18);if(id===R.spy)R.door=R.clock;p.y=d[6]+(p.b?out:-out);p.x=d[5];p.b=p.b?0:k+1;return}
  if(!p.b){const i=R.cars.findIndex(c=>!c.drv&&dist(p,c)<42);if(i>=0){p.car=i;R.cars[i].drv=id}}
}
function arrest(id){
  const p=me(id);if(!p||!(R.lives[id]>0)||R.clock<(R.cool[id]||0))return;
  const t=R.people.filter(o=>o!==p&&o.b===p.b&&dist(o,p)<(o.car!==null?60:40)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(!t)return;R.cool[id]=R.clock+2;
  if(t.pl===R.spy)return win('det',by(id).name+' قبض على الجاسوس!');
  R.lives[id]--;R.msg='⚠️ '+by(id).name+' اعتقل الشخص الغلط';R.msgT=3;
  if(Object.values(R.lives).every(v=>v<=0))win('spy','المحققين خلصت محاولاتهم!');
}
function view(id){
  const p=me(id),spy=id===R.spy;
  return{t:'sh',x:p.x,y:p.y,b:p.b,car:p.car,spy,time:Math.ceil(R.time),done:R.tasks.filter(t=>t.done).length,light:light(),msg:R.msgT>0?R.msg:'',
    sus:spy?R.sus|0:0,prog:spy?R.prog:0,tasks:spy?R.tasks:null,lives:spy?0:R.lives[id],
    p:R.people.map((o,i)=>o.car===null&&(!o.b||o.b===p.b)?[i,o.x|0,o.y|0,o.col,o.pl===id?1:!spy&&o.pl&&o.pl!==R.spy?2:!spy&&o.pl===R.spy&&R.sus>70?3:0,!spy&&o.pl&&o.pl!==R.spy?by(o.pl)?.name:'']:null).filter(Boolean),
    c:R.cars.map(c=>[c.x|0,c.y|0,c.a,c.col])};
}
function begin(){
  if(P.length<3||P.length>4)return toast('Shadow City من 3 إلى 4 لاعبين');
  make(P.map(p=>p.id));G.phase='play';sync();
  let n=0,last=Date.now();clearInterval(loop);
  loop=setInterval(()=>{const now=Date.now();step(Math.min((now-last)/1000,.1));last=now;
    if(!R.over&&++n%2===0)P.forEach(p=>{if(!me(p.id))return;const v=view(p.id);p.id==='h'?state(v):p.conn.open&&p.conn.send(v)})},50);
}
function handle(id,m){
  if(m.a==='go'&&id==='h'&&G.phase!=='play')return begin();
  if(G.phase!=='play')return;
  const p=me(id);if(!p)return;
  if(m.a==='sc'){let x=+m.x||0,y=+m.y||0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}p.inp={x,y,r:!!m.r,h:!!m.h}}
  else if(m.a==='si')interact(id);else if(m.a==='sa'&&id!==R.spy)arrest(id);
}
function left(id){
  if(G.phase!=='play')return sync();
  const p=me(id);if(!p)return sync();
  if(p.car!==null)R.cars[p.car].drv=null;
  R.people=R.people.filter(o=>o!==p);
  if(id===R.spy)return win('det','الجاسوس انسحب');
  delete R.lives[id];
  if(!Object.values(R.lives).some(v=>v>0))return win('spy','ما ضل محققين');
  sync();
}

/* ===== الرسم ===== */
let ui,cv,g,bg,V,ents=new Map,cars=[],roof=[1,1,1,1,1],raf,timer,muted=false,oldIcon,oldTitle,lastMsg='';
const inp={x:0,y:0,r:false,h:false},keys={};
function ground(){
  bg=document.createElement('canvas');bg.width=W;bg.height=H;const c=bg.getContext('2d'),r=(col,...a)=>{c.fillStyle=col;c.fillRect(...a)};
  r('#18231f',0,0,W,H);
  XS.forEach(x=>r('#3a404b',x-22,0,44,H));YS.forEach(y=>r('#3a404b',0,y-22,W,44));
  r('#1d212a',0,400,W,100);r('#1d212a',550,0,100,H);
  c.strokeStyle='#d8b84a';c.setLineDash([22,18]);c.lineWidth=3;c.beginPath();c.moveTo(0,450);c.lineTo(W,450);c.moveTo(600,0);c.lineTo(600,H);c.stroke();
  for(let i=0;i<7;i++){r('#b8bcc488',553+i*14,360,8,34);r('#b8bcc488',553+i*14,506,8,34);r('#b8bcc488',508,403+i*14,34,8);r('#b8bcc488',658,403+i*14,34,8)}
  B.forEach(d=>{r('#6b5f50',d[1],d[2],d[3],d[4]);for(let y=d[2]+30;y<d[2]+d[4]-20;y+=60){r('#463a2e',d[1]+16,y,46,20);r('#463a2e',d[1]+d[3]-62,y,46,20)}});
  XS.forEach(x=>YS.forEach(y=>{const l=c.createRadialGradient(x,y,0,x,y,120);l.addColorStop(0,'#ffd98a40');l.addColorStop(1,'#ffd98a00');r(l,x-120,y-120,240,240);r('#ffe9b0',x-3,y-3,6,6)}));
}
function dot(x,y,col){g.fillStyle='#0007';g.beginPath();g.ellipse(x+4,y+5,10,7,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(x,y,9,8,0,0,7);g.fill();g.fillStyle='#e0b89a';g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}
function ring(x,y,r,col,f=1){g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.arc(x,y,r,-1.57,-1.57+6.283*f);g.stroke()}
function label(t,x,y,col='#fff',s=13){g.fillStyle=col;g.font=`700 ${s}px Cairo,Tahoma`;g.textAlign='center';g.fillText(t,x,y)}
function frame(){
  raf=requestAnimationFrame(frame);if(!V)return;
  const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,2);
  if(cv.width!==w*dpr|0||cv.height!==h*dpr|0){cv.width=w*dpr;cv.height=h*dpr}
  const z=clamp(Math.max(w,h)/620,1,1.8),self=[...ents.values()].find(e=>e.f===1)||V;
  const cx=clamp(self.x,w/z/2,Math.max(w/z/2,W-w/z/2)),cy=clamp(self.y,h/z/2,Math.max(h/z/2,H-h/z/2));
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#090d14';g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);g.scale(z,z);g.translate(-cx,-cy);g.drawImage(bg,0,0);
  [[532,388,1],[668,512,1],[668,388,0],[532,512,0]].forEach(([x,y,d])=>{g.fillStyle=V.light===d?'#3ee07a':'#ff4d5e';g.fillRect(x-4,y-4,8,8)});
  cars.forEach(c=>{c.x+=(c.tx-c.x)*.25;c.y+=(c.ty-c.y)*.25;g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle='#0008';g.fillRect(-19,-8,44,24);g.fillStyle=c.col;g.beginPath();g.roundRect?g.roundRect(-22,-12,44,24,7):g.rect(-22,-12,44,24);g.fill();g.fillStyle='#9fd3e8';g.fillRect(4,-9,8,18);g.fillStyle='#fff3b0';g.fillRect(19,-10,3,5);g.fillRect(19,5,3,5);g.restore()});
  const draw=e=>{dot(e.x,e.y,e.col);if(e.f===1)ring(e.x,e.y,13,'#4de1ff');if(e.f===2){ring(e.x,e.y,13,'#5aff9a');label(e.name,e.x,e.y-17,'#5aff9a',11)}if(e.f===3){g.globalAlpha=.3;ring(e.x,e.y,15,'#ff5a5a');g.globalAlpha=1}};
  ents.forEach(e=>{e.x+=(e.tx-e.x)*.25;e.y+=(e.ty-e.y)*.25;if(!e.b)draw(e)});
  B.forEach((d,i)=>{roof[i]+=((V.b===i+1?0:1)-roof[i])*.1;g.globalAlpha=roof[i];g.fillStyle=d[8];g.fillRect(d[1],d[2],d[3],d[4]);g.strokeStyle='#ffffff22';g.lineWidth=8;g.strokeRect(d[1]+8,d[2]+8,d[3]-16,d[4]-16);g.globalAlpha=1;label(d[0],d[1]+d[3]/2,d[2]+30,'#fff',17);g.fillStyle='#ffd166';g.fillRect(d[5]-14,d[6]-4,28,8)});
  ents.forEach(e=>{if(e.b)draw(e)});
  V.tasks?.forEach(t=>{if(t.done)return;label('◆ '+TASKS[t.b],t.x,t.y-18,'#ff6b7d',11);ring(t.x,t.y,12,'#ff6b7d')});
  if(V.spy&&V.done===3){ring(1160,860,30,'#5aff9a');label('🚁 الهروب',1130,820,'#5aff9a')}
  if(V.prog>0)ring(self.x,self.y,22,'#ffd166',V.prog);
}

/* ===== الشبكة عند اللاعب ===== */
function state(m){
  if(!ui||S?.phase!=='play')return;
  V=m;const seen=new Set;
  m.p.forEach(([i,x,y,col,f,name])=>{seen.add(i);let e=ents.get(i);if(!e)ents.set(i,e={x,y});const d=m.b&&B[m.b-1];Object.assign(e,{tx:x,ty:y,col,f,name,b:!!d&&x>=d[1]&&x<=d[1]+d[3]&&y>=d[2]&&y<=d[2]+d[4]})});
  ents.forEach((_,i)=>seen.has(i)||ents.delete(i));
  m.c.forEach(([x,y,a,col],i)=>{cars[i]=Object.assign(cars[i]||{x,y},{tx:x,ty:y,a,col});if(Math.abs(cars[i].x-x)>200||Math.abs(cars[i].y-y)>200)Object.assign(cars[i],{x,y})});
  $('sc-top').textContent=`⏱ ${m.time/60|0}:${String(m.time%60).padStart(2,'0')}  ·  المهام ${m.done}/3  ·  ${m.spy?'🕶 أنت الجاسوس — شك '+m.sus+'%':'🔎 محقق — محاولات '+m.lives}`;
  $('sc-msg').textContent=m.msg;if(m.msg&&m.msg!==lastMsg&&!muted)tone(200,.4,0,'sawtooth',100);lastMsg=m.msg;
  $('sc-arrest').hidden=m.spy||!m.lives;
}

/* ===== التحكم ===== */
function send(){
  if(!V||S?.phase!=='play')return;
  const k=(a,b)=>keys[a]||keys[b]?1:0;
  act('sc',{x:inp.x||k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y:inp.y||k('KeyS','ArrowDown')-k('KeyW','ArrowUp'),r:inp.r||!!(keys.ShiftLeft||keys.ShiftRight),h:inp.h||!!keys.KeyE});
}
addEventListener('keydown',e=>{if(!ui)return;keys[e.code]=true;if(!e.repeat&&S?.phase==='play'){if(e.code==='KeyE')act('si');if(e.code==='Space'){e.preventDefault();act('sa')}}});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function controls(){
  const j=$('sc-joy'),knob=j.firstChild;let pid=null;
  const move=e=>{if(e.pointerId!==pid)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,y=(e.clientY-r.top-r.height/2)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}inp.x=x;inp.y=y;knob.style.transform=`translate(${x*40}px,${y*40}px)`};
  const end=e=>{if(e.pointerId!==pid)return;pid=null;inp.x=inp.y=0;knob.style.transform=''};
  j.onpointerdown=e=>{pid=e.pointerId;j.setPointerCapture(pid);move(e)};j.onpointermove=move;j.onpointerup=j.onpointercancel=end;
  const hold=(id,k,tap)=>{const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(k)inp[k]=true;tap&&act(tap)};b.onpointerup=b.onpointercancel=()=>{if(k)inp[k]=false}};
  hold('sc-run','r');hold('sc-use','h','si');hold('sc-arrest',null,'sa');
  cv.onpointerdown=e=>{if(e.pointerType==='mouse')act('sa')};
}

/* ===== الواجهة: لوبي، HUD، نهاية ===== */
const CSS=`#sc{position:fixed;inset:0;z-index:20;background:#090d14;color:#d7f3ff;font-family:Cairo,Tahoma;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#sc canvas{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border-radius:0;background:none}
#sc .panel,#sc-top,#sc-msg:not(:empty){background:#101a2bcc;border:1px solid #4de1ff55;backdrop-filter:blur(8px);border-radius:14px}
#sc .panel{position:absolute;inset:0;margin:auto;width:min(92vw,380px);height:fit-content;max-height:92vh;overflow:auto;padding:18px;text-align:center;display:grid;gap:10px}
#sc .panel img{width:90px;height:90px;border-radius:50%;margin:auto;border:3px solid #4de1ff}
#sc button{width:auto;background:#12344bdd;color:#d7f3ff;border:1px solid #4de1ff;box-shadow:0 0 12px #4de1ff44;touch-action:none}
#sc button[hidden],#sc [hidden]{display:none}
#sc-top{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;right:56px;padding:8px;text-align:center;font-size:13px}
#sc-msg{position:absolute;top:64px;left:20%;right:20%;text-align:center;color:#ffb3b3}
#toast{z-index:30}
#sc-mute{position:absolute;top:calc(8px + env(safe-area-inset-top));right:8px;padding:6px 9px;z-index:2}
#sc-joy{position:absolute;left:20px;bottom:calc(20px + env(safe-area-inset-bottom));width:120px;height:120px;border-radius:50%;border:2px solid #4de1ff66;background:#ffffff11}
#sc-joy i{position:absolute;inset:35px;border-radius:50%;background:#4de1ffaa;pointer-events:none}
#sc-btns{position:absolute;right:14px;bottom:calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;direction:rtl}
#sc-btns button{width:78px;height:62px;border-radius:24px;font-size:14px;padding:2px}`;
function open(){
  const st=document.createElement('style');st.textContent=CSS;ui=document.createElement('div');ui.id='sc';ui.append(st);document.body.append(ui);
  oldTitle=document.title;document.title='Shadow City — الجاسوس والعملاء';
  oldIcon=[...document.querySelectorAll('link[rel$="icon"]')];oldIcon.forEach(l=>l.remove());
  ['icon','apple-touch-icon'].forEach(rel=>{const l=document.createElement('link');l.rel=rel;l.href='shadow-icon.png';l.className='sc-ico';document.head.append(l)});
  document.body.style.overflow='hidden';$('bar').hidden=true;
}
function hide(){
  if(!ui)return;ui.remove();ui=null;V=null;cancelAnimationFrame(raf);clearInterval(timer);
  document.title=oldTitle;document.querySelectorAll('.sc-ico').forEach(e=>e.remove());oldIcon.forEach(l=>document.head.append(l));document.body.style.overflow='';
}
let shown='';
function show(s){
  if(!ui){open();shown=''}
  $('bar').hidden=true;
  const key=s.phase+(s.phase==='brief'?s.players.map(p=>p.id):'');if(key===shown)return;shown=key;
  [...ui.children].slice(1).forEach(e=>e.remove());cancelAnimationFrame(raf);clearInterval(timer);V=null;ents.clear();cars=[];Object.assign(inp,{x:0,y:0,r:false,h:false});
  const add=h=>ui.insertAdjacentHTML('beforeend',h+`<button id="sc-mute">${muted?'🔇':'🔊'}</button>`);
  if(s.phase==='play'){
    add(`<canvas></canvas><div id="sc-top"></div><div id="sc-msg"></div><div id="sc-joy"><i></i></div><div id="sc-btns"><button id="sc-arrest" hidden>🚨 اعتقال</button><button id="sc-use">✋ تفاعل</button><button id="sc-run">🏃 جري</button></div>`);
    cv=ui.querySelector('canvas');g=cv.getContext('2d');bg||ground();controls();frame();timer=setInterval(send,66);if(!muted)tone(330,.5,0,'sine',660);
  }else{
    const end=s.phase==='end'&&s.result;
    add(`<div class="panel"><img src="shadow-icon.png" alt=""><h2>${end?(s.result.side==='spy'?'🕶 فاز الجاسوس':'🚔 فاز المحققين'):'SHADOW CITY'}</h2><p>${end?esc(s.result.why)+'<br>الجاسوس كان: '+esc(s.result.spyName):'كود الغرفة: '+code+'<br>جاسوس واحد بين الحشد، والباقي محققين. 3–4 لاعبين.'}</p><p>${s.players.map(p=>esc(p.name)+' · '+p.score).join('<br>')}</p>${isHost?`<button onclick="act('go')">${end?'جولة جديدة':'ابدأ المهمة'}</button><button onclick="lobby()">رجوع للمنصة</button>`:'<p>بانتظار المضيف…</p>'}</div>`);
  }
  $('sc-mute').onclick=e=>{muted=!muted;e.target.textContent=muted?'🔇':'🔊'};
}
return{show,hide,state,handle,left,stop:()=>clearInterval(loop),view:()=>R?.over&&{...R.over,spyName:by(R.spy)?.name||'انسحب'},_:{step,interact,arrest,get R(){return R}}};
})();
