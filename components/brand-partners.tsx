import Image from 'next/image';
import hilton from '../public/images/v2/icons/hil-1.webp';
import fauchon from '../public/images/v2/icons/Fau.webp';
import afa from '../public/images/v2/icons/AFA-lo.webp';

const brands=[
 {image:hilton,name:'Hilton Residences Dubai Maritime City'},
 {image:fauchon,name:'Fauchon Residences by Prestige One'},
 {image:afa,name:'Prestige One Developments, regional sponsor of the Argentina national team'},
];

export function BrandPartners(){
 return <section className="vh-brand-partners" aria-labelledby="vh-brand-partners-title">
  <h3 id="vh-brand-partners-title">Our Global Brands &amp; Partners</h3>
  <div className="vh-brand-partners-logos">{brands.map(brand=><div key={brand.name} className="vh-brand-partners-logo"><Image src={brand.image} alt={brand.name} unoptimized loading="lazy"/></div>)}</div>
 </section>;
}
