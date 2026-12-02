import React,{useEffect,useRef,useState} from 'react';
import Illustration from '@/components/Illustration.jsx';

export default function ToothSculpture({selected='general'}){
  const host=useRef(),scene=useRef(),[ready,setReady]=useState(false);
  useEffect(()=>{let cancelled=false;
    import('./toothScene.js').then(({createToothScene})=>{if(cancelled)return;try{scene.current=createToothScene(host.current);setReady(true);}catch{setReady(false);}}).catch(()=>{if(!cancelled)setReady(false);});
    return()=>{cancelled=true;scene.current?.dispose();scene.current=null;};
  },[]);
  useEffect(()=>scene.current?.select(selected),[selected,ready]);
  return <div className={`tooth-sculpture ${ready?'is-ready':''}`} data-visual={selected} aria-hidden="true"><div className="tooth-orbit"/><div className="tooth-orbit orbit-two"/><span className="tooth-glint">+</span><span className="tooth-glint glint-two">+</span><div className="tooth-webgl" ref={host}/>{!ready&&<Illustration name={selected==='pediatric'?'planes-familiar':selected==='aesthetic'?'equipo-cuidado':selected==='general'?'planes-revision':'planes-completo'}/>}<span className="tooth-plinth"/></div>;
}
