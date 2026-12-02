import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Seis escenas ilustrativas. Comparten iluminación y materiales, no el mismo modelo.
export function createToothScene(host){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(0,.20,7.6);camera.lookAt(0,0,0);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.03);scene.environment=environment.texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#ffffff','#8caaa0',1.6));const key=new THREE.DirectionalLight('#ffffff',3);key.position.set(-3,5,5);scene.add(key);
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#fffefa',roughness:.23,clearcoat:1,clearcoatRoughness:.12});
 const silver=new THREE.MeshStandardMaterial({color:'#c4d0d1',metalness:.94,roughness:.23});
 const accent=new THREE.MeshStandardMaterial({color:'#227568',metalness:.15,roughness:.35});
 const tissue=new THREE.MeshStandardMaterial({color:'#d4a59e',roughness:.6});
 const canal=new THREE.MeshStandardMaterial({color:'#bb605a',roughness:.45});
 const pale=new THREE.MeshStandardMaterial({color:'#f5d9ce',roughness:.55});
 const enamelShape=new THREE.Shape();enamelShape.moveTo(0,.80);enamelShape.bezierCurveTo(-.44,1.18,-1.02,.94,-.88,.28);enamelShape.bezierCurveTo(-.78,-.18,-.69,-1.25,-.44,-1.45);enamelShape.bezierCurveTo(-.20,-1.60,-.26,-.48,0,-.46);enamelShape.bezierCurveTo(.26,-.48,.20,-1.60,.44,-1.45);enamelShape.bezierCurveTo(.69,-1.25,.78,-.18,.88,.28);enamelShape.bezierCurveTo(1.02,.94,.44,1.18,0,.80);
 const toothGeo=new THREE.ExtrudeGeometry(enamelShape,{depth:.65,bevelEnabled:true,bevelSegments:8,bevelSize:.16,bevelThickness:.22,curveSegments:28,steps:1});toothGeo.translate(0,.2,-.325);
 const mesh=(geo,mat,parent,pos=[0,0,0])=>{const o=new THREE.Mesh(geo,mat);o.position.set(...pos);parent.add(o);return o;};
 const box=(parent,w,h,d,pos,mat=porcelain,r=.1)=>mesh(new RoundedBoxGeometry(w,h,d,4,r),mat,parent,pos);
 const tube=(parent,points,r=.03,mat=silver)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(32,points.length*3),r,10,false),mat,parent);
 const tooth=(parent,position=[0,0,0],scale=1)=>{const g=new THREE.Group();g.position.set(...position);g.scale.setScalar(scale);mesh(toothGeo,porcelain,g);const crown=mesh(new THREE.SphereGeometry(.83,32,24),porcelain,g,[0,.6,0]);crown.scale.set(1,.66,.75);for(const x of [-.4,.4])for(const z of [-.25,.25]){const cusp=mesh(new THREE.SphereGeometry(.4,24,16),porcelain,g,[x,.94,z]);cusp.scale.set(1,.68,.95);}parent.add(g);return g;};
 const sparkle=(parent,pos,scale=.3)=>{const s=new THREE.Shape();s.moveTo(0,1);s.quadraticCurveTo(.13,.14,.8,0);s.quadraticCurveTo(.13,-.14,0,-1);s.quadraticCurveTo(-.13,-.14,-.8,0);s.quadraticCurveTo(-.13,.14,0,1);const o=mesh(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2}),accent,parent,pos);o.scale.setScalar(scale);return o;};
 const groups={};for(const id of ['aesthetic','general','orthodontics','restoration','endodontics','pediatric']){groups[id]=new THREE.Group();groups[id].visible=false;scene.add(groups[id]);}
 // Estética: arco de esmalte y una carilla separada.
 const aesthetic=groups.aesthetic;aesthetic.rotation.set(-.05,-.2,-.06);
 for(let i=0;i<6;i++){const x=(i-2.5)*.43,z=.36-Math.abs(x)*.24;const c=box(aesthetic,.45,.88-Math.abs(x)*.15,.52,[x,.1,z],porcelain,.15);c.rotation.y=-x*.25;}
 const veneer=box(aesthetic,.61,.88,.15,[.70,1.17,.45],porcelain,.16);veneer.rotation.set(.12,-.3,-.24);sparkle(aesthetic,[-1.18,1.05,.3],.29);sparkle(aesthetic,[1.30,-.63,.3],.20);
 // General: diente, espejo de exploración y sonda.
 const general=groups.general;tooth(general,[-.8,-.12,0],.63).rotation.z=.10;
 const mirror=new THREE.Group();mirror.position.set(.7,-.2,.15);mirror.rotation.z=-.40;general.add(mirror);
 mesh(new THREE.CylinderGeometry(.09,.07,1.8,28),silver,mirror,[0,-.62,0]);const grip=mesh(new THREE.CylinderGeometry(.12,.12,.75,28),accent,mirror,[0,-.94,0]);
 mesh(new THREE.TorusGeometry(.54,.045,12,64),silver,mirror,[0,.73,0]);mesh(new THREE.CircleGeometry(.52,64),new THREE.MeshStandardMaterial({color:'#d5e6e3',metalness:1,roughness:.08,side:THREE.DoubleSide}),mirror,[0,.73,-.015]);
 tube(general,[[-1.55,-1.24,.15],[-1.30,-.55,.15],[-1.13,.2,.2],[-1.35,.63,.2],[-1.18,.84,.23]],.035);sparkle(general,[1.15,1.4,.2],.15);
 // Ortodoncia: fila de dientes con brackets y arco metálico.
 const ortho=groups.orthodontics;ortho.rotation.set(-.05,-.12,-.08);box(ortho,3.0,.55,.46,[0,.55,-.2],tissue,.22);
 const wire=[];for(let i=0;i<5;i++){const x=(i-2)*.57,z=.32-Math.abs(x)*.16;const c=box(ortho,.57,1.0-Math.abs(x)*.10,.62,[x,.12,z],porcelain,.17);c.rotation.y=-x*.18;box(ortho,.28,.24,.12,[x,.06,z+.37],silver,.04);const band=mesh(new THREE.TorusGeometry(.13,.025,10,28),accent,ortho,[x,.06,z+.44]);band.scale.set(1,.78,1);wire.push([x,.06,z+.49]);}tube(ortho,wire,.027,silver);
 // Rehabilitación: corona separada de una base de titanio roscada.
 const restoration=groups.restoration;restoration.rotation.set(.05,-.32,-.15);
 mesh(new THREE.CylinderGeometry(.22,.14,1.50,32),silver,restoration,[0,-.65,0]);
 const helix=Array.from({length:170},(_,i)=>{const t=i/169,a=t*Math.PI*16;return[Math.cos(a)*(.19+t*.07),-1.35+t*1.40,Math.sin(a)*(.19+t*.07)];});tube(restoration,helix,.052,silver);
 mesh(new THREE.CylinderGeometry(.27,.22,.33,32),silver,restoration,[0,.22,0]);
 const crownGroup=new THREE.Group();crownGroup.position.y=1.12;restoration.add(crownGroup);box(crownGroup,1.08,.76,.94,[0,0,0],porcelain,.24);for(const x of [-.28,.28])for(const z of [-.23,.23]){const c=mesh(new THREE.SphereGeometry(.29,24,18),porcelain,crownGroup,[x,.34,z]);c.scale.y=.65;}
 // Endodoncia: sección ilustrativa del interior y una lima de tratamiento.
 const endo=groups.endodontics;endo.rotation.set(.04,-.08,-.10);mesh(toothGeo,porcelain,endo);
 const cut=mesh(new THREE.ShapeGeometry(enamelShape,32),pale,endo,[0,.20,.56]);cut.scale.set(.82,.85,1);
 const chamber=mesh(new THREE.SphereGeometry(.29,24,18),canal,endo,[0,.60,.59]);chamber.scale.set(1,.65,.15);
 tube(endo,[[0,.65,.63],[0,.10,.63],[-.25,-.5,.63],[-.40,-.98,.63]],.045,canal);tube(endo,[[0,.3,.63],[.15,-.1,.63],[.33,-.65,.63],[.40,-.98,.63]],.045,canal);
 const file=new THREE.Group();file.position.set(.16,1.45,.7);file.rotation.z=-.12;endo.add(file);mesh(new THREE.CylinderGeometry(.105,.105,.39,20),accent,file,[0,0,0]);mesh(new THREE.CylinderGeometry(.012,.024,.90,12),silver,file,[0,-.64,0]);
 // Odontopediatría: una pequeña sonrisa y un cepillo con cerdas visibles.
 const pediatric=groups.pediatric;tooth(pediatric,[-.55,.03,0],.68).rotation.z=.12;
 const brush=new THREE.Group();brush.position.set(.95,-.1,.2);brush.rotation.z=-.30;pediatric.add(brush);box(brush,.24,1.45,.20,[0,-.37,0],accent,.10);box(brush,.14,.54,.13,[0,.52,0],porcelain,.06);box(brush,.39,.62,.20,[0,1.03,0],accent,.13);
 for(let x=-1;x<=1;x++)for(let j=0;j<5;j++){const b=mesh(new THREE.CylinderGeometry(.035,.035,.21,8),porcelain,brush,[x*.09,.84+j*.09,.18]);b.rotation.x=Math.PI/2;}
 sparkle(pediatric,[-1.1,1.15,.4],.23);const toy=mesh(new THREE.TorusGeometry(.24,.075,12,36),accent,pediatric,[.50,-1.35,.2]);toy.rotation.x=.3;
 let active=groups.aesthetic,disposed=false,visible=false,raf=0,last=0,time=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function render(){if(!disposed)renderer.render(scene,camera);}
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();};const size=new ResizeObserver(resize);size.observe(host);
 function tick(now){if(disposed||!visible||document.hidden||reduced.matches){raf=0;return;}raf=requestAnimationFrame(tick);if(now-last<32)return;time+=Math.min((now-last)/1000,.06);last=now;active.position.y=Math.sin(time*.8)*.045;active.rotation.y=-.15+Math.sin(time*.5)*.15;crownGroup.position.y=1.12+Math.sin(time)*.06;veneer.position.y=1.17+Math.sin(time)*.05;render();}
 const motion=()=>{cancelAnimationFrame(raf);last=performance.now();if(visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick);};const view=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);motion();});view.observe(host);reduced.addEventListener('change',motion);document.addEventListener('visibilitychange',motion);
 const colors=()=>{accent.color.set(getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()||'#227568');render();};const theme=new MutationObserver(colors);theme.observe(document.head,{childList:true,subtree:true,characterData:true});colors();resize();
 return{select(id){Object.entries(groups).forEach(([key,g])=>g.visible=key===id);active=groups[id]||groups.general;active.visible=true;render();},dispose(){disposed=true;cancelAnimationFrame(raf);size.disconnect();view.disconnect();theme.disconnect();reduced.removeEventListener('change',motion);document.removeEventListener('visibilitychange',motion);const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());environment.dispose();renderer.dispose();renderer.domElement.remove();}};
}