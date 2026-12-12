'use client';
import {useEffect,useRef,useState} from 'react';
import {createCookiePreferences,defaultCookiePreferences,readCookiePreferences,type CookiePreferences as Preferences} from './cookie-consent';
import {privacyPolicyUrl} from './site-links';
const categories=[
 {key:'analytics',title:'Analytics',description:'Helps us understand visits and improve the website. Optional analytics scripts and cookies only load when you allow this category.'},
 {key:'marketing',title:'Marketing',description:'Allows optional advertising services to measure campaigns and deliver more relevant content.'},
 {key:'external',title:'External content',description:'Allows optional embedded maps and other external services. These providers may receive your IP address and use their own cookies or storage.'},
] as const;
export function CookiePreferences({open,onClose}:{open:boolean;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [preferences,setPreferences]=useState<Preferences>(defaultCookiePreferences);
 useEffect(()=>{
  const element=dialog.current;if(!element)return;
  if(!open){element.close();return;}
  setPreferences(readCookiePreferences(document.cookie));element.showModal();
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;};
 },[open]);
 function save(value:Preferences){
  document.cookie=createCookiePreferences(value,Date.now(),location.protocol==='https:');
  window.dispatchEvent(new CustomEvent('vh-cookie-consent-change',{detail:value}));
  onClose();
 }
 return <dialog ref={dialog} className="vh-cookie-dialog" aria-labelledby="vh-cookie-title" onCancel={onClose}>
  {open&&<><button className="vh-cookie-close" type="button" aria-label="Close cookie preferences" onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><p className="vh-cookie-eyebrow">PRESTIGE ONE</p><h2 id="vh-cookie-title">Cookie preferences</h2><p className="vh-cookie-intro">Choose what you’re comfortable sharing. Optional services stay off until you allow them. You can change your choices any time using the cookie settings icon.</p><a className="vh-cookie-policy" href={privacyPolicyUrl} target="_blank" rel="noopener noreferrer">Privacy policy</a>
   <form onSubmit={event=>{event.preventDefault();save(preferences);}}>
    <div className="vh-cookie-category"><details><summary>Necessary</summary><p>Essential website functions, security and this consent choice. These cannot be switched off here. Your preferences are stored in this browser for up to 180 days.</p></details><span className="vh-cookie-required">Always active</span></div>
    {categories.map(category=><div className="vh-cookie-category" key={category.key}><details><summary>{category.title}</summary><p id={'vh-cookie-'+category.key+'-description'}>{category.description}</p></details><label className="vh-cookie-switch"><input type="checkbox" role="switch" aria-label={category.title+' cookies'} aria-describedby={'vh-cookie-'+category.key+'-description'} checked={preferences[category.key]} onChange={event=>setPreferences(current=>({...current,[category.key]:event.target.checked}))}/><span aria-hidden="true"/></label></div>)}
    <p className="vh-cookie-note">Your choices apply to optional services on this website.</p><div className="vh-cookie-actions"><button type="button" onClick={()=>save({...defaultCookiePreferences})}>Decline optional</button><button type="button" onClick={()=>save({analytics:true,marketing:true,external:true})}>Accept all</button><button type="submit">Save preferences</button></div>
   </form></>}
 </dialog>;
}
