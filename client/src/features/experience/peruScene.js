import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import geography from '@/assets/geografia/departamentos.json';
import { BRANCHES } from '@shared/experience.js';

const xy = (lon, lat) => [(lon + 75.6) * .988, lat + 9.1];

// Geometría departamental de referencia, guardada localmente para no consultar un mapa externo.
export function createPeruScene(host, labels, selectedId, initialAreaCode, onAreaSelect) {
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.72;
  host.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.style.cursor='crosshair';
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-10,10,10,-10,.1,100);
  camera.position.set(0,0,35);camera.lookAt(0,0,0);
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05);
  scene.environment=env.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x647887,.75));
  const sun=new THREE.DirectionalLight(0xffecd2,1.25);sun.position.set(-8,12,20);scene.add(sun);
  const root=new THREE.Group();root.rotation.set(-.30,-.38,-.14);scene.add(root);
  const palette={navy:new THREE.Color(0x122c3d),gold:new THREE.Color(0xcaa356)};
  const side=new THREE.MeshStandardMaterial({color:0x8d7042,roughness:.38,metalness:.36});
  const lineMaterials=new Set(),areas=[],areaMeshes=[];

  geography.features.forEach((feature,index)=>{
    const code=feature.properties.FIRST_IDDP;
    const material=new THREE.MeshBasicMaterial({color:palette.navy,toneMapped:false});
    const edge=new THREE.LineBasicMaterial({color:palette.gold,transparent:true,opacity:.62});
    lineMaterials.add(edge);
    const area={code,index,material,edge,meshes:[]};areas.push(area);
    const polygons=feature.geometry.type==='MultiPolygon'?feature.geometry.coordinates:[feature.geometry.coordinates];
    polygons.forEach(poly=>{
      const shape=new THREE.Shape(poly[0].map(p=>new THREE.Vector2(...xy(...p))));
      poly.slice(1).forEach(ring=>shape.holes.push(new THREE.Path(ring.map(p=>new THREE.Vector2(...xy(...p))))));
      const geometry=new THREE.ExtrudeGeometry(shape,{depth:.55,bevelEnabled:true,bevelSegments:2,bevelSize:.025,bevelThickness:.025,steps:1});
      const mesh=new THREE.Mesh(geometry,[material,side]);mesh.userData.departmentCode=code;root.add(mesh);area.meshes.push(mesh);areaMeshes.push(mesh);
      poly.forEach(ring=>{
        const points=ring.map(p=>new THREE.Vector3(...xy(...p),.62));
        const contour=new THREE.BufferGeometry().setFromPoints(points);
        root.add(new THREE.LineLoop(contour,edge));
      });
    });
  });

  const toothShape=new THREE.Shape();
  toothShape.moveTo(0,.48);toothShape.bezierCurveTo(-.18,.68,-.51,.55,-.46,.20);
  toothShape.bezierCurveTo(-.43,-.03,-.36,-.48,-.24,-.56);toothShape.bezierCurveTo(-.11,-.6,-.14,-.14,0,-.15);
  toothShape.bezierCurveTo(.14,-.14,.11,-.6,.24,-.56);toothShape.bezierCurveTo(.36,-.48,.43,-.03,.46,.2);
  toothShape.bezierCurveTo(.51,.55,.18,.68,0,.48);
  const toothGeo=new THREE.ExtrudeGeometry(toothShape,{depth:.3,bevelEnabled:true,bevelSegments:5,bevelSize:.10,bevelThickness:.10,steps:1,curveSegments:20});
  const porcelain=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.18,metalness:.05,clearcoat:1,clearcoatRoughness:.14});
  const gold=new THREE.MeshStandardMaterial({color:0xcaa356,roughness:.2,metalness:.8});
  const pins=BRANCHES.map(b=>{
    const group=new THREE.Group();group.position.set(...xy(b.lon,b.lat),.80);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.63,.035,12,48),gold);ring.position.z=-.14;group.add(ring);
    const tooth=new THREE.Group();tooth.rotation.set(.08,-.24,.1);tooth.add(new THREE.Mesh(toothGeo,porcelain));
    const crown=new THREE.Mesh(new THREE.SphereGeometry(.43,28,20),porcelain);crown.scale.set(1,.75,.8);crown.position.set(0,.22,.2);tooth.add(crown);
    for(const x of [-.2,.2]){const cusp=new THREE.Mesh(new THREE.SphereGeometry(.23,20,16),porcelain);cusp.scale.set(1,.9,.95);cusp.position.set(x,.41,.22);tooth.add(cusp);}
    group.add(tooth);root.add(group);return{id:b.id,group,ring,tooth};
  });

  let width=1,height=1,disposed=false,raf=0,selectedAreaCode=initialAreaCode;
  function paintAreas(){
    areas.forEach((area,i)=>{
      const selected=area.code===selectedAreaCode;
      const base=palette.navy.clone().lerp(palette.gold,.035+(i%4)*.012);
      area.material.color.copy(selected?palette.gold.clone().lerp(new THREE.Color(0xffffff),.14):base);
      area.edge.color.copy(palette.gold);area.edge.opacity=selected?.96:.58;
    });
  }
  function render(){
    if(disposed)return;scene.updateMatrixWorld();renderer.render(scene,camera);
    pins.forEach(p=>{const v=p.group.getWorldPosition(new THREE.Vector3()).project(camera),el=labels[p.id];if(el){el.style.left=`${(v.x*.5+.5)*width}px`;el.style.top=`${(-v.y*.5+.5)*height}px`;}});
  }
  function select(id){pins.forEach(p=>{const active=p.id===id;p.group.scale.setScalar(active?1.18:.88);p.ring.visible=active;});render();}
  function selectArea(code){selectedAreaCode=code;paintAreas();render();}
  const resize=()=>{width=host.clientWidth;height=host.clientHeight;const halfH=10.5;camera.left=-halfH*width/height;camera.right=halfH*width/height;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();renderer.setSize(width,height);render();};
  const observer=new ResizeObserver(resize);observer.observe(host);

  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let pointerDown=null;
  const onPointerDown=e=>{if(e.button!==0)return;pointerDown={x:e.clientX,y:e.clientY};};
  const onPointerUp=e=>{
    if(!pointerDown)return;const moved=Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y);pointerDown=null;if(moved>6)return;
    const rect=renderer.domElement.getBoundingClientRect();pointer.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
    raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(areaMeshes,false)[0];
    if(hit){const code=hit.object.userData.departmentCode;selectArea(code);onAreaSelect?.(code);}
  };
  renderer.domElement.addEventListener('pointerdown',onPointerDown);renderer.domElement.addEventListener('pointerup',onPointerUp);

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let spinFrame=0,visible=false,lastFrame=0,rotation=0;
  function spin(now){if(disposed||!visible||document.hidden||reduced.matches){spinFrame=0;return;}spinFrame=requestAnimationFrame(spin);if(now-lastFrame<32)return;rotation+=Math.min((now-lastFrame)/1000,.06)*.52;lastFrame=now;pins.forEach((p,i)=>{p.tooth.rotation.y=-.24+rotation+i*.32;p.tooth.rotation.x=.08+Math.sin(rotation+i)*.055;});render();}
  function motion(){cancelAnimationFrame(spinFrame);spinFrame=0;lastFrame=performance.now();if(visible&&!document.hidden&&!reduced.matches)spinFrame=requestAnimationFrame(spin);}
  const visibility=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);motion();},{threshold:.01});visibility.observe(host);
  reduced.addEventListener('change',motion);document.addEventListener('visibilitychange',motion);
  const move=e=>{if(reduced.matches||e.pointerType==='touch')return;const rect=host.getBoundingClientRect();root.rotation.y=-.38+(e.clientX-rect.left-width/2)/width*.14;root.rotation.x=-.30+(e.clientY-rect.top-height/2)/height*.08;cancelAnimationFrame(raf);raf=requestAnimationFrame(render);};
  host.addEventListener('pointermove',move);
  const colors=()=>{const css=getComputedStyle(document.documentElement);palette.navy.set(css.getPropertyValue('--navy').trim()||'#122c3d');palette.gold.set(css.getPropertyValue('--gold').trim()||'#caa356');side.color.copy(palette.gold).multiplyScalar(.68);gold.color.copy(palette.gold);paintAreas();render();};
  const theme=new MutationObserver(colors);theme.observe(document.documentElement,{attributes:true,attributeFilter:['style','data-theme','data-palette']});theme.observe(document.head,{childList:true,subtree:true,characterData:true});
  resize();select(selectedId);selectArea(initialAreaCode);colors();

  return{select,selectArea,dispose(){disposed=true;cancelAnimationFrame(raf);cancelAnimationFrame(spinFrame);visibility.disconnect();reduced.removeEventListener('change',motion);document.removeEventListener('visibilitychange',motion);observer.disconnect();theme.disconnect();host.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerdown',onPointerDown);renderer.domElement.removeEventListener('pointerup',onPointerUp);const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());env.dispose();renderer.dispose();renderer.domElement.remove();}};
}
