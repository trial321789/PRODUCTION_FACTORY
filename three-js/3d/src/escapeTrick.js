const c=document.getElementById('canvas'),x=c.getContext('2d'),W=720,H=1280,FPS=30,D=12;
const q=new URLSearchParams(location.search), frame=q.has('frame')?+q.get('frame'):null;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function txt(s,y,size=42){x.font=`800 ${size}px Arial`;x.textAlign='center';x.lineWidth=8;x.strokeStyle='#06070c';x.strokeText(s,W/2,y);x.fillStyle='#fff';x.fillText(s,W/2,y)}
function stick(px,py,scale=1,pose='idle',color='#11131b'){
 x.save();x.translate(px,py);x.scale(scale,scale);x.strokeStyle=color;x.fillStyle=color;x.lineCap='round';x.lineWidth=18;
 x.beginPath();x.arc(0,-125,38,0,Math.PI*2);x.fill();
 x.beginPath();x.moveTo(0,-86);x.lineTo(0,70);x.stroke();
 let arm=pose==='reach'?[-85,-145]:pose==='panic'?[-110,100]:[-45,45];
 x.beginPath();x.moveTo(0,-55);x.lineTo(arm[0],arm[1]);x.moveTo(0,-55);x.lineTo(-arm[0],arm[1]);x.stroke();
 let leg=pose==='run'?[55,-65]:pose==='hide'?[-35,35]:[-42,42];
 x.beginPath();x.moveTo(0,70);x.lineTo(leg[0],155);x.moveTo(0,70);x.lineTo(leg[1],155);x.stroke();
 x.restore();
}
function room(t){
 x.fillStyle='#101528';x.fillRect(0,0,W,H);
 x.fillStyle='#232b49';x.fillRect(0,760,W,520);
 x.fillStyle='#343b58';x.fillRect(0,760,W,10);
 x.fillStyle='#a52b35';x.globalAlpha=.35;x.fillRect(0,0,180,H);x.globalAlpha=1;
 x.fillStyle='#3156a8';x.globalAlpha=.3;x.fillRect(530,0,190,H);x.globalAlpha=1;
 x.fillStyle='#151a2a';x.fillRect(520,250,145,510);x.strokeStyle='#4b5576';x.lineWidth=12;x.strokeRect(520,250,145,510);
 x.fillStyle='#d3a84b';x.fillRect(530,720,100,18);
 x.fillStyle='#15131a';x.fillRect(280,500,160,260);
}
function render(t){
 t%=D;room(t);let caption='';
 if(t<2){txt('HE HAD 10 SECONDS.',170,46);stick(360,690,1.15,'panic');caption='BEFORE THEY CAME BACK';}
 else if(t<4){txt('THE DOOR WAS LOCKED.',170,42);x.fillStyle='#d3a84b';x.fillRect(548,610,36,36);x.fillStyle='#111';x.fillRect(560,618,90,12);stick(300,700,1,'reach');caption='NO KEY. NO TIME.';}
 else if(t<6.2){txt('SO HE MADE A KEY.',170,46);x.fillStyle='#d3a84b';x.fillRect(310,610,220,18);x.fillStyle='#e7c66c';x.fillRect(405,565,18,100);stick(350,735,.85,'reach');caption='WITH THE ONLY THING HE HAD';}
 else if(t<8){txt('BUT THE HANDLE MOVED.',170,42);x.fillStyle='#222';x.fillRect(520,250,145,510);x.strokeStyle='#e45b55';x.lineWidth=8;x.strokeRect(520,250,145,510);stick(390,700,1.05,'panic');caption='THEY WERE ALREADY THERE';}
 else if(t<10){txt('HE DIDN’T OPEN IT.',170,46);stick(360,700,1.1,'hide');x.fillStyle='#d3a84b';x.fillRect(300,730,180,18);caption='HE USED THE FLOOR';}
 else {txt('HE MOVED THE DOOR.',170,46);x.save();x.translate(ease((t-10)/2)*-180,0);x.fillStyle='#151a2a';x.fillRect(520,250,145,510);x.strokeStyle='#4b5576';x.lineWidth=12;x.strokeRect(520,250,145,510);x.restore();stick(270,700,1,'run');caption='AND LEFT THROUGH THE WALL.';}
 txt(caption,1120,29);
}
window.renderFrame=n=>{render(n/FPS);return true};
if(frame!==null)render(frame/FPS);else{const start=performance.now();(function loop(now){render((now-start)/1000);requestAnimationFrame(loop)})(start)}
