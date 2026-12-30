import * as THREE from 'three';
import createBigHeadPerson from '../../../ASSETS_LIBRARY/characters3d/bighead/index.js';

const W=540,H=960,FPS=30,DURATION=12, params=new URLSearchParams(location.search);
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('canvas'),antialias:true});
renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x080b18);
scene.add(new THREE.HemisphereLight(0x637cff,0x090817,1.5));
const key=new THREE.DirectionalLight(0x9fb8ff,2);key.position.set(-3,5,4);scene.add(key);
const camera=new THREE.OrthographicCamera(-2.8,2.8,4.8,-4.8,.1,100);camera.position.set(0,1.4,10);camera.lookAt(0,1.2,0);
const actor=createBigHeadPerson({shirt:0x263b65,pants:0x161b2d,hair:0x16131b,skin:0xd79c6d,scale:1.45,hairStyle:'short'});scene.add(actor.group);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(7,10),new THREE.MeshStandardMaterial({color:0x151d38}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const door=new THREE.Mesh(new THREE.BoxGeometry(1.7,3.4,.18),new THREE.MeshStandardMaterial({color:0x252a48}));door.position.set(0,1.7,-.4);scene.add(door);
const knob=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),new THREE.MeshBasicMaterial({color:0xffd36b}));knob.position.set(.55,1.5,-.55);scene.add(knob);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.6,24),new THREE.MeshBasicMaterial({color:0x02030a,transparent:true,opacity:.85}));shadow.scale.set(1,.55,1);shadow.position.set(0,.02,-.3);shadow.rotation.x=-Math.PI/2;scene.add(shadow);
const cap=document.getElementById('cap');
function renderAt(t){
 const p=((t%DURATION)+DURATION)%DURATION, beat=p<2?'DON’T LOOK BACK':p<4?'DID YOU HEAR THAT?':p<6?'KEEP WALKING…':p<8?'THE DOOR IS OPEN':p<10?'…BUT NOBODY IS THERE':'RUN.';
 const action=p<2?'idle':p<4?'notice':p<6?'run':p<8?'scared':p<10?'surprised':'run';
 actor.setAction(action==='notice'?'surprised':action,.95);
 actor.group.position.set(p<6?Math.min(1.1,(p-2)*.18):p<10?0:Math.sin(p*8)*.04,Math.sin(t*2)*.012,0);
 actor.headPivot.rotation.y=p<4?Math.sin(t*4)*.2:p<8?-.18:Math.sin(t*10)*.08;
 shadow.scale.x=1+Math.abs(actor.group.position.x)*.2;
 camera.zoom=1+(p>=6&&p<10?.08:0);camera.updateProjectionMatrix();
 cap.textContent=beat;renderer.render(scene,camera);
}
window.renderFrame=n=>{renderAt(n/FPS);return true};
if(params.has('frame'))renderAt(Number(params.get('frame'))/FPS);else{const start=performance.now();(function loop(now){renderAt((now-start)/1000);requestAnimationFrame(loop)})(start)}
