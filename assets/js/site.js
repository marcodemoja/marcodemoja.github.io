const I18N=window.I18N;
{
const body=document.body,$=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let on=true;
// menu
const menu=$('menu'),openB=$('open');
function setMenu(o){menu.classList.toggle('open',o);openB.setAttribute('aria-expanded',String(o));if(o)$('close').focus();else openB.focus();}
openB.addEventListener('click',()=>setMenu(true));$('close').addEventListener('click',()=>setMenu(false));
menu.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.id!=='plain')setMenu(false);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false);});
const plainA=$('plain');
const caps=[...document.querySelectorAll('.chap .cap')],panels=$('panels');
const orig=caps.slice();
function placeCaps(inScene){
  if(inScene&&!panels.children.length){orig.forEach((c,k)=>{const d=c.cloneNode(true);d.setAttribute('aria-hidden','true');d.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
    c.querySelectorAll('[id]').forEach(n=>{const m=d.querySelector('#'+n.id);n.removeAttribute('id');});panels.appendChild(d);caps[k]=d;});}
  orig.forEach(c=>c.classList.toggle('vh',inScene));
}
function setPlain(p){on=!p;body.classList.toggle('plain',p);placeCaps(!p);plainA.lastChild.textContent=p?I18N.on3d:I18N.off3d;}
plainA.addEventListener('click',e=>{e.preventDefault();setPlain(on);setMenu(false);scrollTo(0,0);});
// live frame rate (works with or without 3D)


const CNT=innerWidth<700?600:900;
document.querySelectorAll('[data-n]').forEach(e=>e.textContent=CNT);
const chapLinks=[...document.querySelectorAll('#chapnav a:not(.loop)')],chapnav=$('chapnav');
const trks=chapLinks.map(a=>a.querySelector('.trk i')),loopT=document.querySelector('#chapnav .loop .trk i');let relNow=0;
function hud(p){const i=Math.max(0,Math.min(3,Math.round(p)));chapLinks.forEach((a,k)=>a.setAttribute('aria-current',String(k===i)));
  document.documentElement.classList.toggle('snapm',on&&p<3.05&&!body.classList.contains('plain'));trks.forEach((t,k)=>{t.style.width=(k===0?100:Math.max(0,Math.min(1,p-k+1))*100).toFixed(1)+'%';});
  const o=p>3.35?'0':'1';chapnav.style.opacity=o;chapnav.style.pointerEvents=p>3.35?'none':'';}
const rail=$('rail'),secLinks=[...rail.querySelectorAll('a[data-sec]')],secEls=secLinks.map(a=>$(a.dataset.sec)),
  scLinks=[...rail.querySelectorAll('a[data-scene]')],scT=scLinks.map(a=>a.querySelector('s i')),nowN=rail.querySelector('.nowname');
let curSec=-1,nowTm=0;
function railUpd(p){
  let k=0;secEls.forEach((el,i)=>{if(i&&el.getBoundingClientRect().top<=innerHeight*.45)k=i;});
  if(k!==curSec){secLinks.forEach((a,i)=>a.setAttribute('aria-current',String(i===k)));
    if(curSec>=0){const a=secLinks[k];nowN.textContent=a.querySelector('span').textContent;nowN.style.top=(a.offsetTop+a.offsetHeight/2-15)+'px';nowN.classList.add('show');clearTimeout(nowTm);nowTm=setTimeout(()=>nowN.classList.remove('show'),1600);}
    curSec=k;}
  const inF=k===0&&!body.classList.contains('plain');body.classList.toggle('pg',scrollY>(chH||innerHeight)*4.4);rail.classList.toggle('infilm',inF);
  const i=Math.max(0,Math.min(3,Math.round(p)));scLinks.forEach((a,j)=>a.setAttribute('aria-current',String(inF&&j===i)));
  scT.forEach((t,j)=>{t.style.width=(Math.max(0,Math.min(1,p-j+1))*100).toFixed(1)+'%';});
}
{ // v6 Fable: sky with depth, section light, content fading in, pointer light on cards, the method path
  const mainEl=document.querySelector('main'),sky=$('sky'),c01=x=>Math.max(0,Math.min(1,x));
  // stars: three tiles drawn once (far, middle, near), each moving at its own speed
  const tile=(n,r0,r1,seed,cols,glow)=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');let q=seed;const rnd=()=>(q=q*16807%2147483647)/2147483647;g.scale(2,2);
    for(let i=0;i<n;i++){const x=rnd()*512,y=rnd()*512,r=r0+rnd()*(r1-r0),a=.3+rnd()*.7;g.fillStyle='rgba('+cols[i%cols.length]+','+a.toFixed(2)+')';
      for(const dx of[-512,0,512])for(const dy of[-512,0,512]){if(glow){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r*4);gr.addColorStop(0,'rgba('+cols[i%cols.length]+','+(a*.35).toFixed(2)+')');gr.addColorStop(1,'rgba('+cols[i%cols.length]+',0)');g.fillStyle=gr;g.beginPath();g.arc(x+dx,y+dy,r*4,0,7);g.fill();g.fillStyle='rgba('+cols[i%cols.length]+','+a.toFixed(2)+')';}
        g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill();}}
    return 'url('+c.toDataURL()+')';};
  const W3='242,246,252',SW='140,200,255',AI='255,198,92',PE='255,159,191',stL=[...sky.querySelectorAll('.st')],rate=[.035,.085,.17];
  try{stL[0].style.backgroundImage=tile(90,.35,.7,7,[W3,SW,W3],0);stL[0].style.opacity='.75';
    stL[1].style.backgroundImage=tile(34,.6,1.05,91,[W3,SW,W3,AI,W3,PE],0);
    stL[2].style.backgroundImage=tile(9,.9,1.5,333,[W3,SW,AI,W3,PE],1);}catch(e){}
  const secs=['about','craft','work','method','contact'].map(id=>$(id));
  const tl=document.querySelector('.tl'),tlLi=[...tl.querySelectorAll('li')],dotY=window.matchMedia('(max-width:700px)');
  let tick=0,curS='';const coarse=matchMedia('(pointer:coarse),(max-width:900px)').matches;
  function fx(){tick=0;const H=innerHeight,top=mainEl.getBoundingClientRect().top;
    sky.style.setProperty('--sky',c01(1-top/(H*.55)).toFixed(3));
    let k='film';secs.forEach(el=>{if(el.getBoundingClientRect().top<=H*.5)k=el.id;});if(k!==curS){curS=k;sky.dataset.s=k;}
    if(reduce)return;
    if(!coarse)stL.forEach((e,i)=>{e.style.transform='translate3d(0,'+(-((scrollY*rate[i])%512)).toFixed(1)+'px,0)';});
    // the method path fills down to a point a little below the middle of the screen
    const r=tl.getBoundingClientRect();if(r.bottom>-200&&r.top<H+200){const off=dotY.matches?40:46,h=r.height-off,p=c01((H*.62-(r.top+off))/h);
      tl.style.setProperty('--p',p.toFixed(4));tl.style.setProperty('--ty',(p*h).toFixed(1)+'px');tl.style.setProperty('--to',p>0&&p<1?'1':'0');
      tlLi.forEach(li=>li.classList.toggle('on',li.offsetTop+off<=p*h+off+2));}
  }
  // numbers count up once, when their card arrives
  const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.');
  function count(el){const full=el.textContent,m=full.match(/^(\D*)([\d.]+)(.*)$/);if(!m)return;const to=+m[2].replace(/\./g,''),t0=performance.now();
    (function st(now){const u=Math.min(1,(now-t0)/1500);el.textContent=u<1?m[1]+fmt(Math.round(to*(1-Math.pow(1-u,3))))+m[3]:full;if(u<1)requestAnimationFrame(st);})(t0);}
  const sel='main .kick, main h2.lead, main .rrs>div, main .vs>div, main .fact, main .plate .meta, main .plate h3, main .plate .sub, main .plate .sum, main figure, main .tl li, main .contact .wrap, main .band>p';
  const els=[...document.querySelectorAll(sel)];
  if(reduce||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('rv','in'));document.querySelectorAll('main .band').forEach(b=>b.classList.add('lit'));tlLi.forEach(li=>li.classList.add('on'));}
  else{
    els.forEach(e=>{e.classList.add('rv');const sib=[...e.parentNode.children].filter(x=>els.includes(x));const i=sib.indexOf(e);if(i>0&&/rrs|vs|figs/.test(e.parentNode.className))e.style.transitionDelay=(i*.12)+'s';});
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const t=en.target;t.classList.add('in');io.unobserve(t);
      (t.matches('.fact')?t.querySelectorAll('b'):t.querySelectorAll('b.big')).forEach(count);
      setTimeout(()=>{t.style.transitionDelay='';t.classList.add('done');},1500);}}),{rootMargin:'0px 0px -10% 0px'});
    els.forEach(e=>io.observe(e));
    const io2=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('lit');io2.unobserve(en.target);}}),{rootMargin:'0px 0px -22% 0px'});
    document.querySelectorAll('main .band').forEach(b=>io2.observe(b));
  }
  if(matchMedia('(hover:hover)').matches)mainEl.addEventListener('pointermove',e=>{let c=e.target.closest&&e.target.closest('.rrs>div,.vs>div,.tl .card,.plate');
    for(let n=0;c&&n<2;n++){const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');c.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px');c=c.parentElement.closest('.plate');}},{passive:true});
  addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(fx);},{passive:true});addEventListener('resize',fx);addEventListener('load',fx);fx();
}
let chH=innerHeight;const measureCh=()=>{chH=$('s1').offsetHeight||innerHeight;};measureCh();addEventListener('resize',measureCh);
addEventListener('scroll',()=>{if(chH){hud(scrollY/chH);railUpd(scrollY/chH);}},{passive:true});hud(0);railUpd(0);

let renderer=null;
try{ if(!window.THREE) throw 0; renderer=new THREE.WebGLRenderer({canvas:$('stage'),antialias:true,alpha:true}); }catch(e){ renderer=null; }
if(!renderer){ setPlain(true); plainA.parentNode.style.display='none'; }
else{
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(45,1,.1,300);cam.position.set(0,0,40);
// depth lighting: a low ambient and two small planets, a warm one top left and a blue one low on the right; each one
// lights the cubes from its own side. Fog toward the dark background, so near cubes are bright and far ones sink into the dark
scene.add(new THREE.AmbientLight(0xbfd0ff,.3));
const key=new THREE.PointLight(0xffc894,2.9,90,1.2);scene.add(key);
const key2=new THREE.PointLight(0x78b0ff,1.7,90,1.2);scene.add(key2);
scene.fog=new THREE.Fog(0x040812,30,80);
const grp=new THREE.Group();scene.add(grp);
// glow: one additive sprite per cube, lit only while the cube travels
const gc=document.createElement('canvas');gc.width=gc.height=64;{const g=gc.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}
const inst=new THREE.InstancedMesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshLambertMaterial({color:0xffffff}),CNT);
inst.frustumCulled=false;grp.add(inst);
// roles: 0 deterministic logic, 1 LLM, 2 human review
const nB=Math.round(CNT*.56),nA=Math.round(CNT*.36),nP=CNT-nB-nA;
const role=new Uint8Array(CNT),idx=new Uint16Array(CNT);
for(let i=0;i<CNT;i++){role[i]=i<nB?0:i<nB+nA?1:2;idx[i]=i<nB?i:i<nB+nA?i-nB:i-nB-nA;}
const R=Math.random;
const L=[0,1,2,3].map(()=>new Float32Array(CNT*3));
const ph=new Float32Array(CNT),stag=new Float32Array(CNT),arc=new Float32Array(CNT*3);
const set=(k,i,x,y,z)=>{L[k][i*3]=x;L[k][i*3+1]=y;L[k][i*3+2]=z;};
// LLM judge: grid points inside an octahedron, nearest the centre first, so the diamond has clean faces
const OCT=[];{let n=Math.ceil(Math.cbrt(nA*.75))+1;for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(let c=-n;c<=n;c++){const l=Math.abs(a)+Math.abs(b)+Math.abs(c);if(l<=n)OCT.push([a,b,c,l]);}
  OCT.sort((p,q)=>p[3]-q[3]||Math.abs(p[1])-Math.abs(q[1]));OCT.length=Math.min(OCT.length,nA);}
const OS=5.2/OCT[OCT.length-1][3];
const bs=Math.ceil(Math.cbrt(nB)),perF=Math.ceil(nB/3),fa=Math.ceil(Math.sqrt(perF*1.25)),fb=Math.ceil(perF/fa),perM=Math.ceil(nA/4),md=Math.ceil(perM/20);
for(let i=0;i<CNT;i++){
  ph[i]=R()*6.283;stag[i]=R();const j=idx[i];
  {const u=R()*2-1,a=R()*6.283,q=Math.sqrt(1-u*u),m=2.5+R()*4.5;arc[i*3]=q*Math.cos(a)*m;arc[i*3+1]=u*m;arc[i*3+2]=q*Math.sin(a)*m;} // each cube travels on its own curve
  // 0 analysis: the process as we find it, scattered
  let u=R()*2-1,a=R()*6.283,r=15*Math.cbrt(R()),q=Math.sqrt(1-u*u);
  set(0,i,r*q*Math.cos(a),r*u*.8,r*q*Math.sin(a));
  if(role[i]===0){
    // 1 roles: deterministic logic is a strict block
    set(1,i,-10+((j%bs)-(bs-1)/2)*1.15,((Math.floor(j/bs)%bs)-(bs-1)/2)*1.15,(Math.floor(j/(bs*bs))-(bs-1)/2)*1.15);
    // 2 architecture: three floors
    const fl=Math.min(2,Math.floor(j/perF)),n=j-fl*perF;
    set(2,i,((n%fa)-(fa-1)/2)*1.15,(fl-1)*5.6,(Math.floor(n/fa)-(fb-1)/2)*1.15);
  }else if(role[i]===1){
    // 1 roles: the LLM judge is a diamond
    const o=OCT[j]||[0,0,0];set(1,i,2.5+o[0]*OS,o[1]*OS*1.15,o[2]*OS);
    // 2 architecture: four AI modules between the floors
    const m=Math.min(3,Math.floor(j/perM)),n=j-m*perM;
    set(2,i,(m%2?4.6:-4.6)+((n%4)-1.5)*.95,(m<2?-2.8:2.8)+((Math.floor(n/4)%5)-2)*.95,(Math.floor(n/20)-(md-1)/2)*.95);
  }else{
    const t=j/nP*6.283;
    set(1,i,11.5+Math.cos(t)*2.4,Math.sin(t)*2.4,0);   // 1 roles: human review is a circle
    set(2,i,Math.cos(t)*3,7.5,Math.sin(t)*3);          // 2 architecture: on the roof
  }
  set(3,i,L[2][i*3]*.85,L[2][i*3+1]*.85,L[2][i*3+2]*.85); // 3 monitoring: same system, running
}
const PALE=new THREE.Color(0xC9D4E6),RC=[0x8CC8FF,0xFFC65C,0xFF9FBF].map(c=>new THREE.Color(c));
const COLS=[RC.map(c=>PALE.clone().lerp(c,.45)),RC,RC,RC];
const dummy=new THREE.Object3D(),col=new THREE.Color(),A=[0,0,0],B=[0,0,0],WHITE=new THREE.Color(0xffffff);
const gPos=new Float32Array(CNT*3),gCol=new Float32Array(CNT*3),gGeo=new THREE.BufferGeometry();
gGeo.setAttribute('position',new THREE.BufferAttribute(gPos,3));gGeo.setAttribute('color',new THREE.BufferAttribute(gCol,3));
const glow=new THREE.Points(gGeo,new THREE.PointsMaterial({size:1.8,map:new THREE.CanvasTexture(gc),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
glow.frustumCulled=false;grp.add(glow);
// v8: a field of stars far behind the object, the same sky as the page below
const SN=CNT<900?700:1400,sP=new Float32Array(SN*3),sC=new Float32Array(SN*3),SC=[[.95,.96,.99],[.95,.96,.99],[.62,.82,1],[1,.85,.55],[1,.7,.8]];
for(let i=0;i<SN;i++){const u=Math.random()*2-1,a=Math.random()*6.283,q=Math.sqrt(1-u*u),r=95+Math.random()*110;
  sP[i*3]=q*Math.cos(a)*r;sP[i*3+1]=u*r*.75;sP[i*3+2]=-Math.abs(q*Math.sin(a)*r)-20;
  const c=SC[i%5],b=.5+Math.random()*.5;sC[i*3]=c[0]*b;sC[i*3+1]=c[1]*b;sC[i*3+2]=c[2]*b;}
const sG=new THREE.BufferGeometry();sG.setAttribute('position',new THREE.BufferAttribute(sP,3));sG.setAttribute('color',new THREE.BufferAttribute(sC,3));
const stars=new THREE.Points(sG,new THREE.PointsMaterial({size:1.5,map:new THREE.CanvasTexture(gc),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
stars.frustumCulled=false;stars.renderOrder=-1;scene.add(stars);
stars.material.fog=false;
// the planets and the streaks of light: sprites far behind the object, placed as points of the screen (-1..1) so they stay
// in view whatever the window's shape. Textures are drawn pixel by pixel with a bell-shaped falloff: the light fades to nothing, with no edge
const ptex=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n),d=im.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=f((x+.5)/n*2-1,(y+.5)/n*2-1),i=(y*n+x)*4;d[i]=o[0]*255;d[i+1]=o[1]*255;d[i+2]=o[2]*255;d[i+3]=o[3]*255;}
  g.putImageData(im,0,0);return new THREE.CanvasTexture(c);};
const soft=ptex(128,(x,y)=>{const r=Math.min(1,x*x+y*y),w=(1-r)*(1-r);return[1,1,1,Math.exp(-r*5)*w];});
// a lit ball with no outline: bright where it faces the viewer, deeper colour toward the rim, then it melts into its own glow
const ball=(core,mid,rim)=>ptex(128,(x,y)=>{const R=.9,r2=(x*x+y*y)/(R*R);if(r2>=1)return[rim[0],rim[1],rim[2],0];const nz=Math.sqrt(Math.max(0,1-r2)),nx=x/R,ny=y/R;
  let l=Math.max(0,-nx*.38-ny*.42+nz*.82);
  const a=l>.6?mid:rim,b=l>.6?core:mid,t=l>.6?(l-.6)/.4:l/.6,q=Math.max(0,Math.min(1,(1-Math.sqrt(r2))/.55)),e=q*q*(3-2*q);
  return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,e];});
const spr=(map,color,op,add)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color,transparent:true,opacity:op,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,fog:false}));m.frustumCulled=false;scene.add(m);return m;};
// [sprite, size as a multiple of the planet's disc (length and width for the slanted trail of light)]
const mkPl=(tex,c,rot,len)=>{const t=spr(soft,c,.16,1);t.material.rotation=rot;return[[t,len,2.8],[spr(soft,c,.22,1),12],[spr(soft,c,.5,1),4.5],[spr(tex,0xffffff,.95,0),1.5]];};
const PL=[{s:mkPl(ball([1,.95,.8],[1,.66,.26],[.8,.3,.1]),0xff9a3c,-.3,26),at:[[-.7,.74],[-.6,.72]],px:[.02,.028],l:key,lz:6,ph:0},
          {s:mkPl(ball([.9,.96,1],[.45,.7,1],[.14,.32,.78]),0x5aa0ff,.95,17),at:[[.6,-.7],[.72,.06]],px:[.014,.019],l:key2,lz:-2,ph:2}];
// streaks: [sprite, x, y, length and width as parts of the longer side of the window, slant]: each one has its own slant, as in a real sky
const ST=[[spr(soft,0xffa64a,.2,1),-.1,.34,1.4,.11,.58],[spr(soft,0xffb45c,.2,1),.3,-.2,1.2,.026,-.14],[spr(soft,0x5f9cff,.17,1),.3,-.6,1.05,.24,.1]];
ST.forEach((q,i)=>{q[0].material.rotation=q[5];q[0].renderOrder=-1;});
const kv=new THREE.Vector3(),PZ=-40;
// puts v at a point of the screen, on the plane at depth z
const scr=(v,nx,ny,z)=>{v.set(nx,ny,.5).unproject(cam).sub(cam.position);return v.multiplyScalar((z-cam.position.z)/v.z).add(cam.position);};
const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>x*x*(3-2*x);
let rel=1,t4=-1; // reliability, 0..1: rises once on entering scene 04, then holds
const hideR=new Float32Array(CNT),loopG=new Float32Array(CNT),PINK=new THREE.Color(0xFF9FBF);
function pos(k,i,ts,out){
  out[0]=L[k][i*3];out[1]=L[k][i*3+1];out[2]=L[k][i*3+2];
  if(k===0){if(!reduce){out[0]+=Math.sin(ts*.5+ph[i])*.9;out[1]+=Math.cos(ts*.4+ph[i]*1.7)*.9;out[2]+=Math.sin(ts*.3+ph[i]*2.3)*.9;}}
  else if(k===3){
    if(role[i]===2){const t=idx[i]/nP*6.283+(reduce?0:ts*.5),r=10.5+rel*2;hideR[i]=cl((((idx[i]*.618034)%1)-(1-rel*.7))*25);out[0]=Math.cos(t)*r;out[1]=Math.sin(t)*r*.8;out[2]=0;} // review ring steps back as reliability grows
    else if(role[i]===1&&!reduce&&ph[i]/6.283<.05+(1-rel)*.32){
      // feedback loop: this AI result goes to the review ring and comes back corrected
      const u=(ts*.13+stag[i])%1,s=Math.sin(Math.PI*u),a=(ph[i]*37.1)%6.283,r=10.5+rel*2,rx=Math.cos(a)*r,ry=Math.sin(a)*r*.8,b=Math.sin(Math.PI*2*u)*2.5;
      out[0]+=(rx-out[0])*s;out[1]+=(ry-out[1])*s+b;out[2]+=(0-out[2])*s+b;loopG[i]=s;}
    else if(role[i]===1){const w=(1-rel)*.6;out[0]+=Math.sin(ts*5+ph[i])*w;out[1]+=Math.cos(ts*4.3+ph[i]*2)*w;out[2]+=Math.sin(ts*3.7+ph[i]*3)*w;} // AI output settles as it is refined
  }
}
const lbls=[...document.querySelectorAll('.lbl')],ANCH={1:[[-10,6.2,0],[2.5,7.4,0],[11.5,3.6,0]],2:[[7,-5.6,3],[4.6,2.8,3.2],[0,9,0]]},lv=new THREE.Vector3();
let mbar=$('mbar'),mlab=$('mlab'),PHASES=I18N.phases;
let W=0,H=0,mob=false,camZ=46,panH=0,offY=0;
function size(){W=innerWidth;H=innerHeight;mob=W<=900;renderer.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:2));renderer.setSize(W,H,false);cam.aspect=W/H;
  camZ=cam.position.z=mob?Math.min(100,18/(.414*W/H)):46;
  if(!mob)cam.setViewOffset(W,H,-Math.min(W,1480)*.11,0,W,H);else cam.setViewOffset(W,H,0,H*.17,W,H);cam.updateProjectionMatrix();}
addEventListener('resize',size);
let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});
let pS=0,first=true,last=performance.now(),spin=0,wasFree=1;
function frame(now){try{frame1(now);}catch(e){console.error(e);}requestAnimationFrame(frame);}
function frame1(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  if(innerWidth!==W||innerHeight!==H)size();
  if(!on||!W||!H)return;
  const pT=cl(scrollY/chH/3)*3;
  if(scrollY>chH*4.2)return;               // film is off screen: stop drawing
  pS=reduce||first?pT:pS+(pT-pS)*(1-Math.exp(-dt*5));first=false;
  let k0=Math.min(2,Math.floor(pS)),f=pS-k0;if(reduce)f=f<.5?0:1;
  const ts=now/1000;
  {if(pS>2.5){if(t4<0)t4=ts;}else if(pS<2.3)t4=-1;rel=reduce?1:t4<0?0:sm(cl((ts-t4)/8));
   if(pS>2.4){mbar.style.width=(8+rel*92).toFixed(1)+'%';const l=PHASES[rel<.4?0:rel<.9?1:2];if(mlab.textContent!==l)mlab.textContent=l;}}
  for(let i=0;i<CNT;i++){
    const e=sm(cl(f*1.8-stag[i]*.8));
    loopG[i]=0;hideR[i]=0;pos(k0,i,ts,A);pos(k0+1,i,ts,B);
    const lg=k0===2?loopG[i]*e:0,g=Math.max(Math.sin(Math.PI*e),lg*.9); // 0 at rest, 1 mid-flight or in the loop
    const x=A[0]+(B[0]-A[0])*e+arc[i*3]*g,y=A[1]+(B[1]-A[1])*e+arc[i*3+1]*g,z=A[2]+(B[2]-A[2])*e+arc[i*3+2]*g;
    {const sc=(1+g*.35)*(k0===2?1-hideR[i]*e:1);if(sc<.03)dummy.position.set(0,-1e5,0);else dummy.position.set(x,y,z);dummy.scale.setScalar(Math.max(sc,.03));}
    const tw=k0===0?(1-e):0;dummy.rotation.set(ph[i]*tw+ts*.3*tw+g*2,ph[i]*1.3*tw+g,0);
    dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
    col.copy(COLS[k0][role[i]]).lerp(COLS[k0+1][role[i]],e);if(lg>0)col.lerp(PINK,Math.min(1,lg*1.4));
    const gl=Math.min(1,g*.6);gPos[i*3]=x;gPos[i*3+1]=(gl<.01||dummy.position.y<-1e4)?-1e5:y;gPos[i*3+2]=z;gCol[i*3]=col.r*gl;gCol[i*3+1]=col.g*gl;gCol[i*3+2]=col.b*gl;
    col.lerp(WHITE,g*.2);inst.setColorAt(i,col);
  }
  inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;
  gGeo.attributes.position.needsUpdate=true;gGeo.attributes.color.needsUpdate=true;
  if(mob&&panH){ // fit the object in the space above the active panel
    const avail=Math.max(160,H-panH-84-76),wantOff=(panH+84-76)/2,wantZ=Math.min(160,Math.max(18/(.414*W/H),30/(.828*avail/H)));
    offY+=(wantOff-offY)*Math.min(1,dt*4);camZ+=(wantZ-camZ)*Math.min(1,dt*4);cam.setViewOffset(W,H,0,offY,W,H);cam.updateProjectionMatrix();}
  // the camera eases back a little during each move, so the film reads as one continuous shot
  {const z=camZ+(reduce?0:Math.sin(Math.PI*f)*(mob?6:5));if(Math.abs(cam.position.z-z)>.001){cam.position.z=z;}}
  if(!reduce)spin+=dt*.12;
  // lattice scenes face the viewer at a fixed angle; tangle and loop turn slowly
  const free=pS<.5?1:0;
  if(free&&!wasFree)spin=grp.rotation.y;wasFree=free;
  const ry=(free?spin:Math.round(grp.rotation.y/6.2832)*6.2832+(pS<1.5?.5:.62))+(reduce?0:mx*.3),rx=(pS>1.5?.34:.2)+(reduce?0:my*.2);
  grp.rotation.y+=(ry-grp.rotation.y)*(reduce?1:Math.min(1,dt*2.5));grp.rotation.x+=(rx-grp.rotation.x)*(reduce?1:Math.min(1,dt*2.5));
  if(!reduce){stars.rotation.y=-pS*.1+mx*.05+now/1000*.004;stars.rotation.x=my*.03-pS*.02;}
  // planets and streaks sit at fixed points of the screen and drift a little with time, the pointer and the scenes;
  // each planet's light is on the same line of sight, close to the object, so the shading keeps moving
  {cam.updateMatrixWorld();const m=mob?1:0,u=(cam.position.z-PZ)*.8284/H,dx=reduce?0:-mx*.03-pS*.012,dy=reduce?0:my*.03+pS*.008;
   for(const P of PL){const a=reduce?0:Math.sin(ts*.11+P.ph),b=reduce?0:Math.sin(ts*.07+P.ph),nx=P.at[m][0]+dx+a*.012,ny=P.at[m][1]+dy+b*.012,px=mob?Math.min(W,530)*P.px[m]:H*P.px[m];
     for(const q of P.s){scr(q[0].position,nx,ny,PZ);q[0].scale.set(px*q[1]*u,px*(q[2]||q[1])*u,1);}
     scr(kv,nx,ny,P.lz);P.l.position.set(Math.max(-34,Math.min(34,kv.x))+a*2,Math.max(-17,Math.min(17,kv.y))+b,P.lz+a*2);}
   const vm=Math.max(W,H)*u;for(const q of ST){scr(q[0].position,q[1]+dx*.6,q[2]+dy*.6,PZ-10);q[0].scale.set(q[3]*vm,q[4]*vm,1);}
   const d=cam.position.z;scene.fog.near=d-12;scene.fog.far=d+26;}
  renderer.render(scene,cam);
  const ln=pS<1.5?1:2,lo=cl(1-Math.abs(pS-ln)*3);
  let objR=W;if(ln===2){lv.set(0,0,0);grp.localToWorld(lv);lv.add(new THREE.Vector3(RAD[2]+1.5,0,0));lv.project(cam);objR=(lv.x+1)/2*W;}
  lbls.forEach((e,r)=>{const bl=lbLines[r];if(lo<=0||(ln===2&&mob)){e.style.opacity='0';bl.setAttribute('opacity','0');return;}lv.set(...ANCH[ln][r]);grp.localToWorld(lv);lv.project(cam);
    const ax=(lv.x+1)/2*W,ay=(1-lv.y)/2*H,w=e.offsetWidth,hw=w/2;let lx,ly=ay,side=ln===2&&r<2;
    if(mob&&ln===1&&r===1)ly-=46; // phone: lift the middle label so the three do not overlap
    if(side){lx=Math.min(Math.min(W-(W>1100?230:16),(W+Math.min(W,1480))/2-16)-w,objR+16)+hw;ly=ay+(r===0?24:-8);}else lx=Math.max(hw+8,Math.min(W-hw-8,ax));
    e.style.opacity=lo.toFixed(2);e.style.transform='translate('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px) translate(-50%,'+(ln===2&&!side?'-140%':'-50%')+')';
    if(side){bl.setAttribute('x1',(lx-hw).toFixed(1));bl.setAttribute('y1',ly.toFixed(1));bl.setAttribute('x2',ax.toFixed(1));bl.setAttribute('y2',ay.toFixed(1));bl.setAttribute('opacity',(lo*.9).toFixed(2));}else bl.setAttribute('opacity','0');});
  placePanels(pS);
}
// anchor of each scene's panel, in the object's own space: the panel follows it as the object turns
let i0=0;for(let i=1;i<CNT;i++)if(L[0][i*3]<L[0][i0*3])i0=i;const C0=[0,0,0];
const PA=[[-12,-1,3],[-10-bs*.58,-2,0],[-8.5,-5.6,6.5],[-12,0,0]],RAD=[15.5,15,11.5,15];
const leads=$('leads'),pv=new THREE.Vector3(),pv2=new THREE.Vector3();
leads.innerHTML=caps.map(()=>'<line x1="0" y1="0" x2="0" y2="0" opacity="0"/><circle r="4.5" opacity="0"/>').join('');
leads.insertAdjacentHTML('beforeend','<line class="ll" x1="0" y1="0" x2="0" y2="0" opacity="0"/><line class="ll" x1="0" y1="0" x2="0" y2="0" opacity="0"/><line class="ll" x1="0" y1="0" x2="0" y2="0" opacity="0"/>');
const lLines=[...leads.querySelectorAll('line:not(.ll)')],lDots=[...leads.querySelectorAll('circle')],lbLines=[...leads.querySelectorAll('line.ll')];
function placePanels(p){
  const pr=scrollY/chH,tail=cl((3.55-pr)*3);
  caps.forEach((c,k)=>{
    let o=cl(1-Math.abs(p-k)*2.2)*(k===3?tail:1);
    if(reduce)o=Math.round(p)===k&&tail>0?1:0;
    const ln=lLines[k],dt=lDots[k];
    if(o<=0){if(c.style.visibility!=='hidden'){c.style.visibility='hidden';c.style.opacity='0';}ln.setAttribute('opacity','0');dt.setAttribute('opacity','0');return;}
    if(k===3)PA[3][0]=-(10.5+rel*2);if(k===0){pos(0,i0,performance.now()/1000,C0);pv.set(C0[0],C0[1],C0[2]);}else pv.set(...PA[k]);grp.localToWorld(pv);const pz=pv.z;pv.project(cam);
    const ax=(pv.x+1)/2*W,ay=(1-pv.y)/2*H,cw=c.offsetWidth,ch=c.offsetHeight;
    let x,y,lx,ly,tr;
    pv2.set(0,0,0);grp.localToWorld(pv2);const cz=pv2.clone().project(cam),ox=(cz.x+1)/2*W;
    pv2.add(new THREE.Vector3(-RAD[k],0,0));pv2.project(cam);const objL=Math.min(ax,(pv2.x+1)/2*W);
    if(mob){if(o>.5)panH=ch;x=16;y=Math.max(76,H-ch-84);c.style.width=(W-32)+'px';lx=W/2;ly=y;tr='';}
    else{x=Math.max((W-Math.min(W,1480))/2+Math.min(W,1480)*.04,objL-cw-36);y=Math.max(80,Math.min(H-ch-110,ay-ch*.55));lx=x+cw;ly=y+ch*.5;
      const depth=Math.max(-1,Math.min(1,pz/12));tr='';}
    const s=.94+.06*o,dy=(1-o)*14;
    c.style.visibility='visible';c.style.opacity=o.toFixed(3);
    c.style.transform='translate('+x.toFixed(1)+'px,'+(y+dy).toFixed(1)+'px)'+tr+' scale('+s.toFixed(3)+')';
    // the thin line ties the text to the part of the object it describes
    const lo2=cl(o*1.6-.6);
    ln.setAttribute('x1',lx.toFixed(1));ln.setAttribute('y1',(ly+dy).toFixed(1));ln.setAttribute('x2',ax.toFixed(1));ln.setAttribute('y2',ay.toFixed(1));ln.setAttribute('opacity',lo2.toFixed(2));
    dt.setAttribute('cx',ax.toFixed(1));dt.setAttribute('cy',ay.toFixed(1));dt.setAttribute('opacity',lo2.toFixed(2));
  });
}
placeCaps(true);mbar=$('mbar');mlab=$('mlab');
size();requestAnimationFrame(frame);
}
}

document.querySelectorAll('a[data-lang]').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('lang',a.dataset.lang)}catch(e){}}));
