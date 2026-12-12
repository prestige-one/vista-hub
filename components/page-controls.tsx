'use client';
import {useState} from 'react';
import {CookiePreferences} from './cookie-preferences';
export function PageControls(){
 const [cookiesOpen,setCookiesOpen]=useState(false);
 return <><div className="vh-page-controls" aria-label="Page tools"><button className="vh-page-top" type="button" aria-label="Scroll to top" title="Back to top" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button><button className="vh-page-cookies" type="button" aria-label="Cookie preferences" title="Cookie preferences" aria-haspopup="dialog" onClick={()=>setCookiesOpen(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a4 4 0 0 1-4-4 4 4 0 0 1-4-4A8 8 0 1 0 20 12Z"/><circle cx="8" cy="11" r=".7"/><circle cx="12" cy="15" r=".7"/><circle cx="7" cy="16" r=".7"/></svg></button></div><CookiePreferences open={cookiesOpen} onClose={()=>setCookiesOpen(false)}/></>;
}
