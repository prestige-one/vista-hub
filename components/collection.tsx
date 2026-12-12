'use client';
import {ChevronIcon} from './chevron-icon';

import {useEffect,useRef,useState} from 'react';
import {Photo,ActionLink} from './ui';

import {collectionSpaces as units} from './collection-data';

export function Collection({idPrefix='vh-collection',label='Unit type'}:{idPrefix?:string;label?:string}){
 const [active,setActive]=useState(0);
 const feature=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const element=feature.current;
  if(!element)return;
  let visible=false;
  const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);},{threshold:.15});
  observer.observe(element);
  const timer=window.setInterval(()=>{
   if(visible&&!document.hidden&&!element.closest('[inert]'))setActive(index=>(index+1)%units.length);
  },4000);
  return()=>{observer.disconnect();window.clearInterval(timer);};
 },[active]);
 return <>
  <div className="vh-collection-choices" role="group" aria-label={label}>{units.map((unit,index)=><button type="button" key={unit.name} aria-pressed={active===index} aria-controls={idPrefix+'-feature'} onClick={()=>setActive(index)}><span className="vh-collection-choice-number">0{index+1}</span><span>{unit.name}</span><span className="vh-collection-choice-arrow" aria-hidden="true"><ChevronIcon/></span></button>)}</div>
  <div ref={feature} className="vh-collection-feature" id={idPrefix+'-feature'}>
   <figure className="vh-collection-visual">{units.map((unit,index)=><div className="vh-collection-image" key={unit.image} data-active={active===index} aria-hidden={active!==index}><Photo src={unit.image} alt={active===index?unit.name+' at Vista Hub':''} unoptimized sizes="(max-width: 760px) 100vw, 60vw"/></div>)}{units.map((unit,index)=><figcaption key={unit.name} data-active={active===index} aria-hidden={active!==index}><span>{unit.name}</span><span>0{index+1} / THE COLLECTION</span></figcaption>)}</figure>
   <div className="vh-collection-content" aria-live="polite">{units.map((item,index)=><div key={item.name} className="vh-collection-details" data-active={active===index} aria-hidden={active!==index} inert={active!==index}><p className="vh-collection-kicker">A SPACE FOR YOUR NEXT CHAPTER</p><h3>{item.title}</h3><p className="vh-collection-description">{item.text}</p><dl><div><dt>Configuration</dt><dd>{item.name}</dd></div><div><dt>Highlights</dt><dd>{item.detail}</dd></div><div><dt>Ownership</dt><dd>Freehold</dd></div></dl><ActionLink intent="floor-plans" unit={item.name}>Request floor plans</ActionLink></div>)}</div>
  </div>
 </>;
}




