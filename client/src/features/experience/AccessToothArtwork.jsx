import React,{useEffect,useRef,useState} from 'react';

export default function AccessToothArtwork(){
  const container=useRef(null),host=useRef(null),scene=useRef(null),[ready,setReady]=useState(false);
  useEffect(()=>{
    let cancelled=false;
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      observer.disconnect();
      import('./accessScene.js').then(({createAccessScene})=>{
        if(cancelled)return;
        try{scene.current=createAccessScene(host.current);setReady(true);}catch{setReady(false);}
      }).catch(()=>setReady(false));
    },{rootMargin:'180px'});
    observer.observe(container.current);
    return()=>{cancelled=true;observer.disconnect();scene.current?.dispose();scene.current=null;};
  },[]);
  return <div className={`access-tooth-art ${ready?'is-ready':''}`} ref={container} aria-hidden="true">
    <svg className="access-tooth-fallback" viewBox="0 0 220 270" fill="none">
      <defs><linearGradient id="access-enamel" x1="42" y1="25" x2="186" y2="244" gradientUnits="userSpaceOnUse"><stop stopColor="#fff"/><stop offset=".58" stopColor="#fffefa"/><stop offset="1" stopColor="#d4e2df"/></linearGradient></defs>
      <path d="M110 32c-19-18-54-22-73-2-24 26-3 73 8 110 9 29 11 89 30 99 14 8 17-58 35-59 18 1 21 67 35 59 19-10 21-70 30-99 11-37 32-84 8-110-19-20-54-16-73 2Z" fill="url(#access-enamel)" stroke="#fff" strokeWidth="5"/>
      <path d="M80 57c17 10 43 10 60 0" stroke="#fff" strokeOpacity=".78" strokeWidth="8" strokeLinecap="round"/>
    </svg>
    <div className="access-scene-host" ref={host}/>
  </div>;
}
