export const COOKIE_CONSENT_NAME='vh_cookie_preferences';
export const COOKIE_CONSENT_DAYS=180;
export type CookiePreferences={analytics:boolean;marketing:boolean;external:boolean};
export const defaultCookiePreferences:CookiePreferences={analytics:false,marketing:false,external:false};
export function readCookiePreferences(cookies:string,now=Date.now()):CookiePreferences{
 const value=cookies.split(';').map(part=>part.trim()).find(part=>part.startsWith(COOKIE_CONSENT_NAME+'='));
 if(!value)return {...defaultCookiePreferences};
 try{
  const saved=JSON.parse(decodeURIComponent(value.slice(COOKIE_CONSENT_NAME.length+1)));
  if(saved.version!==1||!Number.isFinite(saved.expires)||saved.expires<=now)return {...defaultCookiePreferences};
  return {analytics:saved.analytics===true,marketing:saved.marketing===true,external:saved.external===true};
 }catch{return {...defaultCookiePreferences};}
}
export function createCookiePreferences(preferences:CookiePreferences,now=Date.now(),secure=false){
 const seconds=COOKIE_CONSENT_DAYS*86400,expires=now+seconds*1000;
 const value=encodeURIComponent(JSON.stringify({version:1,...preferences,expires}));
 return COOKIE_CONSENT_NAME+'='+value+'; Max-Age='+seconds+'; Expires='+new Date(expires).toUTCString()+'; Path=/; SameSite=Lax'+(secure?'; Secure':'');
}
