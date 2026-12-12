import {SocialIcon} from './social-icon';
const socials=[
 {name:'Facebook',icon:'facebook',url:'https://www.facebook.com/ByPrestigeOne/'},
 {name:'LinkedIn',icon:'linkedin',url:'https://www.linkedin.com/company/byprestigeone'},
 {name:'Instagram',icon:'instagram',url:'https://www.instagram.com/byprestigeone/'},
 {name:'YouTube',icon:'youtube',url:'https://www.youtube.com/@byprestigeone'},
 {name:'WhatsApp',icon:'whatsapp',url:'https://wa.me/971523412936'},
 {name:'X',icon:'x',url:'https://x.com/ByPrestigeOne'},
] as const;
export function FooterSocials(){
 return <nav className="vh-site-footer-socials" aria-label="Follow Prestige One">{socials.map(social=><a key={social.icon} href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.name}><SocialIcon name={social.icon}/></a>)}</nav>;
}
