// Un espacio tridimensional ilustrativo: la cámara se mueve con el scroll.
// No usa vídeo, fotografías de pacientes ni un bucle de animación permanente.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createClinicScene(host) {
 const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9efed');
 scene.fog = new THREE.Fog('#e9efed',22,42);
 const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
 const camera=new THREE.PerspectiveCamera(53,1,.1,80);
 const mat=(color,roughness=.7,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const wall=mat('#f4f3ed'), white=mat('#f9f9f5',.35), navy=mat('#183749',.42), oak=mat('#b9a184'), brass=mat('#bca16d',.3,.7), dark=mat('#27373c',.4,.5), green=mat('#557456');
 const box=(w,h,d,x,y,z,material=wall,r=0)=>{
  const mesh=new THREE.Mesh(r?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 };
 const cyl=(rt,rb,h,x,y,z,material=white)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;};
 const rod=(a,b,r=.025,material=brass)=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);const m=cyl(r,r,delta.length(),...start.clone().add(end).multiplyScalar(.5).toArray(),material);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;};
 scene.add(new THREE.HemisphereLight('#e8f4ff','#b4a38b',1.7));
 const sun=new THREE.DirectionalLight('#fff2d8',3.8);sun.position.set(9,5,1);sun.target.position.set(-2,0,-3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:35});sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
 const fill=new THREE.DirectionalLight('#ecf4ff',1.2);fill.position.set(-4,5,8);scene.add(fill);
 // Architectural shell and oak floorboards.
 box(10,.15,21,0,-.1,2,oak);box(.18,4.4,21,-5,2.2,2);box(10,4.4,.18,0,2.2,-8);
 box(10,.12,21,0,4.45,2,wall);
 for(let x=-5;x<=5;x+=.32) box(.012,.005,21,x,-.019,2,mat('#907e68'));
 for(let z=-8;z<12;z+=2.8)for(let x=-4.84;x<5;x+=.64)box(.31,.006,.012,x,-.017,z+(Math.floor(x*10)%2)*.9,mat('#9b866d'));
 box(.08,.13,21,-4.88,.065,2,white);box(9.8,.13,.08,0,.065,-7.85,white);
 // Full-height windows and an abstract garden beyond, without people.
 const glass=new THREE.MeshStandardMaterial({color:'#dbeae9',transparent:true,opacity:.15,roughness:.08,metalness:.15});
 box(.05,4.3,20,5,2.15,2,glass).castShadow=false;
 for(let z=-8;z<=12;z+=2.5){box(.12,4.4,.075,4.9,2.2,z,dark);box(.18,.14,2.5,4.9,4.25,z+1.25,dark);}
 box(.16,.12,20,4.9,.08,2,dark);
 const leafGeometry=new THREE.SphereGeometry(1,24,16);
 for(let i=0;i<20;i++){const m=new THREE.Mesh(leafGeometry,mat(i%2?'#819b79':'#a3b69a'));m.scale.set(1.3,1.8,1.4);m.position.set(8+(i%3),1.8+(i%4)*.4,-9+i*1.2);scene.add(m);}
 // Entrance framing and reception to travel past.
 box(3.7,4.4,.18,-3.15,2.2,4.5);box(1.1,4.4,.18,4.4,2.2,4.5);box(5,1,.2,1.2,3.9,4.5);
 box(2.4,1.05,1,-3.5,.525,7.5,wall,.06);box(2.5,.09,1.1,-3.5,1.09,7.5,white,.03);
 for(let x=-4.6;x<-2.3;x+=.12)box(.04,.9,.03,x,.48,8.02,oak);
 box(.6,.38,.05,-3.4,1.38,7.4,dark,.03);rod([-3.4,1.1,7.4],[-3.4,1.3,7.4],.03,dark);
 box(1.6,.25,.8,3.7,.5,7.5,navy,.12);box(1.6,.62,.2,3.7,.91,7.15,navy,.08);
 for(const x of [3.1,4.3])for(const z of [7.25,7.75])rod([x,.05,z],[x,.4,z],.035,brass);
 // Cabinetry with subtle seams, handles, sink and faucet.
 box(5.2,.86,.8,-1.45,.43,-7.25,white,.025);box(5.35,.07,.95,-1.45,.9,-7.22,white,.02);
 for(let x=-3.9;x<1;x+=.8){box(.012,.77,.02,x,.45,-6.84,oak);box(.32,.025,.035,x+.4,.76,-6.8,brass,.01);}
 box(3.4,1.1,.38,-2,2.6,-7.6,white,.03);for(let x=-3.7;x<-.4;x+=.85)box(.012,1.05,.025,x,2.6,-7.39,oak);
 box(3.3,.018,.12,-2,2.02,-7.38,new THREE.MeshStandardMaterial({color:'#fff0c8',emissive:'#ffdd99',emissiveIntensity:2}));
 const basin=cyl(.32,.24,.045,-.15,.947,-7.1,dark);basin.scale.z=.7;
 rod([-.15,.95,-7.45],[-.15,1.35,-7.45],.025,brass);rod([-.15,1.35,-7.45],[-.15,1.35,-7.13],.025,brass);
 // Dental chair, upholstered surfaces and articulated equipment.
 box(1.05,.12,1.7,1.3,.08,-3.1,white,.15);
 const stem=box(.42,.7,.5,1.3,.48,-3.2,white,.13);stem.rotation.x=.18;
 box(.87,.22,1.2,1.3,.91,-2.85,navy,.14);
 const back=box(.86,1.35,.22,1.3,1.43,-3.67,navy,.16);back.rotation.x=-.35;
 const head=box(.57,.47,.2,1.3,2.13,-3.92,navy,.13);head.rotation.x=-.28;
 const leg=box(.81,.19,.87,1.3,.75,-1.94,navy,.13);leg.rotation.x=-.32;
 for(const x of [.7,1.9]){rod([x,.85,-3.1],[x,1.2,-3.1],.045,white);box(.16,.12,.73,x,1.24,-2.92,white,.06);}
 rod([2.6,.05,-4.4],[2.6,2.65,-4.4],.065,white);rod([2.6,2.65,-4.4],[1.3,2.9,-3.6],.055,white);rod([1.3,2.9,-3.6],[1.3,2.55,-2.8],.05,white);
 const lamp=box(.65,.15,.4,1.3,2.48,-2.8,white,.08);lamp.rotation.x=.2;
 const lightMat=new THREE.MeshStandardMaterial({color:'#fff7dc',emissive:'#fff3d5',emissiveIntensity:1.5});for(let i=0;i<3;i++)cyl(.065,.065,.02,1.1+i*.2,2.39,-2.8,lightMat);
 rod([2.75,.1,-2.7],[2.75,1.4,-2.7],.055,white);box(.75,.1,.5,2.65,1.45,-2.5,white,.06);
 const screen=box(.73,.5,.07,2.8,1.9,-2.8,dark,.04);screen.rotation.y=-.3;rod([2.8,1.45,-2.8],[2.8,1.65,-2.8],.04,white);
 for(let i=0;i<3;i++){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(2.4+i*.15,1.45,-2.2),new THREE.Vector3(2.35+i*.15,.8,-2.05),new THREE.Vector3(2.5+i*.15,1.25,-2.2)]);const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,16,.014,6,false),white);scene.add(tube);}
 cyl(.32,.32,.15,3.05,.68,-4,navy);rod([3.05,.12,-4],[3.05,.6,-4],.04,dark);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;rod([3.05,.14,-4],[3.05+Math.cos(a)*.4,.09,-4+Math.sin(a)*.4],.025,dark);}
 // Indoor plants soften the architecture.
 const plant=(x,z,s=1)=>{cyl(.24*s,.18*s,.48*s,x,.24*s,z,white);rod([x,.35*s,z],[x,1.75*s,z],.016*s,oak);for(let i=0;i<13;i++){const a=i*2.4,y=(.65+i*.085)*s,dx=Math.cos(a)*.32*s,dz=Math.sin(a)*.32*s;rod([x,y,z],[x+dx,y+.2*s,z+dz],.008,green);const l=new THREE.Mesh(leafGeometry,green);l.position.set(x+dx,y+.23*s,z+dz);l.scale.set(.13*s,.24*s,.04*s);l.rotation.set(.4,a,.6);l.castShadow=true;scene.add(l);}};
 plant(4,-6.4,1.4);plant(-4.1,3.4,1.2);plant(-2.8,-7.1,.65);
 for(const z of [-5,0,6,10])cyl(.13,.13,.025,0,4.36,z,lightMat);
 const path=new THREE.CatmullRomCurve3([new THREE.Vector3(0,1.8,10.8),new THREE.Vector3(.2,1.75,6.2),new THREE.Vector3(-.5,1.65,2),new THREE.Vector3(-.5,1.65,-.6)]);
 let progress=0;
 const birdPosition=new THREE.Vector3();
 const render=()=>{
  const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;
  renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.fov=rect.width<700?65:53;
  if(progress<.42){
   camera.position.copy(path.getPoint(progress/.42));camera.lookAt(.75+progress/.42*.55,1.35,-3.1);
   birdPosition.copy(camera.position).add(new THREE.Vector3(.85, .3+Math.sin(progress*20)*.08, -2.8));
  }
  else {
   // A full orbit around the chair, then a stationary end view. Remains inside the room.
   const turn=(progress-.42)/.58,angle=Math.atan2(-1.8,2.5)+turn*Math.PI*2;
   const radius=Math.hypot(1.8,2.5);
   camera.position.set(1.3+Math.sin(angle)*radius,1.65+Math.sin(turn*Math.PI)*.28,-3.1+Math.cos(angle)*radius);
   camera.lookAt(1.3,1.3,-3.1);
   const lead=angle+.24+Math.sin(turn*Math.PI*2)*.08;
   birdPosition.set(1.3+Math.sin(lead)*1.8,2.05+Math.sin(turn*Math.PI*4)*.18,-3.1+Math.cos(lead)*1.8);
  }
  camera.updateProjectionMatrix();renderer.render(scene,camera);
 };
 const syncPalette=()=>{
  const css=getComputedStyle(document.documentElement);
  navy.color.set(css.getPropertyValue('--navy').trim()||'#143f37');
  brass.color.set(css.getPropertyValue('--clinic-metal').trim()||'#b2beb7');
  render();
 };
 const colors=new MutationObserver(syncPalette);
 colors.observe(document.head,{childList:true,subtree:true,characterData:true});
 const resize=new ResizeObserver(render);resize.observe(host);syncPalette();
 return {update(p){progress=Math.min(1,Math.max(0,p));render();const projected=birdPosition.clone().project(camera);return {x:(projected.x+1)*50,y:(1-projected.y)*50};},dispose(){colors.disconnect();resize.disconnect();scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material){for(const m of Array.isArray(obj.material)?obj.material:[obj.material])m.dispose();}});renderer.dispose();renderer.domElement.remove();}};
}
