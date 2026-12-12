'use client';
import {useEffect,useState} from 'react';
import {LeadPopupTrigger} from './lead-popup-trigger';
import {VistaLogo} from './vista-logo';
import {SocialIcon} from './social-icon';

export function Navigation() {
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false);
 useEffect(()=>{
  const hero=document.getElementById('top');
  if(!hero)return;
  const observer=new IntersectionObserver(([entry])=>setScrolled(!entry.isIntersecting),{rootMargin:'-80px 0px 0px'});
  observer.observe(hero);
  return ()=>observer.disconnect();
 },[]);
 return <header className={'vh-header'+(scrolled?' vh-header-scrolled':'')}><div className="vh-container vh-header-inner"><a href="#top" className="vh-wordmark" aria-label="Vista Hub home"><VistaLogo priority/></a><nav id="vh-navigation" className={'vh-nav'+(open?' vh-nav-open':'')} aria-label="Main navigation" onClick={event=>{if((event.target as HTMLElement).closest('.vh-header-cta'))setOpen(false);}}>{[['Location','location'],['Offices','offices'],['Amenities','amenities']].map(([label,id])=><a key={id} href={'#'+id} onClick={()=>setOpen(false)}>{label}</a>)}<LeadPopupTrigger className="vh-header-cta" intent="early-access">Secure Early Access</LeadPopupTrigger></nav><a className="vh-header-whatsapp" href="https://wa.me/+971523412936" target="_blank" rel="noopener noreferrer" aria-label="Contact us on WhatsApp" title="WhatsApp"><SocialIcon name="whatsapp"/></a><button type="button" className="vh-menu" aria-label={open?'Close menu':'Open menu'} aria-controls="vh-navigation" aria-expanded={open} onClick={()=>setOpen(!open)}><svg className="vh-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">{open?<path d="m6 6 12 12M18 6 6 18"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}</svg></button></div></header>;
}



