export const amenityCategories = ['Business','Social','Wellness','Outdoors'] as const;
export type AmenitySpace = {id:string;title:string;category:typeof amenityCategories[number];image:string;video?:string;description:string};
export const amenitySpaces:readonly AmenitySpace[] = [
 {id:'mini-golf',title:'Mini-Golf',category:'Outdoors',image:'v2/mini-golf.webp',description:'A little friendly competition, a change of pace.'},
 {id:'prestige-fitness',title:'Prestige Fitness',category:'Wellness',image:'v2/Fitness-Studio.webp',description:'Make movement part of your working day.'},
 {id:'wellness-area',title:'Wellness Area',category:'Wellness',image:'v2/Wellness-Area.webp',description:'Pause, reset and return with a fresh perspective.'},
 {id:'foosball',title:'Foosball',category:'Social',image:'v2/Games-Lounge.webp',description:'Step away from the desk and connect through play.'},
 {id:'pool-table',title:'Pool Table',category:'Social',image:'v2/Games-Area.webp',description:'Take a break with a little friendly competition.'},
 {id:'garden-terrace',title:'Garden Terrace',category:'Outdoors',image:'v2/Aqua-Vista.webp',description:'A refreshing perspective, above the everyday.'},
 {id:'aqua-vista',title:'Aqua Vista',category:'Outdoors',image:'v2/Aqua-Vista2.webp',description:'A refreshing retreat to pause and unwind.'},
 {id:'garden-lounge',title:'Garden Lounge',category:'Outdoors',image:'v2/Garden-Lounge.webp',description:'A peaceful garden setting to relax and reconnect.'},
 {id:'relaxation-lounge',title:'Relaxation Lounge',category:'Wellness',image:'v2/Relaxation-Lounge.webp',description:'A quiet space to pause, unwind and recharge.'},
 {id:'grill-pavilion',title:'Grill Pavilion',category:'Outdoors',image:'v2/Grill-Pavilion.webp',description:'Open-air dining, shared with good company.'},
 {id:'open-air-fitness-deck',title:'Open-Air Fitness Deck',category:'Outdoors',image:'v2/Open-Air_Fitness_Deck.webp',description:'An open-air space for movement and balance.'},
];