import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=id=>document.getElementById(id), status=$('status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9db8c8);scene.fog=new THREE.Fog(0x9db8c8,900,4200);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,12000);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdceeff,0x59604c,2));const sun=new THREE.DirectionalLight(0xffedcf,2.4);sun.position.set(-500,900,350);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),stone=mat(0x77766d),pale=mat(0xb8ad94),red=mat(0x76251d),dark=mat(0x30251e),gold=mat(0xb68a36,.55),gold2=mat(0xe0bd68,.5),wall=mat(0xd2c6a7),pineMat=mat(0x244332),trunk=mat(0x57412d);
let heights=null,N=0,size=0,player=null,yaw=0,pitch=.22,running=false,drag=null,stick={x:0,y:0};
function tileXY(lon,lat,z){const n=2**z,rad=lat*Math.PI/180;return{x:(lon+180)/360*n,y:(1-Math.asinh(Math.tan(rad))/Math.PI)/2*n};}
function tileUrl(kind,x,y,z){return kind==='dem'?'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+z+'/'+x+'/'+y+'.png':'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+z+'/'+y+'/'+x;}
function getImage(url){return new Promise((ok,no)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=()=>no(Error('瓦片下载失败'));im.src=url;});}
async function loadTerrain(){
 const z=15,c=[111.6437,33.7205],t=tileXY(c[0],c[1],z),tx=Math.floor(t.x),ty=Math.floor(t.y),sat=document.createElement('canvas'),dem=document.createElement('canvas');sat.width=sat.height=dem.width=dem.height=768;
 const sc=sat.getContext('2d',{willReadFrequently:true}),dc=dem.getContext('2d',{willReadFrequently:true}),tasks=[];
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)tasks.push((async()=>{const a=await getImage(tileUrl('dem',tx+i,ty+j,z)),b=await getImage(tileUrl('sat',tx+i,ty+j,z));dc.drawImage(a,(i+1)*256,(j+1)*256);sc.drawImage(b,(i+1)*256,(j+1)*256);})());
 await Promise.all(tasks);const raw=dc.getImageData(0,0,768,768).data,Ns=129,step=768/(Ns-1),h=new Float32Array(Ns*Ns);
 for(let j=0;j<Ns;j++)for(let i=0;i<Ns;i++){const k=(Math.round(j*step)*768+Math.round(i*step))*4;h[j*Ns+i]=raw[k]*256+raw[k+1]+raw[k+2]/256-32768;}
 heights=h;N=Ns;size=40075016.686/2**z*Math.cos(c[1]*Math.PI/180)*3;
 const base=h[(N>>1)*N+(N>>1)],g=new THREE.PlaneGeometry(size,size,N-1,N-1);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;p.setY(k,h[k]-base);}g.computeVertexNormals();
 const tex=new THREE.CanvasTexture(sat);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;const terrain=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:1}));terrain.receiveShadow=true;scene.add(terrain);status.textContent='真实高程与卫星地表已载入';
}
function heightAt(x,z){if(!heights)return 0;const u=(x/size+.5)*(N-1),v=(.5-z/size)*(N-1),ix=Math.max(0,Math.min(N-2,Math.floor(u))),iz=Math.max(0,Math.min(N-2,Math.floor(v))),fx=u-ix,fz=v-iz;const a=heights[iz*N+ix],b=heights[iz*N+ix+1],c=heights[(iz+1)*N+ix],d=heights[(iz+1)*N+ix+1],base=heights[(N>>1)*N+(N>>1)];return(a*(1-fx)+b*fx)*(1-fz)+(c*(1-fx)+d*fx)*fz-base;}
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function roof(g,x,y,z,w,d,ridge,m,style){const v=[],tri=(a,b,c)=>v.push(...a,...b,...c),e=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]],a=[0,ridge,-d*.28],b=[0,ridge,d*.28];tri(e[0],a,b);tri(a,e[1],e[2]);tri(b,e[3],e[0]);tri(e[3],e[2],b);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:m.color,side:THREE.DoubleSide,roughness:.6}));mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);box(g,x,y-.15,z,w*1.12,.3,d*1.12,dark);for(const sx of [-1,1])for(const sz of [-1,1]){const p1=new THREE.Vector3(x+sx*w*.53,y,z+sz*d*.53),p2=new THREE.Vector3(x+sx*w*.58,y+.7,z+sz*d*.58),dir=p2.clone().sub(p1),post=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,dir.length(),6),gold);post.position.copy(p1.add(p2).multiplyScalar(.5));post.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());g.add(post);}}
function pavilion(name,x,z,s=1,cross=false){const g=new THREE.Group();g.position.set(x,heightAt(x,z)+.5,z);g.rotation.y=Math.PI;scene.add(g);const w=34*s,d=25*s,h=10*s;
 box(g,0,.4*s,0,w+9*s,1.1*s,d+9*s,stone);box(g,0,1.2*s,0,w+5*s,1*s,d+5*s,pale);box(g,0,1.7*s,0,w,h,d,wall);
 for(let xx=-w*.43;xx<=w*.44;xx+=w*.215){box(g,xx,h*.5+1.7*s,-d/2-.2*s,.85*s,h+.3*s,.7*s,red);box(g,xx,h+1.6*s,-d/2-.25*s,2.2*s,.6*s,.7*s,gold);}
 box(g,0,2*s,-d/2-.45*s,w*.23,h*.76,.22*s,dark);
 for(let xx of [-w*.29,-w*.15,w*.15,w*.29]){box(g,xx,4.5*s,-d/2-.55*s,w*.08,h*.4*s,.18*s,red);box(g,xx,4.5*s,-d/2-.68*s,w*.06,h*.34*s,.1*s,gold2);}
 for(let xx=-w*.43;xx<=w*.44;xx+=w*.107){box(g,xx,h+1.5*s,-d/2-.42*s,1.2*s,.5*s,1*s,gold);box(g,xx,h+1.8*s,-d/2-.5*s,1.6*s,.22*s,.7*s,red);}
 roof(g,0,h+2.2*s,0,w*1.16,d*1.18,8*s,gold2,'hip');if(cross)roof(g,0,h+7*s,0,w*.72,d*.72,6*s,gold2,'cross');
 for(let i=0;i<5;i++)box(g,0,.5*s-i*.38*s,-d/2-5*s-i*1.4*s,w*.72-i*3*s,.55*s,2*s,stone);
 const label=document.createElement('div');label.className='label';label.textContent=name;label.dataset.x=x;label.dataset.z=z;$('labels').appendChild(label);
}
function createScene(){pavilion('老君庙',0,0,1);pavilion('道德府',-90,-55,.72);pavilion('亮宝台',105,-42,.67);pavilion('玉皇顶',185,55,.62);pavilion('五母金殿',-180,125,.76,true);
 // South Heaven Gate and the traditional 66-step approach (layout is provisional).
 const gate=new THREE.Group();gate.position.set(0,heightAt(0,92),92);scene.add(gate);
 box(gate,-13,5,0,2.4,10,2.4,red);box(gate,13,5,0,2.4,10,2.4,red);box(gate,0,10,0,31,1.8,4,gold);
 roof(gate,0,11,0,35,9,6,gold2,'hip');
 for(let i=0;i<66;i++){const z=98+i*1.05;box(scene,0,heightAt(0,z)+.38,z,28,.7,1.05,stone);}
 for(let i=0;i<170;i++){const a=i*2.399,r=280+(i%7)*35,x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(x,z),tree=new THREE.Group();tree.position.set(x,y,z);const t=new THREE.Mesh(new THREE.CylinderGeometry(1,1.5,8,5),trunk);t.position.y=4;tree.add(t);for(let j=0;j<3;j++){const c=new THREE.Mesh(new THREE.ConeGeometry(7-j,15,6),pineMat);c.position.y=9+j*5;tree.add(c);}scene.add(tree);}
 player=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(1.05,2.2,4,8),mat(0x314d68));body.position.y=2.1;body.castShadow=true;player.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.72,10,8),mat(0xe0b895));head.position.y=4;player.add(head);box(player,0,2.1,.85,1.35,1.8,.7,red);player.position.set(0,heightAt(0,190),190);scene.add(player);}
$('stick').addEventListener('pointerdown',e=>{$('stick').setPointerCapture(e.pointerId);drag='move';moveStick(e);});$('stick').addEventListener('pointermove',e=>{if(drag==='move')moveStick(e);});$('stick').addEventListener('pointerup',()=>{drag=null;stick={x:0,y:0};$('knob').style.transform='translate(0,0)';});
function moveStick(e){const r=$('stick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,m=Math.min(42,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);stick={x:Math.cos(a)*m/42,y:Math.sin(a)*m/42};$('knob').style.transform='translate('+stick.x*38+'px,'+stick.y*38+'px)';}
$('look').addEventListener('pointerdown',e=>{drag='look';$('look').setPointerCapture(e.pointerId);});$('look').addEventListener('pointermove',e=>{if(drag==='look'){yaw-=e.movementX*.004;pitch=Math.max(-.1,Math.min(.72,pitch-e.movementY*.003));}});$('look').addEventListener('pointerup',()=>drag=null);
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
$('run').onclick=()=>{running=!running;$('run').textContent=running?'跑步中':'跑步';};$('start').onclick=()=>$('cover').classList.add('gone');$('retry').onclick=()=>boot();
async function boot(){try{status.textContent='正在载入老君山高程与卫星影像…';await loadTerrain();createScene();status.textContent='3D场景已就绪 · 摇杆移动 · 右侧滑动转向';}catch(e){status.textContent='加载失败：'+e.message;$('retry').style.display='block';}}
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-last)/1000);last=now;if(player){let f=-stick.y+(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=stick.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),l=Math.hypot(f,r);if(l>1){f/=l;r/=l;}const speed=running?23:9,dx=(Math.sin(yaw)*f+Math.cos(yaw)*r)*speed*dt,dz=(Math.cos(yaw)*f-Math.sin(yaw)*r)*speed*dt,nx=player.position.x+dx,nz=player.position.z+dz;if(Math.abs(nx)<size*.47&&Math.abs(nz)<size*.47){player.position.x=nx;player.position.z=nz;player.position.y=heightAt(nx,nz);if(l>.05)player.rotation.y=Math.atan2(dx,dz);}const target=new THREE.Vector3(player.position.x-Math.sin(yaw)*22,player.position.y+11+pitch*18,player.position.z-Math.cos(yaw)*22);camera.position.lerp(target,.16);camera.lookAt(player.position.x,player.position.y+3,player.position.z);}renderer.render(scene,camera);}
requestAnimationFrame(frame);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});boot();
