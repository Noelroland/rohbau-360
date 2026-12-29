'use strict';
{
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(!e.target.closest('.box'))e.preventDefault()},{passive:false});
const store={get:(k,d)=>{try{return localStorage.getItem('slope-'+k)||d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('slope-'+k,v)}catch(e){}}};
let resort=store.get('resort','flums'),level=+store.get('level','1'),voice=store.get('voice','1')==='1';

// ---------- geometry helpers (km in Swiss LV95) ----------
const toLV=(lat,lon)=>{const p=(lat*3600-169028.66)/1e4,l=(lon*3600-26782.5)/1e4;return[(2600072.37+211455.93*l-10938.51*l*p-.36*l*p*p-44.54*l*l*l)/1000,(1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p*p*p)/1000]};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*1000,brg=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a)),deg=a=>a*180/Math.PI;
let D,Hs,Ec,Nc;const VX=1.3;
function hAt(E,N){const w=D.hW,h=D.hH;let x=(E-D.E0)/.02,y=(D.NT-N)/.02;x=Math.min(Math.max(x,0),w-1.001);y=Math.min(Math.max(y,0),h-1.001);const i=y|0,j=x|0,a=x-j,b=y-i,k=i*w+j;return(Hs[k]*(1-a)*(1-b)+Hs[k+1]*a*(1-b)+Hs[k+w]*(1-a)*b+Hs[k+w+1]*a*b)/10}
const Y=h=>(h-1200)/1000*VX,V=(E,N,up=0)=>new THREE.Vector3(E-Ec,Y(hAt(E,N))+up,Nc-N);

// ---------- scene ----------
const cv=$('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(2.5,window.devicePixelRatio||1));
const cam=new THREE.PerspectiveCamera(55,1,.004,80);let S=new THREE.Scene();
const view={t:new THREE.Vector3(),r:.4,th:0,ph:1.0,follow:true};
function place(){view.ph=Math.max(.1,Math.min(1.42,view.ph));view.r=Math.max(.08,Math.min(14,view.r));cam.position.set(view.t.x+view.r*Math.sin(view.ph)*Math.sin(view.th),view.t.y+view.r*Math.cos(view.ph),view.t.z+view.r*Math.sin(view.ph)*Math.cos(view.th));const g=Y(hAt(cam.position.x+Ec,Nc-cam.position.z))+.025;if(cam.position.y<g)cam.position.y=g;cam.lookAt(view.t)}
{const P=new Map();let ld=0,lm=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);ld=0;lm=null});
cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o||!D)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);
  if(P.size===1&&Math.abs(dx)+Math.abs(dy)>0){free();const k=view.r*.0016,s=Math.sin(view.th),c=Math.cos(view.th);view.t.x+=-dx*k*c-dy*k*s;view.t.z+=dx*k*s-dy*k*c;view.t.y=Y(hAt(view.t.x+Ec,Nc-view.t.z))}
  if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),m=Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0]);if(ld){view.r*=ld/d;let q=norm(m-lm);if(Math.abs(q)<1){if(Math.abs(q)>.004)free();if(!view.follow)view.th+=q}}ld=d;lm=m}});
const up=e=>{P.delete(e.pointerId);ld=0;lm=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();view.r*=1+e.deltaY*.0012},{passive:false})}
function free(){if(!view.follow)return;view.follow=false;$('me').style.display='grid'}
$('me').onclick=()=>{view.follow=true;view.r=.4;view.ph=1.0;$('me').style.display='none'};
// the picture always takes the canvas's real size on screen, checked every frame: fold, rotation, split view, Safari bars
let sw=0,sh=0,sp=0;function resize(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,p=Math.min(w*h>9e5?2:2.5,window.devicePixelRatio||1);if(!w||!h||(w===sw&&h===sh&&p===sp))return;sw=w;sh=h;sp=p;R.setPixelRatio(p);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=Math.max(46,Math.min(62,74-26*w/h));
  // wide screens: panels stand on the left, so the rider moves to the middle of the free part
  const m=$('bot').getBoundingClientRect();if(w>=580)cam.setViewOffset(w,h,-Math.round(m.right/2),h<720?40:0,w,h);else cam.setViewOffset(w,h,0,h<720?95:70,w,h);cam.updateProjectionMatrix();forkTop()}
function forkTop(){const m=$('man').getBoundingClientRect();$('fork').style.top=m.bottom+8+'px'}
addEventListener('resize',resize);resize();
function ribbon(list,w,up){const P=[],I=[];let n=0;for(const pts of list){const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],k=Math.max(1,Math.ceil(dist(a,b)/10));for(let j=0;j<k;j++)q.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}q.push(pts[pts.length-1]);
  for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const l=Math.hypot(x,y)||1;x*=w/2/l;y*=w/2/l;for(const s of[1,-1]){const E=q[i][0]-y*s,N=q[i][1]+x*s;P.push(E-Ec,Y(hAt(E,N))+up,Nc-N)}if(i)I.push(n-2,n-1,n,n-1,n+1,n);n+=2}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return g}
const COL={novice:'#2f7dff',easy:'#2f7dff',intermediate:'#ff3b3b',advanced:'#1b1b1f',unknown:'#8a8d98',freeride:'#ff9f43'},DN={novice:'синяя',easy:'синяя',intermediate:'красная',advanced:'чёрная',unknown:'без категории',freeride:'фрирайд'};
function sign(txt,bg,fg,s=.05){const c=document.createElement('canvas'),x=c.getContext('2d'),f='700 72px -apple-system,Helvetica,Arial';x.font=f;c.width=x.measureText(txt).width+64;c.height=116;x.font=f;x.fillStyle=bg;x.beginPath();x.roundRect(3,3,c.width-6,110,34);x.fill();x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.85)';x.stroke();x.fillStyle=fg;x.textBaseline='middle';x.fillText(txt,32,61);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,sizeAttenuation:false}));p.scale.set(s*c.width/116,s,1);p.center.set(.5,0);p.renderOrder=12;return p}
let routeG,forkG,numG,meG;
function build(){S=new THREE.Scene();S.background=new THREE.Color(0x0a0e18);S.fog=new THREE.Fog(0x0a0e18,3,16);
  S.add(new THREE.AmbientLight(0xffffff,1.1));const sun=new THREE.DirectionalLight(0xffffff,1.5);sun.position.set(-4,6,-3);S.add(sun);
  const w=D.hW,h=D.hH,g=new THREE.PlaneGeometry((w-1)*.02,(h-1)*.02,w-1,h-1);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,D.E0+(i%w)*.02-Ec,Y(Hs[i]/10),Nc-(D.NT-(i/w|0)*.02));
  const t=new THREE.TextureLoader().load(D.tex);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t})));
  for(const d in COL){const l=D.pistes.filter(p=>p.d===d).map(p=>p.p);if(!l.length)continue;S.add(new THREE.Mesh(ribbon(l,.015,.0025),new THREE.MeshBasicMaterial({color:COL[d],polygonOffset:true,polygonOffsetFactor:-2})))}
  const lp=[];numG=new THREE.Group();S.add(numG);
  for(const L of D.lifts){const a=V(L.p[0][0],L.p[0][1],.012),b=V(L.p[1][0],L.p[1][1],.012);for(let i=0;i<24;i++){const q=[i/24,(i+1)/24].map(k=>{const v=a.clone().lerp(b,k);v.y-=Math.sin(Math.PI*k)*.01;const g=Y(hAt(v.x+Ec,Nc-v.z))+.008;if(v.y<g)v.y=g;return v});lp.push(...q)}
    const s=sign(L.lab,'#ffd166','#221600',.034);s.position.copy(a);s.position.y+=.012;s.userData.p=a;numG.add(s)}
  S.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:0xffd166})));
  D.groups.forEach((g,i)=>{if(!g.r||g.r.length>4)return;for(const p of D.pistes){if(p.g!==i||p.p.length<3)continue;const q=p.p[p.p.length>>1],s=sign(g.r,COL[p.d],'#fff',.03);s.position.copy(V(q[0],q[1],.004));s.userData.p=s.position;numG.add(s)}});
  for(const x of D.towns){const s=sign(x[0],'#fff','#111',.036);s.position.copy(V(x[1],x[2],.06));s.userData={p:s.position,far:1};numG.add(s)}
  const B=D.bld,n=B.length/4,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xd9a066}),n),M=new THREE.Matrix4();for(let i=0;i<n;i++){const E=D.E0+B[i*4]/1000,N=D.NT-B[i*4+1]/1000;M.makeScale(B[i*4+2]/1000,.011,B[i*4+3]/1000);M.setPosition(E-Ec,Y(hAt(E,N))+.004,Nc-N);im.setMatrixAt(i,M)}im.frustumCulled=false;S.add(im);
  routeG=new THREE.Group();forkG=new THREE.Group();S.add(routeG,forkG)}

// ---------- the rider's marker: a snowboard, nose first ----------
const top3=new THREE.Scene();meG=new THREE.Group();const board=new THREE.Group();meG.add(board);meG.rotation.order='YXZ';meG.visible=false;top3.add(meG);
{top3.add(new THREE.AmbientLight(0xffffff,1.5));const l=new THREE.DirectionalLight(0xffffff,2.2);l.position.set(-3,6,2);top3.add(l);
  const halo=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:0x0a0e18,transparent:true,opacity:.32,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.scale.set(1.15,2.35,1);halo.position.y=-.02;meG.add(halo);
  // deck art: big arrows that point to the nose
  const c=document.createElement('canvas');c.width=256;c.height=1024;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#19d3ff');g.addColorStop(.45,'#1677ff');g.addColorStop(1,'#3a1fb8');x.fillStyle=g;x.fillRect(0,0,256,1024);x.strokeStyle='#fff';x.lineWidth=34;x.lineJoin='miter';for(const[y,a]of[[95,1],[430,.95],[520,.6],[610,.3]]){x.globalAlpha=a;x.beginPath();x.moveTo(38,y+100);x.lineTo(128,y);x.lineTo(218,y+100);x.stroke()}x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  // outline: pointed nose, sidecut waist, round tail; both tips curl up
  const N=48,M=8,P=[],UV=[],I=[],half=u=>{const a=Math.abs(u);const side=.47+.09*Math.min(1,(a/.72)**2);if(u<-.66){const k=(-u-.66)/.34;return .56*Math.pow(Math.max(0,1-k),.62)*(1+.12*k)}if(u>.74){const k=(u-.74)/.26;return .56*Math.sqrt(Math.max(0,1-k*k))}return side},lift=u=>u<-.62?((-u-.62)/.38)**2*.42:u>.7?((u-.7)/.3)**2*.3:.03*(1-(u/.66)**2),TH=.075;
  for(const y of[1,0])for(let i=0;i<=N;i++){const u=-1+2*i/N,w=half(u);for(let k=0;k<=M;k++){const v=k/M*2-1;P.push(v*w,lift(u)+y*TH,u*2);UV.push(k/M*.0+.5+v*w/1.12,1-i/N)}}
  const id=(l,i,k)=>l*(N+1)*(M+1)+i*(M+1)+k;for(let i=0;i<N;i++)for(let k=0;k<M;k++){I.push(id(0,i,k),id(0,i+1,k),id(0,i,k+1),id(0,i,k+1),id(0,i+1,k),id(0,i+1,k+1))}const nTop=I.length;
  for(let i=0;i<N;i++){for(let k=0;k<M;k++)I.push(id(1,i,k),id(1,i,k+1),id(1,i+1,k),id(1,i,k+1),id(1,i+1,k+1),id(1,i+1,k));for(const k of[0,M])I.push(id(0,i,k),id(1,i,k),id(0,i+1,k),id(1,i,k),id(1,i+1,k),id(0,i+1,k))}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));b.setIndex(I);b.addGroup(0,nTop,0);b.addGroup(nTop,I.length-nTop,1);b.computeVertexNormals();
  board.add(new THREE.Mesh(b,[new THREE.MeshLambertMaterial({map:t}),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide})]));
  // white rim, so the board reads on snow and on the orange line
  const e=[];for(let i=0;i<=N;i++){const u=-1+2*i/N;e.push(new THREE.Vector3(half(u),lift(u)+TH*.6,u*2))}for(let i=N-1;i>0;i--){const u=-1+2*i/N;e.push(new THREE.Vector3(-half(u),lift(u)+TH*.6,u*2))}
  board.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e,true),200,.05,8,true),new THREE.MeshBasicMaterial({color:0xffffff})));
  const dark=new THREE.MeshLambertMaterial({color:0x15161c}),org=new THREE.MeshLambertMaterial({color:0xff8a1f}),box=(w,h,d,m,x,y,z,p)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);p.add(q);return q};
  for(const[z,a]of[[-.62,.26],[.66,-.1]]){const f=new THREE.Group();f.position.set(0,.1,z);f.rotation.y=a;box(.8,.07,.34,dark,0,.03,0,f);const h=box(.07,.36,.32,dark,.38,.2,0,f);h.rotation.z=-.22;box(.1,.1,.38,org,-.16,.13,0,f);box(.1,.1,.38,org,.12,.15,0,f);board.add(f)}}

// ---------- network ----------
let XY,HT,adj,toLift,way;
function network(){const id=new Map();XY=[];HT=[];adj=[];
  const node=q=>{const k=q[0].toFixed(3)+','+q[1].toFixed(3);let i=id.get(k);if(i===undefined){i=XY.length;id.set(k,i);XY.push([+q[0],+q[1]]);HT.push(hAt(q[0],q[1]));adj.push([])}return i};
  const add=(a,b,o)=>{const e=adj[a].find(x=>x.to===b&&x.k===o.k);if(!e)adj[a].push({to:b,...o})};
  const ends=[];
  for(const p of D.pistes){if(p.d==='freeride')continue;const pts=[p.p[0]];for(let i=1;i<p.p.length;i++){const a=p.p[i-1],b=p.p[i],k=Math.max(1,Math.ceil(dist(a,b)/20));for(let j=1;j<k;j++)pts.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);pts.push(b)}
    const n=pts.map(node);let len=0;for(let i=1;i<n.length;i++)len+=dist(XY[n[i-1]],XY[n[i]]);const drop=HT[n[0]]-HT[n[n.length-1]],one=Math.abs(drop)/(len||1)>.035;
    for(let i=1;i<n.length;i++){const a=n[i-1],b=n[i],l=dist(XY[a],XY[b]);if(a===b)continue;const o={k:'p',len:l,d:p.d,g:p.g};if(!one||drop>0)add(a,b,o);if(!one||drop<0)add(b,a,o)}ends.push(n[0],n[n.length-1])}
  const N0=XY.length,near=(q,r,no)=>{const o=[];for(let i=0;i<N0;i++){if(i===no)continue;const d=dist(XY[i],q);if(d<r)o.push([d,i])}return o.sort((a,b)=>a[0]-b[0])};
  // small gaps in the map: short walk links
  for(const e of new Set(ends)){let c=0;for(const[d,i]of near(XY[e],45,e)){if(adj[e].some(x=>x.to===i)||adj[i].some(x=>x.to===e))continue;add(e,i,{k:'w',len:d});add(i,e,{k:'w',len:d});if(++c>1)break}}
  D.lifts.forEach((L,i)=>{const a=XY.length;XY.push(L.p[0].slice(0,2),L.p[1].slice(0,2));HT.push(L.p[0][2],L.p[1][2]);adj.push([],[]);L.a0=a;L.b0=a+1;const l=dist(L.p[0],L.p[1]),v={gondola:5,cable_car:7,chair_lift:3.6}[L.a]||2.5;add(a,a+1,{k:'l',len:l,li:i,t:l/v+120});if(L.a==='gondola'||L.a==='cable_car')add(a+1,a,{k:'l',len:l,li:i,t:l/v+120,dn:1});
    for(const s of[a,a+1]){let c=0;for(const[d,j]of near(XY[s],170)){add(s,j,{k:'w',len:d});add(j,s,{k:'w',len:d});if(++c>5)break}}});
  const st=[];for(const L of D.lifts)st.push(L.a0,L.b0);for(const a of st)for(const b of st)if(a<b&&dist(XY[a],XY[b])<220){const l=dist(XY[a],XY[b]);add(a,b,{k:'w',len:l});add(b,a,{k:'w',len:l})}
  for(const s of D.stops){s.i=XY.length;XY.push(s.p);HT.push(hAt(...s.p));adj.push([]);let c=0;const l=near(s.p,600).slice(0,3).concat(st.map(i=>[dist(XY[i],s.p),i]).filter(q=>q[0]<400));for(const[d,j]of l){add(s.i,j,{k:'w',len:d});add(j,s.i,{k:'w',len:d})}}
  // nearest lift reachable by piste from every node, for signposts
  const rev=XY.map(()=>[]);adj.forEach((l,a)=>l.forEach(e=>{if(e.k==='p'||(e.k==='w'&&e.len<175))rev[e.to].push([a,e.k==='p'?e.len:e.len*4,e])}));
  toLift=new Array(XY.length).fill(-1);way=new Array(XY.length);const H=new Heap(),ds=new Float64Array(XY.length).fill(1e18);D.lifts.forEach((L,i)=>{ds[L.a0]=0;toLift[L.a0]=i;H.push(0,L.a0)});while(H.n){const[c,u]=H.pop();if(c>ds[u])continue;for(const[v,l,e]of rev[u])if(c+l<ds[v]&&!D.lifts.some(L=>L.b0===v)){ds[v]=c+l;toLift[v]=toLift[u];way[v]=e;H.push(c+l,v)}}}
class Heap{constructor(){this.a=[]}get n(){return this.a.length}push(c,v){const a=this.a;a.push([c,v]);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}pop(){const a=this.a,r=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i,c=2*i+1;if(c<a.length&&a[c][0]<a[m][0])m=c;c++;if(c<a.length&&a[c][0]<a[m][0])m=c;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m}}return r}}
const pen=d=>d==='intermediate'?(level>1?1:8):d==='advanced'?(level>2?1:level>1?14:60):d==='unknown'?3:1;
const secs=(e,a)=>e.k==='l'?e.t:e.k==='w'?e.len/1:e.len/5+Math.max(0,HT[e.to]-HT[a])*8;
function search(from){const c=new Float64Array(XY.length).fill(1e18),prev=new Array(XY.length),H=new Heap();for(const[i,x]of from){c[i]=x;H.push(x,i)}
  while(H.n){const[q,u]=H.pop();if(q>c[u])continue;for(const e of adj[u]){if(e.k==='p'&&HT[e.to]-HT[u]>Math.max(2.5,e.len*.12))continue;const w=q+(e.dn?1800:0)+secs(e,u)*(e.k==='p'?pen(e.d):e.k==='w'?(e.len>40?6:2.2):1);if(w<c[e.to]){c[e.to]=w;prev[e.to]=[u,e];H.push(w,e.to)}}}return{c,prev}}
function trace(s,t){const o=[];let u=t;while(s.prev[u]){const[a,e]=s.prev[u];o.push([a,e]);u=a}return o.reverse()}
function startNodes(){const q=pos.p;if(onLift>=0)return[[D.lifts[onLift].b0,0]];const o=[];for(let i=0;i<XY.length;i++){const d=dist(XY[i],q);if(d<700)o.push([d,i])}o.sort((a,b)=>a[0]-b[0]);if(!o.length)return[];const m=o[0][0];
  return o.filter(x=>x[0]<=m+35).slice(0,8).map(([d,i])=>{let x=d*(d>40?6:2.2);if(pos.v>1.5&&d>8&&Math.abs(norm(brg(q,XY[i])-pos.h))>1.9)x+=60;return[i,x]})}

// ---------- route + instructions ----------
let route=null,dest=null;
const gname=(g,d)=>{const x=D.groups[g];if(!x)return'';return x.r||x.n};
const tag=(g,d)=>{const x=g>=0?D.groups[g]:null,t=x?(x.r||x.n):'';return t?`<span class="tag" style="background:${COL[d]}">${esc(t)}</span> `:''};
// bearing 45 m down a branch, and where it ends up
function branch(a,e){let u=a,x=e,l=0;const seen=new Set([a]);while(x&&l<45){l+=x.len;u=x.to;seen.add(u);x=adj[u].find(y=>y.k==='p'&&y.g===e.g&&!seen.has(y.to))||adj[u].find(y=>y.k==='p'&&!seen.has(y.to))}return{b:brg(XY[a],XY[u]),end:u,seen}}
const differs=(x,m,e)=>x.end!==m.end&&Math.abs(norm(x.b-m.b))>=.21&&(toLift[x.end]!==toLift[m.end]||x.e.d!==e.d||(x.e.g>=0&&e.g>=0&&x.e.g!==e.g));
function forkAt(a,from){const outs=adj[a].filter(e=>e.k==='p'&&e.to!==from&&HT[e.to]-HT[a]<3);if(outs.length<2)return null;const br=outs.map(e=>({e,...branch(a,e)}));
  // drop twins that run together
  const o=[];for(const b of br)if(!o.some(c=>Math.abs(norm(c.b-b.b))<.21||c.end===b.end))o.push(b);return o.length>1?o:null}
function makeRoute(t){const s=search(startNodes()),p=trace(s,t.i);if(!p.length&&dist(XY[t.i],pos.p)>40)return null;let pk0='';const pts=[pos.p.slice()],cum=[0],legs=[0],man=[];let sec=0,hard=0;const rank={intermediate:1,advanced:2};
  const first=p.length?p[0][0]:t.i;const push=(q,leg)=>{const l=dist(pts[pts.length-1],q);if(l<.5&&pts.length>1){return}cum.push(cum[cum.length-1]+l);pts.push(q);legs.push(leg)};push(XY[first],onLift>=0?'l'+onLift:'w');if(onLift>=0){pk0='l';sec+=cum[cum.length-1]/3.6}
  let pg=null,pk=pk0,had=false,lifted=!!pk0,red=0;
  for(let i=0;i<p.length;i++){const[a,e]=p[i],at=cum[cum.length-1],prev=i?p[i-1][0]:-1;sec+=secs(e,a);
    if(e.k==='p'){hard=Math.max(hard,rank[e.d]||0);if(e.d==='intermediate'||e.d==='advanced')red+=e.len;
      const mine=branch(a,e);let b=null,k=i-1,l=0;if(had){while(k>0&&l<30&&p[k][1].k!=='l'){l+=p[k][1].len;k--}if(k>=0)b=brg(XY[p[k][0]],XY[a])}
      const inn=b===null?mine.b:b,turn=norm(mine.b-inn),f=had?forkAt(a,prev):null;let sd=0,isFork=false;
      // sides are judged from the rider's incoming direction, never branch against branch
      if(f){const al=f.filter(x=>differs(x,mine,e)&&!p.slice(i+1,i+9).some(q=>x.seen.has(q[0])&&q[0]!==a));if(al.length){isFork=true;const n=al.map(x=>norm(mine.b-inn)-norm(x.b-inn));sd=n.every(x=>x<0)?-1:n.every(x=>x>0)?1:0}}
      if(!had)man.push({s:at,a:lifted?turn:0,txt:lifted?'Выходи на трассу':'На трассу',g:e.g,d:e.d});
      else if(isFork||(e.g!==pg&&e.g>=0&&Math.abs(turn)>.7)){const big=Math.abs(turn)>1&&(!isFork||Math.sign(turn)===sd);man.push({s:at,a:isFork&&!big?sd*.7:turn,txt:big?(turn<0?'Поверни налево':'Поверни направо'):isFork?(sd<0?'Держись левее':sd>0?'Держись правее':'Прямо'):(turn<0?'Плавно налево':'Плавно направо'),g:e.g,d:e.d,node:a,h:inn,from:prev})}
      pg=e.g;had=true}
    if(e.k==='l'){had=false;lifted=true}
    if(e.k==='l'&&pk!=='l'){const L=D.lifts[e.li];man.push({s:at,lift:e.li,txt:e.dn?'Вниз на гондоле':'Садись на подъёмник',lab:L.full})}
    pk=e.k;push(XY[e.to],e.k==='l'?'l'+e.li:e.k)}
  const L=cum[cum.length-1];man.push({s:L,end:1,txt:'Приехали',lab:t.lab});
  for(let i=man.length-2;i>=0;i--)if(man[i+1].lift!==undefined&&man[i].lift===undefined&&man[i+1].s-man[i].s<90&&/На трассу|Выходи/.test(man[i].txt))man.splice(i,1);
  // merge instructions closer than 25 m
  const m=[];for(const x of man){const q=m[m.length-1];if(q&&x.s-q.s<25&&!x.end&&!q.lift&&q.lift!==0&&x.lift===undefined)m[m.length-1]=x.node?{...x,s:q.s}:q;else m.push(x)}
  return{pts,cum,legs,man:m,L,sec,hard,red,s:0,off:0,said:{}}}
function drawRoute(){for(const c of[...routeG.children]){routeG.remove(c);c.geometry.dispose()}if(!route)return;const seg=[];let c=null;for(let i=1;i<route.pts.length;i++){const l=String(route.legs[i])[0]==='l';if(l){c=null;continue}if(!c){c=[route.pts[i-1]];seg.push(c)}c.push(route.pts[i])}const z=seg.filter(x=>x.length>1);
  routeG.add(new THREE.Mesh(ribbon(z,.02,.004),new THREE.MeshBasicMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-5})),new THREE.Mesh(ribbon(z,.013,.0055),new THREE.MeshBasicMaterial({color:0xff8a1f,polygonOffset:true,polygonOffsetFactor:-8})));
  for(let i=1;i<route.pts.length;i++)if(String(route.legs[i])[0]==='l'){const a=V(...route.pts[i-1],.014),b=V(...route.pts[i],.014);routeG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0xff8a1f,depthTest:false})))}}
const sayDest=t=>t.li>=0?sayL(t.li,'Едем к подъёмнику'):['Едем.',de(t.lab.split(',').pop())];
function go(t){dest=t;store.set('dest',JSON.stringify({r:resort,l:t.lab,t:Date.now()}));route=makeRoute(t);drawRoute();if(route)speak(sayDest(t));tick(true)}

// ---------- position ----------
const pos={p:null,h:0,v:0,acc:0};let onLift=-1,hist=[],compass=null,mode='',offN=0;
const BOX={flums:[2735,2747,1209,1221],lenz:[2756,2769,1174,1186]},NM={flums:'Flumserberg',lenz:'Lenzerheide'},inBox=(k,p)=>p[0]>BOX[k][0]+.05&&p[0]<BOX[k][1]-.05&&p[1]>BOX[k][2]+.05&&p[1]<BOX[k][3]-.05;
let raw=null,lastT=0,odd=0,busy=false,away=false,stats={glitch:0,reroute:0};
function fix(E,N,acc,v,h){const q=[E,N],now=performance.now();if(!isFinite(E+N))return;raw=[E,N,acc,v,h];if(busy)return;
  // arrived at the other resort: load it by itself
  if(!inBox(resort,q)){const far=k=>dist(q,[(BOX[k][0]+BOX[k][1])/2,(BOX[k][2]+BOX[k][3])/2]),k=Object.keys(BOX).find(k=>inBox(k,q))||(away?null:Object.keys(BOX).sort((a,b)=>far(a)-far(b))[0]);if(k&&k!==resort&&mode==='gps'){busy=true;resort=k;store.set('resort',k);load(k).then(()=>{busy=false;away=!inBox(k,raw);fix(...raw);resume();weather()},()=>{busy=false});return}}
  const gap=(now-lastT)/1000;
  if(pos.p&&inBox(resort,q)&&!away){if(acc>120&&gap<30){return}
    // a single wild jump is a GPS glitch, three in a row or a long pause are real
    if(dist(q,pos.p)>60+acc+gap*35&&++odd<4){stats.glitch++;return}if(gap>12||odd>3){hist=[];if(route)route.off=9}if(odd>3)pos.p=q}
  odd=0;lastT=now;if(!pos.p||away||dist(q,pos.p)>300){pos.p=q;hist=[];if(route)route.off=9}
  away=!inBox(resort,q);if(away){pos.p=q;pos.v=0;meG.visible=false;tick();return}
  const a=acc>25?.35:.7;pos.p=[pos.p[0]+(E-pos.p[0])*a,pos.p[1]+(N-pos.p[1])*a];pos.acc=acc;hist.push([...pos.p,now]);while(hist.length>2&&now-hist[0][2]>9000)hist.shift();
  const f=hist.find(x=>dist(x,pos.p)<Math.max(14,acc*.8))||hist[0],i=Math.max(0,hist.indexOf(f)-1),d=dist(hist[i],pos.p),dt=(now-hist[i][2])/1000;pos.v=v!=null&&v>=0?v:dt>0?d/dt:0;
  if(h!=null&&h>=0&&pos.v>1.2)pos.h=h*Math.PI/180;else if(d>Math.max(8,acc*.6))pos.h=brg(hist[i],pos.p);
  // on a lift? close to its line and moving along it uphill
  onLift=findLift(acc);
  meG.visible=true;tick()}
// Ropes often run side by side, so a lift counts only if we boarded it at its base, or followed its line for a long while
let cand=-1,candN=0,lock=-1;
const along=(l,q)=>{const a=l.p[0],b=l.p[1],x=b[0]-a[0],y=b[1]-a[1],t=((q[0]-a[0])*x+(q[1]-a[1])*y)/(x*x+y*y);return{t,o:dist(q,[a[0]+x*t,a[1]+y*t]),l:dist(a,b)}};
function findLift(acc){const lim=Math.max(20,acc*1.3);
  if(lock>=0){const z=along(D.lifts[lock],pos.p);if(z.t<.975&&z.t>-.02&&z.o<lim+25)return lock;lock=-1;cand=-1;candN=0;return-1}
  if(hist.length<4||dist(hist[0],pos.p)<Math.max(16,acc))return-1;const h=brg(hist[0],pos.p),up=hAt(...pos.p)-hAt(hist[0][0],hist[0][1]);if(up<1){cand=-1;candN=0;return-1}
  let best=-1,bs=1e9,bz=null;D.lifts.forEach((l,k)=>{const z=along(l,pos.p);if(z.t<0||z.t>.97||z.o>lim||Math.abs(norm(h-brg(l.p[0],l.p[1])))>.35)return;const planned=route&&route.legs.some((g,n)=>g==='l'+k&&Math.abs(route.cum[n]-route.s)<z.l+200);const c=z.o-(planned?25:0);if(c<bs){bs=c;best=k;bz=z}});
  if(best<0){cand=-1;candN=0;return-1}candN=best===cand?candN+1:1;cand=best;if(bz.t*bz.l<220&&candN>3||candN>25){lock=best;return best}return-1}
function locate(){let best=1e9,bi=0,s=route.s;const lo=route.off>3?0:s-60,hi=route.off>3?1e9:s+Math.max(350,pos.v*20);for(let i=1;i<route.pts.length;i++){if(route.cum[i]<lo||route.cum[i-1]>hi)continue;const a=route.pts[i-1],b=route.pts[i],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((pos.p[0]-a[0])*x+(pos.p[1]-a[1])*y)/(x*x+y*y||1))),o=dist(pos.p,[a[0]+x*t,a[1]+y*t]);if(o<best){best=o;bi=route.cum[i-1]+(route.cum[i]-route.cum[i-1])*t}}return[best,bi]}

// ---------- HUD ----------
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V4M5 11l7-7 7 7"/></svg>',LIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7 22 3M12 5v5M5 10h14v9H5zM5 14.500h14"/></svg>',FLAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4h12l-3 4 3 4H6"/></svg>';
const m10=d=>d>=1000?(d/1000).toFixed(1)+' км':Math.max(0,Math.round(d/10)*10)+' м',mins=s=>s<60?'1 мин':Math.round(s/60)+' мин';
let icon='';function setIcon(h,a=0){const k=h+a.toFixed(1);if(k===icon)return;icon=k;$('ic').innerHTML=h;if(h===ARROW)$('ic').firstChild.style.transform=`rotate(${deg(a)}deg)`}
function card(ic,a,big,t,s){setIcon(ic,a);$('md').textContent=big;$('mt').innerHTML=t;$('ms').innerHTML=s||''}
// ---------- voice: recorded clips, German names in German; the phone's own voice only as a spare ----------
const ONES='ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' '),TENS=',,двадцать,тридцать,сорок,пятьдесят,шестьдесят,семьдесят,восемьдесят,девяносто'.split(','),LET={a:'а',b:'бэ',c:'цэ',d:'дэ',e:'е',f:'эф',g:'гэ',h:'аш'};
const num=n=>n<20?ONES[n]:n<100?TENS[n/10|0]+(n%10?' '+ONES[n%10]:''):n<200?'сто'+(n%100?' '+num(n%100):''):String(n);
const code=t=>{let m=/^(\d+)([a-h]?)$/i.exec(t);if(m)return num(+m[1])+(m[2]?' '+LET[m[2].toLowerCase()]:'');m=/^([a-h])(\d*)$/i.exec(t);return m?LET[m[1].toLowerCase()]+(m[2]?' '+num(+m[2]):''):null};
const de=t=>({de:t.replace(/\s*[\/;].*$/,'').replace(/\s*\(.*?\)/g,'').trim()});
const sayP=(g,d,pre='')=>{const n=g>=0?gname(g):'',c=n&&code(n),o=!n?[DN[d]+'.']:c?[DN[d]+' '+c+'.']:[DN[d],de(n)];return pre?[pre+',',...o]:o};
const sayL=(i,pre)=>{const n=D.lifts[i].lab,c=code(n);return c?[pre+' '+c+'.']:[pre,de(n)]};
let ac=null,src=null,talk=0,tagEl=null;const bufs={},vkey=x=>typeof x==='string'?'ru|'+x:'de|'+x.de;
// called inside a tap: phones allow sound only then. "playback" also speaks with the ring switch on silent
function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{if(!ac||ac.state==='closed')ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{});const b=ac.createBufferSource();b.buffer=ac.createBuffer(1,1,24000);b.connect(ac.destination);b.start()}catch(e){}
  try{if(!tagEl){tagEl=new Audio();tagEl.setAttribute('playsinline','');tagEl.src=wavUrl(new Float32Array(600));const p=tagEl.play();p&&p.catch(()=>{})}}catch(e){}}
// a permission window, a call or a locked screen pauses the sound: every next tap and every return wakes it
let woke=false;for(const t of['touchend','click'])document.addEventListener(t,()=>{if(voice&&mode&&(!ac||ac.state!=='running'))unlock()},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac&&ac.state!=='running')ac.resume().catch(()=>{})});
function hush(){talk++;if(src){try{src.onended=null;src.stop()}catch(e){}src=null}try{tagEl&&tagEl.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
let busyTill=0;const nap=t=>new Promise(k=>setTimeout(k,t));
// clips are IMA ADPCM and unpacked right here, so no phone codec can refuse them
const IX=[-1,-1,-1,-1,2,4,6,8],ST=[7];{const t='8 9 10 11 12 13 14 16 17 19 21 23 25 28 31 34 37 41 45 50 55 60 66 73 80 88 97 107 118 130 143 157 173 190 209 230 253 279 307 337 371 408 449 494 544 598 658 724 796 876 963 1060 1166 1282 1411 1552 1707 1878 2066 2272 2499 2749 3024 3327 3660 4026 4428 4871 5358 5894 6484 7132 7845 8630 9493 10442 11487 12635 13899 15289 16818 18500 20350 22385 24623 27086 29794 32767';ST.push(...t.split(' ').map(Number))}
function unpack(b){const a=atob(b),n=a.length/1024|0,o=new Float32Array(n*2041);let w=0;for(let k=0;k<n;k++){let q=k*1024,p=a.charCodeAt(q)|a.charCodeAt(q+1)<<8,x=a.charCodeAt(q+2);if(p>32767)p-=65536;o[w++]=p/32768;for(let i=4;i<1024;i++){const c=a.charCodeAt(q+i);for(const v of[c&15,c>>4]){const s=ST[x];let d=s>>3;if(v&1)d+=s>>2;if(v&2)d+=s>>1;if(v&4)d+=s;p=Math.max(-32768,Math.min(32767,v&8?p-d:p+d));x=Math.max(0,Math.min(88,x+IX[v&7]));o[w++]=p/32768}}}return o}
function wavUrl(f){const b=new DataView(new ArrayBuffer(44+f.length*2)),T=(o,t)=>{for(let i=0;i<t.length;i++)b.setUint8(o+i,t.charCodeAt(i))};T(0,'RIFF');b.setUint32(4,36+f.length*2,true);T(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,24000,true);b.setUint32(28,48000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);T(36,'data');b.setUint32(40,f.length*2,true);for(let i=0;i<f.length;i++)b.setInt16(44+i*2,f[i]*32767,true);return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))}
async function clip(x){const k=vkey(x);if(bufs[k])return bufs[k];for(let i=0;i<25&&!window.VOICE;i++)await nap(200);const b=window.VOICE&&window.VOICE[k];return b?bufs[k]=unpack(b):null}
// true when the sound really went out
async function play(f){if(ac&&ac.state!=='running')await Promise.race([ac.resume().catch(()=>{}),nap(400)]);const ms=f.length/24+350;
  if(ac&&ac.state==='running'){const b=ac.createBuffer(1,f.length,24000);b.getChannelData(0).set(f);await new Promise(ok=>{src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.onended=ok;src.start();setTimeout(ok,ms)});return true}
  try{const u=wavUrl(f);tagEl=tagEl||new Audio();tagEl.src=u;await tagEl.play();await new Promise(ok=>{tagEl.onended=ok;setTimeout(ok,ms)});URL.revokeObjectURL(u);return true}catch(e){return false}}
let sound='';
function synth(x){return new Promise(ok=>{try{const g=typeof x!=='string',u=new SpeechSynthesisUtterance(g?x.de:x),L=g?'de':'ru',v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith(L)),q=v.find(v=>/premium|enhanced|siri/i.test(v.name+v.voiceURI))||v.find(v=>/Anna|Milena|Katya/.test(v.name))||v[0];u.lang=g?'de-DE':'ru-RU';if(q)u.voice=q;u.onend=u.onerror=ok;speechSynthesis.speak(u);setTimeout(ok,6000)}catch(e){ok()}})}
// soft messages wait for silence and are dropped when something is being said
async function speak(list,soft){if(!voice)return;list=[].concat(list).filter(Boolean);window.__said&&window.__said.push(list.map(x=>typeof x==='string'?x:x.de).join(' '));window.__segs&&list.forEach(x=>window.__segs.add(vkey(x)));if(soft&&performance.now()<busyTill)return;hush();const id=talk;busyTill=performance.now()+list.length*1500;
  for(const x of list){const b=await clip(x);if(id!==talk)return;if(b){const ok=await play(b);sound=ok?'ok':'blocked';if(!ok&&id===talk){busyTill=0;return}}else await synth(x);if(id!==talk)return;src=null;if(typeof x!=='string'||/\.$/.test(x))await nap(90)}if(id===talk)busyTill=0}
const liftGo=i=>{const L=D.lifts[i];return L?L.lab:''};
let forkKey='';function showFork(list,d){const key=list?list.map(x=>x.html).join():'';if(key===forkKey)return;forkKey=key;for(const c of[...forkG.children]){forkG.remove(c);c.material.map.dispose()}$('fork').style.display=list?'flex':'none';if(list)forkTop();$('fork').innerHTML=list?list.map(x=>`<div class="glass">${x.html}</div>`).join(''):'';
  if(list)for(const x of list){const s=sign(x.sign,COL[x.d],'#fff',.042);const q=XY[x.end];s.position.copy(V(q[0],q[1],.006));forkG.add(s)}}
const side=(b,all,h)=>{const o=all.map(x=>norm(x.b-h)).sort((p,q)=>p-q),k=o.indexOf(norm(b.b-h));return k===0?'Левее':k===o.length-1?'Правее':'Прямо'},ROT={Левее:-45,Прямо:0,Правее:45};
// the whole way down from here to the lift it ends at
function toBottom(b){let u=b.end,l=45,red=0,bk=0;for(let n=0;n<4000&&way[u];n++){const e=way[u];l+=e.len;if(e.k==='p'){if(e.d==='intermediate')red+=e.len;if(e.d==='advanced')bk+=e.len}u=e.to}return{l,red:b.e.d==='intermediate'||b.e.d==='advanced'?0:red,bk:b.e.d==='advanced'?0:bk,lift:toLift[b.end]}}
function describe(f,h){return f.sort((a,b)=>norm(a.b-h)-norm(b.b-h)).slice(0,3).map(b=>{const w=toBottom(b),sd=side(b,f,h),l=w.lift;return{d:b.e.d,end:b.end,sd,b,w,sign:(gname(b.e.g)||DN[b.e.d])+(l>=0?' → '+D.lifts[l].lab:''),html:`<div class="op f" style="--c:${COL[b.e.d]}"><b><svg viewBox="0 0 24 24" style="transform:rotate(${ROT[sd]}deg)"><path d="M12 21V4M5 11l7-7 7 7"/></svg>${sd}</b><p>${tag(b.e.g,b.e.d)}${DN[b.e.d]}</p>${l>=0?`<small class="n">${m10(w.l)} до подъёмника ${esc(D.lifts[l].lab)}</small>`:''}${w.bk>40?`<small class="w">ниже есть чёрная</small>`:w.red>40?`<small class="w">ниже красная ${m10(w.red)}</small>`:''}</div>`}})}
// a fork matters only if the ways differ: colour, number, or the lift they end at
const optKey=b=>{const w=toBottom(b);return b.e.d+'|'+(w.red>40)+'|'+(w.bk>40)},matters=f=>{if(new Set(f.map(optKey)).size>1)return true;const n=f.map(b=>gname(b.e.g));if(n.every(Boolean)&&new Set(n).size>1)return true;const l=f.map(b=>toLift[b.end]);return l.some((x,i)=>i&&x!==l[0]&&x>=0&&l[0]>=0&&dist(D.lifts[x].p[0],D.lifts[l[0]].p[0])>260)};
const sayOpt=z=>z.flatMap(x=>[...sayP(x.b.e.g,x.b.e.d,x.sd),...(z.some(y=>y!==x&&y.d===x.d&&(gname(y.b.e.g)===gname(x.b.e.g)||!gname(y.b.e.g)||!gname(x.b.e.g))&&y.w.lift!==x.w.lift)&&x.w.lift>=0?sayL(x.w.lift,'К подъёмнику'):[]),x.w.bk>40?'Ниже есть чёрная.':x.w.red>40?'Ниже есть красная.':null]);
// from the top of a lift: every full descent, one per lift it ends at, easiest first
const topC={};function fromTop(i){const key=resort+i;if(topC[key])return topC[key];const L=D.lifts[i],h=brg(L.p[0],L.p[1]),c=new Float64Array(XY.length).fill(1e18),prev=new Array(XY.length),H=new Heap();c[L.b0]=0;H.push(0,L.b0);
  const K={intermediate:3,advanced:9,unknown:1.5};while(H.n){const[q,u]=H.pop();if(q>c[u])continue;for(const e of adj[u]){if(e.k==='l'||(e.k==='w'&&e.len>=175)||(e.k==='p'&&HT[e.to]-HT[u]>Math.max(2.5,e.len*.12)))continue;const w=q+(e.k==='w'?e.len*6:e.len*(K[e.d]||1));if(w<c[e.to]){c[e.to]=w;prev[e.to]=[u,e];H.push(w,e.to)}}}
  const o=[];D.lifts.forEach((T,n)=>{if(c[T.a0]>1e17||HT[L.b0]-HT[T.a0]<60)return;const p=trace({prev},T.a0);let l=0,red=0,bk=0,pt=null;const by={};for(const[a,e]of p){if(e.k!=='p')continue;l+=e.len;if(e.d==='intermediate')red+=e.len;if(e.d==='advanced')bk+=e.len;const g=e.g+'|'+e.d;by[g]=(by[g]||0)+e.len;if(!pt&&dist(XY[e.to],XY[L.b0])>90)pt=e.to}if(l<150||!pt)return;
    const m=Object.entries(by).sort((x,y)=>y[1]-x[1])[0][0].split('|');o.push({n,T,l,red,bk,g:+m[0],d:m[1],end:pt,h:bk>40?2:red>40?1:0})});
  o.sort((a,b)=>(b.n===i)-(a.n===i)||a.h-b.h||b.l-a.l);const z=[];for(const x of o)if(!z.some(y=>dist(XY[x.T.a0],XY[y.T.a0])<260||(y.g===x.g&&y.h<=x.h&&y.end===x.end)))z.push(x);
  return topC[key]=z.slice(0,3).sort((a,b)=>a.h-b.h).map(x=>{const note=x.h===2&&x.d!=='advanced'?['есть чёрная '+m10(x.bk),'Ниже есть чёрная.']:x.h===1&&x.d!=='intermediate'?['есть красная '+m10(x.red),'Ниже есть красная.']:x.h===0?['вся синяя',null]:['',null];
    return{d:x.d,end:x.end,x,sign:(gname(x.g)||DN[x.d])+' → '+x.T.lab,say:[...sayP(x.g,x.d),...sayL(x.n,'К подъёмнику'),note[1]],html:`<div class="op" style="--c:${COL[x.d]}"><p style="margin:0">${tag(x.g,x.d)}${DN[x.d]}</p><b style="font-size:16px;margin-top:4px"><svg viewBox="0 0 24 24" style="transform:rotate(${deg(norm(brg(XY[L.b0],XY[x.end])-h))}deg)"><path d="M12 21V4M5 11l7-7 7 7"/></svg>${m10(x.l)}</b><small class="n">к подъёмнику ${esc(x.T.lab)}</small>${note[0]?`<small class="${x.h&&note[1]?'w':'n'}">${note[0]}</small>`:''}</div>`}})}
function lookAhead(){// no destination: follow the current piste to the next fork
  let u=-1,bd=60;for(let i=0;i<XY.length;i++){const d=dist(XY[i],pos.p);if(d<bd&&adj[i].some(e=>e.k==='p')){bd=d;u=i}}if(u<0)return null;let from=-1,l=0,cur=null;const seen=new Set([u]);
  for(let n=0;n<700;n++){const f=forkAt(u,from);if(f&&(l>12||n===0)){const h=from>=0?brg(XY[from],XY[u]):pos.h;if(matters(f))return{l,f,h,u,cur}}
    const o=adj[u].filter(e=>e.k==='p'&&!seen.has(e.to)&&HT[e.to]-HT[u]<3);if(!o.length)return{l,end:u,cur};const h=from>=0?brg(XY[from],XY[u]):pos.h;o.sort((a,b)=>Math.abs(norm(brg(XY[u],XY[a.to])-h))-Math.abs(norm(brg(XY[u],XY[b.to])-h)));cur=cur||o[0];l+=o[0].len;from=u;u=o[0].to;seen.add(u)}return null}
let lastOpt=['',[0,0]],lastFree='',curG='',curN=0,topKey='';
function tick(){if(!pos.p||!D)return;stat();
  if(away){const b=BOX[resort],k=dist(pos.p,[(b[0]+b[1])/2,(b[2]+b[3])/2])/1000;card(FLAG,0,'Ты ещё не на горе','До '+NM[resort]+' '+Math.round(k)+' км по прямой','Приедешь, и карта включится сама');$('i1').textContent='В пути';showFork(null);return}
  if(dest&&!route){route=makeRoute(dest);drawRoute()}
  if(route){let[o,s]=locate();const lim=Math.max(45,pos.acc*2);if(o>lim)offN++;else{offN=0;route.s=Math.max(s,route.s-60)}route.off=offN;
    if(offN>5&&pos.acc<60){offN=0;stats.reroute++;route=makeRoute(dest);drawRoute();speak('Новый маршрут.');if(!route){card(FLAG,0,'Нет пути','Отсюда не проложить маршрут','Выбери другую цель');return}s=0}
    const left=route.L-route.s;if(left<30){card(FLAG,0,'Приехали',esc(dest.lab));speak('Приехали.');route=null;dest=null;store.set('dest','');drawRoute();showFork(null);stat();$('i1').textContent='Готово';return}
    let done=0;for(let i=1;i<route.cum.length;i++)if(route.cum[i]>route.s){done=i;break}const lg=String(route.legs[done]);
    const t=route.sec*left/route.L;$('i1').textContent=mins(t)+' · '+m10(left);
    let n=route.man.find(m=>m.s>route.s+(m.lift!==undefined?-25:4))||route.man[route.man.length-1];let d=n.s-route.s;
    if(lg[0]==='l'&&n.lift===undefined||lg[0]==='l'&&d>30){const L=D.lifts[+lg.slice(1)];const x=route.man.find(m=>m.s>route.s+4);card(LIFT,0,m10(x.s-route.s)+' до выхода',x.end?'Приедешь: '+esc(x.lab):esc(x.txt)+(x.d?' '+tag(x.g,x.d):''),'Едешь на подъёмнике '+esc(L.lab));if(x.s-route.s<90)once(x,'a',x.d?sayP(x.g,x.d,x.txt):[(x.txt||'Скоро выход')+'.']);showFork(null);return}
    if(n.lift!==undefined){card(LIFT,0,d<25?'Сейчас':m10(d),esc(n.txt)+' '+`<span class="tag" style="background:#ffd166;color:#221600">${esc(D.lifts[n.lift].lab)}</span>`,'');if(d<160)once(n,'a',sayL(n.lift,'Впереди подъёмник'));showFork(null);return}
    if(n.end){card(FLAG,0,m10(d),'Финиш: '+esc(dest.lab));showFork(null);return}
    card(ARROW,n.a,d<20?'Сейчас':m10(d),esc(n.txt)+' '+tag(n.g,n.d),(D.groups[n.g]&&D.groups[n.g].r?esc(D.groups[n.g].n)+' · ':'')+DN[n.d]);
    if(d<170&&d>60)once(n,'a',[`Через ${num(Math.round(d/10)*10)} метров.`,...sayP(n.g,n.d,n.txt)]);if(d<=45)once(n,'b',sayP(n.g,n.d,n.txt));
    if(n.node!==undefined&&d<220){const f=forkAt(n.node,n.from);if(f)showFork(describe(f,n.h));else showFork(null)}else showFork(null);return}
  $('i1').textContent=Math.round(pos.v*3.6)+' км/ч';
  if(onLift>=0){const L=D.lifts[onLift],z=along(L,pos.p),left=(1-z.t)*z.l,o=fromTop(onLift);card(LIFT,0,m10(left)+' до верха',(code(L.lab)?'Подъёмник ':'')+esc(L.lab),o.length?'Наверху можно спуститься так:':'');showFork(o.length?o:null);curG='';if(left<220&&topKey!=='t'+onLift&&o.length){topKey='t'+onLift;speak(['Наверху.',...o.flatMap(x=>x.say)])}return}
  const ni=D.lifts.findIndex(L=>dist(L.p[0],pos.p)<70);if(ni>=0&&pos.v<2){const o=fromTop(ni);card(LIFT,0,(code(D.lifts[ni].lab)?'Подъёмник ':'')+D.lifts[ni].lab,'Ты у нижней станции',o.length?'Сверху ведут:':'');showFork(o.length?o:null);topKey='';return}
  const a=lookAhead();if(!a){card(ARROW,0,'Ты не на трассе','Трасса появится, как только ты на неё выедешь');showFork(null);curG='';return}
  // the piste under the board, recognised by itself; said once when it changes
  if(a.cur&&pos.v>2.2){const g=a.cur.g+'|'+a.cur.d;if(g===curG)curN++;else{curG=g;curN=0}if(curN===4&&said!==g){said=g;speak(sayP(a.cur.g,a.cur.d,'Ты на трассе'),1)}}
  const on=a.cur?tag(a.cur.g,a.cur.d)+DN[a.cur.d]:'';
  if(a.f){const z=describe(a.f,a.h);card(ARROW,0,a.l<20?'Развилка':'Развилка через '+m10(a.l),on?'Ты на '+on:'');showFork(a.l<Math.max(230,pos.v*25)?z:null);const k=z.map(x=>x.sign).join();if(pos.v>1.2&&a.l<Math.max(130,pos.v*14)&&lastFree!=='f'+a.u&&!(k===lastOpt[0]&&dist(pos.p,lastOpt[1])<150)){lastFree='f'+a.u;lastOpt=[k,pos.p.slice()];speak(['Развилка.',...sayOpt(z)])}}
  else{const l=toLift[a.end];card(ARROW,0,m10(a.l)+' до конца',on?'Ты на '+on:'',l>=0?'Внизу подъёмник '+esc(D.lifts[l].lab):'');if(l>=0&&pos.v>2.2&&a.l<200&&lastFree!=='e'+l){lastFree='e'+l;speak(sayL(l,'Внизу подъёмник'),1)}showFork(null)}}
let said='';
function once(n,k,t){const q=n.s.toFixed(0)+k;if(route.said[q])return;route.said[q]=1;speak(t)}

// ---------- destinations ----------
function openDest(){if(!pos.p||busy)return;if(away){$('dl').innerHTML='<p>Ты ещё не на склоне. Список появится, когда приедешь.</p>';$('dest').classList.add('on');return}document.querySelectorAll('#lv button').forEach(b=>b.classList.toggle('on',+b.dataset.l===level));const sn=startNodes();if(!sn.length){$('dl').innerHTML='<p>Отсюда до трасс слишком далеко. На курорте здесь появится список.</p>';$('dest').classList.add('on');return}
  const s=search(sn),row=(t,k)=>{if(s.c[t.i]>1e17)return null;const p=trace(s,t.i);let sec=0,h=0,lift=0,rd=0;for(const[a,e]of p){sec+=secs(e,a);if(e.k==='l')lift++;if(e.k==='p'&&e.d!=='easy'&&e.d!=='novice')rd+=e.len;if(e.k==='p')h=Math.max(h,e.d==='advanced'?2:e.d==='intermediate'?1:0)}return{t,sec,h,lift,k,rd}};
  const ls=D.lifts.map(L=>row({i:L.a0,lab:L.full,li:D.lifts.indexOf(L)},'l')).filter(Boolean).sort((a,b)=>a.sec-b.sec),st=D.stops.map(x=>row({i:x.i,lab:x.n},'s')).filter(Boolean).sort((a,b)=>a.sec-b.sec),all=[...st,...ls];
  const html=(r,i)=>`<button class="d" data-i="${i}"><i style="background:${['#2f7dff','#ff3b3b','#000;box-shadow:0 0 0 1.5px #fff'][r.h]}"></i><div><b>${esc(r.t.lab)}</b><span>${['по синим','красная: '+m10(r.rd),'есть чёрная'][r.h]}${r.lift?' · подъёмников: '+r.lift:''}</span></div><em>${mins(r.sec)}</em></button>`;
  $('dl').innerHTML='<div class="h">К подъёмнику</div>'+ls.map((r,i)=>html(r,i+st.length)).join('')+'<div class="h">Домой: поезд, автобус, гондола</div>'+st.map(html).join('');
  $('dl').querySelectorAll('.d').forEach(b=>b.onclick=()=>{$('dest').classList.remove('on');if(sim){sim.stage=5;sim.path=null;simGo(all[b.dataset.i].t)}else go(all[b.dataset.i].t)});$('dest').classList.add('on')}
$('to').onclick=()=>mode==='wait'?startGps():openDest();
const isOn=i=>$(i).classList.contains('on'),shut=i=>$(i).classList.remove('on');
function stopRoute(){dest=null;route=null;offN=0;store.set('dest','');drawRoute();showFork(null);hush();tick()}
function endDemo(){sim=null;mode='';hush();route=null;dest=null;drawRoute();showFork(null);cap('');pos.p=null;hist=[];away=false;onLift=lock=-1;meG.visible=false;home()}
function home(){if(mode==='wait'){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;mode='';gps='';0}stat();$('resume').style.display=mode==='gps'?'':'none';$('gps').style.display=mode==='gps'?'none':'';$('start').classList.add('on')}
// one way back from everywhere: sheet, then route, then demo, then the start screen
function back(){if(isOn('wx'))shut('wx');else if(isOn('dest'))shut('dest');else if(isOn('start')){if(mode==='gps')shut('start')}else if(sim)endDemo();else if(dest)stopRoute();else home()}
$('bk').onclick=back;$('stop').onclick=()=>sim?endDemo():stopRoute();$('resume').onclick=()=>shut('start');document.querySelectorAll('.x').forEach(b=>b.onclick=back);
document.querySelectorAll('.sheet').forEach(e=>e.addEventListener('click',v=>{if(v.target===e)back()}));addEventListener('keydown',e=>{if(e.key==='Escape')back()});
document.querySelectorAll('#lv button').forEach(b=>b.onclick=()=>{level=+b.dataset.l;store.set('level',level);if(dest){route=makeRoute(dest);drawRoute();if(sim)sim.s=0}openDest()});
const VON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11"/></svg>',VOF=VON.replace('M17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11','M17 9l5 6M22 9l-5 6').replace('zM17','zM17');
const vb=()=>{$('vo').innerHTML=voice?VON:VOF;$('vo').style.color=voice?'':'var(--m)';$('vo').setAttribute('aria-pressed',voice)};vb();$('vo').onclick=()=>{voice=!voice;store.set('voice',voice?'1':'0');vb();unlock();if(voice)tip('Голос включён');hello()};

let tipT=0;function tip(t){$('tip').textContent=t;$('tip').style.display='block';clearTimeout(tipT);tipT=setTimeout(()=>$('tip').style.display='none',3000)}
async function hello(){if(!voice){hush();tip('Голос выключен');return}sound='';await speak('Голос включён.');if(sound==='blocked')tip('Телефон не дал включить звук. Нажми на значок голоса')}
function saved(){try{const x=JSON.parse(store.get('dest',''));return x&&Date.now()-x.t<6*36e5?x:null}catch(e){return null}}
function resume(){const x=saved();if(!x||x.r!==resort||dest)return;const L=D.lifts.find(l=>l.full===x.l),q=D.stops.find(a=>a.n===x.l);if(L)go({i:L.a0,lab:L.full,li:D.lifts.indexOf(L)});else if(q)go({i:q.i,lab:q.n})}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
function cap(t){$('cap').textContent=t;$('cap').style.display=t?'block':'none'}
setInterval(()=>{if(mode)stat()},1000);
// ---------- load ----------
const cache={};
function load(r){return new Promise((ok,no)=>{const use=()=>{D=cache[r];const b=atob(D.hb),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);Hs=new Uint16Array(u.buffer);Ec=D.E0+D.W/200;Nc=D.NT-D.H/200;
    for(const L of D.lifts){const n=(L.n||'').replace(/ *\(.*?\)/g,'').trim();L.lab=L.r&&L.r.length<4?L.r:n||'подъёмник';L.full=(L.r&&L.r.length<4?L.r+' · ':'')+(L.n||'').replace('Tanneboden','Tannenboden');L.bot=L.lab}
    network();build();route=null;dest=null;pos.p=null;hist=[];onLift=-1;lock=-1;cand=-1;away=false;odd=0;offN=0;meG.visible=false;view.t.copy(V(...D.demo[1],0));view.r=5;view.ph=.9;view.th=r==='flums'?Math.PI:-.3;$('load').style.display='none';ok()};
  if(cache[r])return use();$('load').style.display='grid';const v=document.createElement('script');v.src='voice-'+r+'.js';document.body.appendChild(v);const s=document.createElement('script');s.src=r+'.js';s.onload=()=>{cache[r]=window.RESORT;window.RESORT=null;use()};s.onerror=()=>{$('load').textContent='Не удалось загрузить склон. Проверь интернет.';no()};document.body.appendChild(s)})}
let ready=load(resort);
async function awake(){try{await navigator.wakeLock.request('screen')}catch(e){}}document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode)awake()});
function begin(){$('start').classList.remove('on');view.follow=true;view.r=.4;view.ph=1.0;awake()}
// the menu goes away at once; the card on top and the dot below always tell what GPS is doing
let gps='';const PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.300 7-11.500A7 7 0 0 0 5 9.500C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.400"/></svg>';
function gpsCard(){if(mode!=='wait')return;const inC=/claude/.test(location.hostname);
  if(gps==='ask')card(PIN,0,'Жду геолокацию','Разреши доступ, если телефон спросит','');
  if(gps==='weak')card(PIN,0,'GPS пока не ловит','Доступ есть. Выйди под открытое небо, я продолжаю искать','');
  if(gps==='deny')card(PIN,0,'Нет доступа к геолокации',inC?'Внутри Claude она не работает. Открой навигатор на своём сайте':'Настройки → Конфиденциальность → Службы геолокации → Safari','');
  if(gps==='none')card(PIN,0,'Геолокации здесь нет','Посмотри демо-поездку','')}
function stat(){document.body.classList.toggle('idle',!mode);let c='#8a8d98',t='GPS выключен';if(mode==='wait'){if(gps==='ask'){c='#ffb020';t='GPS: жду доступ'}else if(gps==='weak'){c='#ffb020';t='GPS: ищу спутники'}else{c='#ff5a4e';t='GPS: нет доступа'}}
  else if(mode==='gps'){const g=(performance.now()-lastT)/1000;if(g>12){c='#ff5a4e';t='GPS пропал '+Math.round(g)+' с назад'}else{c=pos.acc>60?'#ffb020':'#35d07f';t='GPS работает, ±'+Math.max(1,Math.round(raw?raw[2]:pos.acc))+' м'}}else if(mode==='demo'){c='#5ab0ff';t='Демо, '+NM[resort]}
  $('dot').style.background=c;$('i2').textContent=dest?dest.lab:t;const again=mode==='wait'&&(gps==='deny'||gps==='none');$('to').textContent=again?'Ещё раз':'Цель';$('to').style.display=dest||(mode==='wait'&&!again)||(mode==='gps'&&away)?'none':'';$('stop').style.display=dest?'':'none';if(mode==='wait')$('i1').textContent='Нет позиции'}
function startGps(){unlock();sim=null;route=null;dest=null;if(D)drawRoute();showFork(null);cap('');pos.p=null;hist=[];meG.visible=false;mode='wait';gps='ask';$('start').classList.remove('on');view.follow=false;$('me').style.display='none';awake();gpsCard();stat();hello();
  try{const o=window.DeviceOrientationEvent;if(o&&o.requestPermission)o.requestPermission().catch(()=>{});addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading!=null)compass=e.webkitCompassHeading*Math.PI/180})}catch(e){}
  if(!navigator.geolocation){gps='none';gpsCard();stat();return}if(watch!=null)navigator.geolocation.clearWatch(watch);let first=true;
  watch=navigator.geolocation.watchPosition(async p=>{await ready;if(mode!=='gps'&&mode!=='wait')return;const c=p.coords;if(first){first=false;mode='gps';gps='ok';said='';pos.p=null;view.follow=true;view.r=.4;view.ph=1;tip('Геолокация включена');setTimeout(resume,1500);weather()}fix(...toLV(c.latitude,c.longitude),c.accuracy,c.speed,c.heading);stat()},e=>{if(mode!=='wait')return;gps=e.code===1?'deny':'weak';gpsCard();stat()},{enableHighAccuracy:true,maximumAge:0,timeout:20000})}
$('gps').onclick=startGps;
let sim=null,watch=null;
const TRIP={flums:['Flumserberg, Tannenboden','B2'],lenz:['Lenzerheide/Lai, Rothornbahn','Rothorn 1']};
$('demo').onclick=async()=>{unlock();await ready;if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}mode='demo';route=null;dest=null;drawRoute();pos.p=null;hist=[];$('me').style.display='none';begin();said='';lastFree='';topKey='';sim={stage:0,t:0,s:0,path:null,last:performance.now()};window.__sim=sim;stat();hello()};
function simGo(t){go(t);store.set('dest','');sim.s=0;sim.t=0}
// the demo rides without a destination, the way it works on the mountain; sim.path only moves the rider
setInterval(()=>{if(!sim||!D||isOn('dest')||isOn('start')||isOn('wx'))return;const now=performance.now(),dt=Math.min(.5,(now-sim.last)/1000);sim.last=now;sim.t+=dt;const S0=D.stops.find(x=>x.n===TRIP[resort][0]),L=D.lifts.find(l=>l.lab===TRIP[resort][1]),ride=t=>{sim.path=makeRoute(t);sim.s=0;sim.t=0};
  if(sim.stage===0){cap('Демо 1/4: ты ещё в Цюрихе');fix(2683.2,1248.1,15,0,null);if(sim.t>4.5){sim.stage=1;sim.t=0;away=false;pos.p=null;fix(...S0.p,8,0,null)}return}
  if(sim.stage===1){cap('Демо 2/4: приехал, стоишь на остановке');fix(...S0.p,8,0,null);if(sim.t>3){sim.stage=2;ride({i:L.b0,lab:''})}return}
  if(sim.stage===4){cap('Демо закончено. Стрелка слева внизу ведёт назад');return}
  const P=sim.path||route;if(!P){sim.stage=4;return}
  if(sim.path&&sim.s>=P.L-1){if(sim.stage===2){if(sim.t>3){sim.stage=3;ride({i:S0.i,lab:''})}}else sim.stage=4;return}sim.t=0;
  let i=1;while(i<P.cum.length-1&&P.cum[i]<sim.s)i++;const lift=String(P.legs[i])[0]==='l',walk=P.legs[i]==='w';sim.s=Math.min(P.L,sim.s+dt*(lift?70:14)*(window.__fast||1));const x=sim.s/P.L,lost=sim.stage===3&&x>.42&&x<.5;
  cap(sim.stage===2?lift?'Демо 3/4: едешь на подъёмнике':'Демо 3/4: идёшь к подъёмнику':sim.stage===5?'':lost?'Демо 4/4: пропал GPS, показываю последнее место':'Демо 4/4: едешь вниз, цель не выбрана');if(lost)return;
  const a=P.pts[i-1],b=P.pts[i],k=Math.max(0,Math.min(1,(sim.s-P.cum[i-1])/((P.cum[i]-P.cum[i-1])||1)));fix(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,5,lift?5:walk?1.5:9,null)},200);

// ---------- weather: forecast from MeteoSwiss ICON via Open-Meteo, measurement from the MeteoSwiss station, avalanche level from SLF ----------
const WX={flums:{i:0,top:'Maschgenkamm, 2010 м',low:'Tannenboden, 1390 м',reg:'CH-3223'},lenz:{i:2,top:'Rothorn, 2860 м',low:'Lenzerheide, 1480 м',reg:'CH-5221',st:'vab',sn:'Valbella, 1568 м'}},LV={low:[1,'слабая'],moderate:[2,'умеренная'],considerable:[3,'значительная'],high:[4,'большая'],very_high:[5,'очень большая']};
let wx=null;try{wx=JSON.parse(store.get('wx',''))}catch(e){}if(window.WXSNAP&&(!wx||wx.at<window.WXSNAP.at))wx=window.WXSNAP;
const sky=c=>c===0?'ясно':c<3?'малооблачно':c===3?'пасмурно':c<50?'туман':c<60?'морось':c<70?'дождь':c<80?'снег':c<83?'ливень':c<87?'снегопад':'гроза',t0=x=>x==null?'–':(Math.round(x)||0).toString().replace('-','−')+'°',hm=d=>d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'}),dm=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Zurich'});
let wBusy=false;async function weather(force){chip();if(wBusy||/claude/.test(location.hostname)||window.__noNet||(!force&&wx&&Date.now()-wx.at<9e5))return;wBusy=true;
  const u='https://api.open-meteo.com/v1/forecast?latitude=47.0667,47.0940,46.7411,46.7270&longitude=9.2570,9.2830,9.6090,9.5570&elevation=2010,1390,2860,1480&timezone=Europe%2FZurich&forecast_days=3',J=x=>fetch(x,{signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined}).then(r=>{if(!r.ok)throw 0;return r});
  const[a,v,s,b]=await Promise.allSettled([J(u+'&models=meteoswiss_icon_seamless&hourly=temperature_2m,wind_gusts_10m,snowfall,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max').then(r=>r.json()),J(u+'&hourly=visibility').then(r=>r.json()),J('https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/vab/ogd-smn_vab_t_now.csv').then(r=>r.text()),J('https://aws.slf.ch/api/bulletin/caaml/de/json').then(r=>r.json())]);
  if(a.status==='fulfilled'){const n={at:Date.now(),om:a.value};if(v.status==='fulfilled')n.vis=v.value.map(x=>x.hourly.visibility);if(s.status==='fulfilled')n.vab=station(s.value);if(b.status==='fulfilled')n.av=danger(b.value);wx=n;store.set('wx',JSON.stringify(n))}wBusy=false;chip();if(isOn('wx'))showWx()}
function station(t){const l=t.trim().split(/\r?\n/),h=l[0].split(';'),v=l[l.length-1].split(';'),g=k=>{const x=v[h.indexOf(k)];return x===''||x===undefined?null:+x},m=/(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/.exec(v[1]);return{t:Date.UTC(m[3],m[2]-1,m[1],m[4],m[5]),temp:g('tre200s0'),gust:g('fkl010z1'),snow:g('htoauts0')}}
function danger(j){const o={};for(const k in WX)for(const b of j.bulletins)if(b.regions.some(r=>r.regionID===WX[k].reg)){const r=b.dangerRatings.map(x=>x.mainValue).sort((p,q)=>(LV[q]||[0])[0]-(LV[p]||[0])[0])[0];o[k]={v:r,to:b.validTime.endTime}}return o}
const hourIx=(o,at)=>{const z=new Date(at).toLocaleString('sv-SE',{timeZone:'Europe/Zurich'}).slice(0,13).replace(' ','T');return o.hourly.time.findIndex(t=>t.slice(0,13)===z)};
function chip(){const z=wx&&wx.om[WX[resort].i],i=z?hourIx(z,Date.now()):-1;$('wt').textContent=i<0?'Погода':t0(z.hourly.temperature_2m[i]);$('wb').classList.toggle('w',i>=0&&z.hourly.wind_gusts_10m[i]>=60)}
function showWx(){const W=WX[resort],B=$('wd');$('wh').textContent='Погода, '+NM[resort];if(!wx){B.innerHTML='<p>Погоды пока нет: нужен интернет.</p>';return}
  const T=wx.om[W.i],L=wx.om[W.i+1],now=Date.now(),i=hourIx(T,now),old=now-wx.at>36e5,H=T.hourly,vis=wx.vis&&wx.vis[W.i],D3=T.daily,today=new Date(now).toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});let h='';
  if(window.WXSNAP===wx)h+=`<p class="al">Это снимок за ${dm(new Date(wx.at))}, ${hm(new Date(wx.at))}. Внутри Claude страница не может обновлять погоду, на своём сайте она будет живой.</p>`;else if(old)h+=`<p class="al">Данные старые: ${dm(new Date(wx.at))}, ${hm(new Date(wx.at))}. Нет интернета?</p>`;
  if(i>=0){const g=H.wind_gusts_10m[i],v=vis&&vis[i];h+=`<div class="two"><div><small>${W.top}</small><b>${t0(H.temperature_2m[i])}</b><span>${sky(H.weather_code[i])}, порывы ${Math.round(g)} км/ч</span></div><div><small>${W.low}</small><b>${t0(L.hourly.temperature_2m[i])}</b><span>${sky(L.hourly.weather_code[i])}, порывы ${Math.round(L.hourly.wind_gusts_10m[i])} км/ч</span></div></div>`;if(g>=60)h+='<p class="al">Сильный ветер: верхние подъёмники могут остановить.</p>';if(v!=null&&v<500)h+=`<p class="al">Наверху плохо видно, по прогнозу около ${Math.round(v/50)*50||50} м. Держись нижних трасс.</p>`}
  // riding hours of the next day that still has some
  let d=today;const left=H.time.some((t,k)=>k>=i&&t.startsWith(today)&&+t.slice(11,13)<=16&&i>=0);if(!left)d=H.time.map(t=>t.slice(0,10)).find(t=>t>today);
  if(d){h+=`<div class="h">${d===today?'Сегодня':dm(new Date(d+'T12:00Z'))} наверху</div><div class="hr">`;H.time.forEach((t,k)=>{const q=+t.slice(11,13);if(t.startsWith(d)&&q>=8&&q<=17)h+=`<div><small>${q}:00</small><b>${t0(H.temperature_2m[k])}</b><span>${sky(H.weather_code[k])}</span><span>${Math.round(H.wind_gusts_10m[k])} км/ч</span>${H.snowfall[k]>=.1?`<span>+${H.snowfall[k].toFixed(1)} см</span>`:''}</div>`});h+='</div>'}
  h+='<div class="h">По дням наверху</div>';D3.time.forEach((t,k)=>{if(t<today)return;h+=`<div class="dy"><b>${dm(new Date(t+'T12:00Z'))}</b><span>${sky(D3.weather_code[k])}${D3.snowfall_sum[k]>=.5?', снега '+Math.round(D3.snowfall_sum[k])+' см':''}, порывы до ${Math.round(D3.wind_gusts_10m_max[k])} км/ч</span><em>${t0(D3.temperature_2m_min[k])} … ${t0(D3.temperature_2m_max[k])}</em></div>`});
  const s=W.st&&wx.vab,A=wx.av&&wx.av[resort];if(s&&s.temp!=null)h+=`<div class="h">Измерено станцией MeteoSwiss</div><p>${W.sn}, ${dm(new Date(s.t))} в ${hm(new Date(s.t))}: ${s.temp.toFixed(1).replace('-','−').replace('.',',')}°${s.gust!=null?', порывы '+Math.round(s.gust*3.6)+' км/ч':''}${s.snow!=null?', снег '+Math.round(s.snow)+' см':''}</p>`;
  if(A&&LV[A.v]&&Date.parse(A.to)>now)h+=`<div class="h">Лавины вне трасс</div><p><strong>Уровень ${LV[A.v][0]} из 5, ${LV[A.v][1]}</strong>. Действует до ${dm(new Date(A.to))}, ${hm(new Date(A.to))}. За пределы открытых трасс не выезжай.</p>`;
  h+=`<p class="warn">Прогноз: MeteoSwiss ICON через Open-Meteo.com (CC BY 4.0). Станция: MeteoSwiss. Лавины: SLF. Обновлено ${dm(new Date(wx.at))}, ${hm(new Date(wx.at))}.</p>`;B.innerHTML=h}
$('wb').onclick=()=>{showWx();$('wx').classList.add('on');weather()};setInterval(()=>{if(mode==='gps'&&!document.hidden)weather();else chip()},6e5);setTimeout(weather,800);

// ---------- frame ----------
let ph=0,ep=null,shown=0,tilt=0,bank=0,was=false;R.autoClear=false;
function frame(now){requestAnimationFrame(frame);resize();if(!D)return;
  if(away&&view.follow){const a=D.towns[0];view.t.lerp(V(a[1],a[2]),.06);view.r+=(4.2-view.r)*.05;view.ph+=(.95-view.ph)*.05;view.th+=.0012;ep=null;was=true}
  else if(was&&pos.p){was=false;view.r=.4;view.ph=1}
  if(pos.p&&!away){meG.visible=true;if(!ep||dist(ep,pos.p)>250){ep=pos.p.slice();ph=pos.h}ep[0]+=(pos.p[0]-ep[0])*.12;ep[1]+=(pos.p[1]-ep[1])*.12;const h=pos.v<1&&compass!=null&&mode==='gps'?compass:pos.h;ph+=norm(h-ph)*.08;
    let lift=.004;if(route){const i=route.cum.findIndex(x=>x>route.s);if(i>0&&String(route.legs[i])[0]==='l')lift=.012}const v=V(...ep,lift);meG.position.copy(v);const st=.02,sx=Math.sin(ph),sn=Math.cos(ph),rise=Y(hAt(ep[0]+sx*st,ep[1]+sn*st))-Y(hAt(ep[0]-sx*st,ep[1]-sn*st)),dh=norm(h-ph);
    tilt+=(Math.atan2(rise,st*2)-tilt)*.1;bank+=(Math.max(-.5,Math.min(.5,-dh*1.4))-bank)*.12;meG.rotation.set(tilt,-ph,0);board.rotation.z=bank;const k=view.r*.036;meG.scale.set(k,k,k);
    if(view.follow){const a=view.r*.42,q=[ep[0]+Math.sin(ph)*a,ep[1]+Math.cos(ph)*a],t=V(...q);t.y=t.y*.5+v.y*.5;view.t.lerp(t,.12);view.th+=norm(-ph-view.th)*.1}}
  place();if(now-shown>250){shown=now;const c=cam.position;for(const s of numG.children){const d=c.distanceTo(s.userData.p);s.visible=s.userData.far?d<9&&view.r>1:d<(view.follow?1.1:Math.min(4.5,view.r*1.6))}forkG.visible=true}
  R.clear();R.render(S,cam);R.clearDepth();R.render(top3,cam)}
requestAnimationFrame(frame);
if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__nav={cam,R,pos,get route(){return route},get dest(){return dest},get away(){return away},get onLift(){return onLift},stats,setLevel:l=>level=l,setMode:m=>mode=m,net:()=>({n:XY.length,adj,XY}),fix,go,D:()=>D,search,trace,startNodes,back,isOn,fromTop,forkAt,branch,describe,sayOpt,sayP,sayL,sayDest,speak,get mode(){return mode},load:k=>{resort=k;return load(k)},get wx(){return wx},get sim(){return sim},get sound(){return sound},get ac(){return ac},vkey,num,toLift:()=>toLift,mk:t=>makeRoute(t),setRoute:x=>{route=x},rst:()=>{lastFree=topKey=said=''}};
}
