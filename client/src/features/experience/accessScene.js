import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export function createAccessScene(host){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  host.appendChild(renderer.domElement);

  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,40);
  camera.position.set(0,.12,7.8);camera.lookAt(0,.1,0);
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.035);
  scene.environment=environment.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x87949c,1.55));
  const key=new THREE.DirectionalLight(0xfff5dc,3.1);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0x91d9ce,1.7);rim.position.set(4,1,-4);scene.add(rim);

  const enamel=new THREE.MeshPhysicalMaterial({color:0xfffefa,roughness:.2,metalness:.02,clearcoat:1,clearcoatRoughness:.12});
  const glint=new THREE.MeshStandardMaterial({color:'#caa356',roughness:.23,metalness:.76});
  const toothShape=new THREE.Shape();
  toothShape.moveTo(0,.83);toothShape.bezierCurveTo(-.39,1.13,-.98,.95,-.9,.32);
  toothShape.bezierCurveTo(-.84,-.16,-.68,-1.25,-.44,-1.49);toothShape.bezierCurveTo(-.19,-1.66,-.24,-.52,0,-.48);
  toothShape.bezierCurveTo(.24,-.52,.19,-1.66,.44,-1.49);toothShape.bezierCurveTo(.68,-1.25,.84,-.16,.9,.32);
  toothShape.bezierCurveTo(.98,.95,.39,1.13,0,.83);
  const toothGeometry=new THREE.ExtrudeGeometry(toothShape,{depth:.7,bevelEnabled:true,bevelSegments:9,bevelSize:.15,bevelThickness:.19,curveSegments:32,steps:1});
  toothGeometry.translate(0,.13,-.35);
  const tooth=new THREE.Group();scene.add(tooth);
  tooth.add(new THREE.Mesh(toothGeometry,enamel));
  const crown=new THREE.Mesh(new THREE.SphereGeometry(.72,40,28),enamel);crown.position.set(0,.57,.05);crown.scale.set(1,.55,.55);tooth.add(crown);
  for(const x of [-.39,-.14,.14,.39]){const cusp=new THREE.Mesh(new THREE.SphereGeometry(.27,24,18),enamel);cusp.position.set(x,.83,.11);cusp.scale.set(.8,.55,.8);tooth.add(cusp);}
  const shine=new THREE.Mesh(new THREE.SphereGeometry(.055,14,10),glint);shine.position.set(-.55,.72,.58);shine.scale.set(.6,1.8,.3);tooth.add(shine);

  let disposed=false,visible=false,raf=0,last=0,elapsed=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function render(){if(!disposed)renderer.render(scene,camera);}
  const resize=()=>{const width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();render();};
  const size=new ResizeObserver(resize);size.observe(host);
  function tick(now){
    if(disposed||!visible||document.hidden||reduced.matches){raf=0;return;}
    raf=requestAnimationFrame(tick);if(now-last<32)return;
    elapsed+=Math.min((now-last)/1000,.06);last=now;
    tooth.rotation.y=elapsed*.48;tooth.rotation.x=.04+Math.sin(elapsed*.65)*.055;
    render();
  }
  function motion(){cancelAnimationFrame(raf);raf=0;last=performance.now();if(visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick);else render();}
  const view=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);motion();},{threshold:.02});view.observe(host);
  reduced.addEventListener('change',motion);document.addEventListener('visibilitychange',motion);
  const recolor=()=>{glint.color.set(getComputedStyle(document.documentElement).getPropertyValue('--gold-hi').trim()||'#caa356');render();};
  const theme=new MutationObserver(recolor);theme.observe(document.documentElement,{attributes:true,attributeFilter:['style','data-theme','data-palette']});theme.observe(document.head,{childList:true,subtree:true,characterData:true});
  recolor();resize();
  return{dispose(){disposed=true;cancelAnimationFrame(raf);size.disconnect();view.disconnect();theme.disconnect();reduced.removeEventListener('change',motion);document.removeEventListener('visibilitychange',motion);const geometries=new Set(),materials=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(material=>materials.add(material));});geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());environment.dispose();renderer.dispose();renderer.domElement.remove();}};
}
