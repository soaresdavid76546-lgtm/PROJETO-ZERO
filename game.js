import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const loading=document.querySelector('#loading');
const menu=document.querySelector('#menu');
const toast=document.querySelector('#toast');
const conn=document.querySelector('#connection');
const playersLabel=document.querySelector('#players');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x83c7e0);
scene.fog=new THREE.Fog(0x83c7e0,55,145);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,250);
const hemi=new THREE.HemisphereLight(0xe5f7ff,0x527344,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedc2,2.2);sun.position.set(-35,60,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x69a957),sandMat=mat(0xd8c18b),wallMats=[mat(0xe2a36b),mat(0x79a9c7),mat(0xe2d17d),mat(0xd58b91)];
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const island=new THREE.Mesh(new THREE.CylinderGeometry(72,78,5,64),sandMat);island.position.y=-2.7;island.receiveShadow=true;scene.add(island);

function box(x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function tree(x,z){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,2.1,8),mat(0x80502d));trunk.position.set(x,1,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35,10,8),mat(0x32834c));crown.position.set(x,2.8,z);crown.scale.y=1.15;crown.castShadow=true;scene.add(crown);}
for(let i=0;i<18;i++){let x=(i%6-2.5)*12,z=(Math.floor(i/6)-1)*13;let w=5+Math.random()*2,h=3+Math.random()*2;box(x,h/2,z,w,h,5,wallMats[i%4]);box(x,h+.08,z,w+.35,.22,5.35,mat(0x5b5148));}
for(let i=0;i<65;i++){let x=(Math.random()-.5)*130,z=(Math.random()-.5)*130;if(Math.abs(x)>32||Math.abs(z)>32)tree(x,z);}
for(let i=0;i<12;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1+Math.random()),mat(0x777f78));rock.position.set((Math.random()-.5)*110,.5,(Math.random()-.5)*110);rock.scale.y=.6;scene.add(rock);}

function makeCharacter(color=0xf08a3c){const group=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.8,4,8),mat(color));body.position.y=1.05;body.castShadow=true;group.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),mat(0xffd0a2));head.position.y=1.85;head.castShadow=true;group.add(head);const pack=new THREE.Mesh(new THREE.BoxGeometry(.55,.65,.25),mat(0x344d68));pack.position.set(0,1.1,.43);group.add(pack);return group;}
const player=makeCharacter();player.position.set(0,0,8);scene.add(player);
const targets=[];
for(let i=0;i<6;i++){const t=makeCharacter(0x42a5d9);t.position.set(-16+i*6,0,-18-(i%2)*5);scene.add(t);targets.push(t);}
let yaw=0,pitch=.16,velocityY=0,grounded=true,aimAssist=true,moveX=0,moveY=0,lookDX=0,lookDY=0,started=false;
const keys={};
addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
function updateCamera(){const distance=7.2;const target=new THREE.Vector3(player.position.x,player.position.y+1.45,player.position.z);camera.position.set(target.x+Math.sin(yaw)*distance*Math.cos(pitch),target.y+2.1+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*distance*Math.cos(pitch));camera.lookAt(target);}
function nearestTarget(){let best=null,bd=24;for(const t of targets){const d=player.position.distanceTo(t.position);if(d<bd){bd=d;best=t;}}return best;}
function showToast(s){toast.textContent=s;setTimeout(()=>{if(toast.textContent===s)toast.textContent='';},2200);}
function animate(){requestAnimationFrame(animate);if(started){const forward=Number(keys.KeyW||keys.ArrowUp)-Number(keys.KeyS||keys.ArrowDown)-moveY;const side=Number(keys.KeyD||keys.ArrowRight)-Number(keys.KeyA||keys.ArrowLeft)+moveX;const len=Math.hypot(forward,side);if(len>.08){const f=forward/Math.max(1,len),s=side/Math.max(1,len);player.position.x+=((Math.sin(yaw)*f)+(Math.cos(yaw)*s))*.13;player.position.z+=((Math.cos(yaw)*f)-(Math.sin(yaw)*s))*.13;player.rotation.y=Math.atan2(Math.sin(yaw)*f+Math.cos(yaw)*s,Math.cos(yaw)*f-Math.sin(yaw)*s);}if(keys.Space&&grounded){velocityY=.22;grounded=false;}player.position.y+=velocityY;velocityY-=.012;if(player.position.y<=0){player.position.y=0;velocityY=0;grounded=true;}player.position.x=THREE.MathUtils.clamp(player.position.x,-68,68);player.position.z=THREE.MathUtils.clamp(player.position.z,-68,68);
if(aimAssist&&keys.ShiftLeft){const t=nearestTarget();if(t){const dx=t.position.x-player.position.x,dz=t.position.z-player.position.z;yaw=THREE.MathUtils.damp(yaw,Math.atan2(dx,dz),.035,1);}}
yaw+=lookDX*.004;pitch=THREE.MathUtils.clamp(pitch+lookDY*.003,-.35,.65);lookDX=lookDY=0;updateCamera();}
renderer.render(scene,camera);}
animate();updateCamera();

document.querySelector('#playBtn').onclick=()=>{started=true;menu.classList.add('hidden');loading.classList.add('hidden');document.querySelector('#mobile').style.pointerEvents='auto';connectOnline();};
document.querySelector('#aimBtn').onclick=()=>{aimAssist=!aimAssist;document.querySelector('#aimBtn').innerHTML=aimAssist?'MIRA<br><small>AUXÍLIO ON</small>':'MIRA<br><small>AUXÍLIO OFF</small>';showToast('Assistência de mira '+(aimAssist?'ativada':'desativada'));};
document.querySelector('#jumpBtn').addEventListener('touchstart',e=>{e.preventDefault();if(grounded){velocityY=.22;grounded=false;}});
document.querySelector('#menuBtn').onclick=()=>{started=false;menu.classList.remove('hidden');};
let socket=null;
function connectOnline(){const url=document.querySelector('#serverUrl').value.trim();if(!url){conn.textContent='MODO TREINO';return;}if(!window.io){showToast('Cliente online indisponível. Verifique o servidor.');return;}socket=window.io(url,{transports:['websocket']});socket.on('connect',()=>{conn.textContent='ONLINE';socket.emit('join',{name:document.querySelector('#nickname').value});});socket.on('players',n=>playersLabel.textContent=`JOGADORES ${n}/20`);socket.on('disconnect',()=>{conn.textContent='DESCONECTADO';});socket.on('connect_error',()=>{conn.textContent='ERRO ONLINE';showToast('Não conectou ao servidor.');});setInterval(()=>{if(socket?.connected)socket.emit('move',{x:player.position.x,z:player.position.z,yaw:player.rotation.y});},50);}
const stickArea=document.querySelector('#stickArea'),stick=document.querySelector('#stick');let stickId=null;
stickArea.addEventListener('pointerdown',e=>{stickId=e.pointerId;stickArea.setPointerCapture(stickId);moveStick(e);});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e);});
function moveStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),m=38;if(l>m){dx=dx/l*m;dy=dy/l*m;}stick.style.transform=`translate(${dx}px,${dy}px)`;moveX=dx/m;moveY=dy/m;}
function releaseStick(){stickId=null;moveX=moveY=0;stick.style.transform='translate(0,0)';}
stickArea.addEventListener('pointerup',releaseStick);stickArea.addEventListener('pointercancel',releaseStick);
let lookPointer=null,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){renderer.domElement.requestPointerLock?.();}else{lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;}});
renderer.domElement.addEventListener('pointermove',e=>{if(document.pointerLockElement===renderer.domElement){lookDX+=e.movementX;lookDY+=e.movementY;}else if(e.pointerId===lookPointer){lookDX+=e.clientX-lastX;lookDY+=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;}});
renderer.domElement.addEventListener('pointerup',()=>lookPointer=null);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
loading.classList.add('hidden');
