import React from 'react';
import {Check,CalendarDays} from 'lucide-react';
export default function CareArtwork(){
 return <div className="care-artwork" aria-hidden="true"><span className="care-orbit"/><div className="care-calendar-back"/><div className="care-calendar"><span className="care-calendar-brand">TUPLUS <CalendarDays size={17}/></span><span className="care-calendar-heading">Un momento<br/>para ti.</span><div className="care-calendar-grid">{Array.from({length:14},(_,i)=><i key={i} className={i===9?'chosen':''}>{i===9?<Check size={16}/>:null}</i>)}</div></div><span className="care-check"><Check size={27}/></span></div>;
}
