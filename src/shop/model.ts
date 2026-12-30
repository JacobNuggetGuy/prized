export type Category = 'Tag' | 'Wallpaper' | 'Font' | 'Extra';
type ThemeColor = { background: string; text: string; accent: string };
export type ShopItem = {
  id: string; title: string; category: Category; price: number; detail: string; color?: ThemeColor; font?: 'editorial' | 'mono';
};
export const shopItems: ShopItem[] = [
  {id:'tag',title:'Waterfront badge',category:'Tag',price:20,detail:'The original Waterfront profile tag.',color:{background:'#A21F46',text:'#FFF8F6',accent:'#E9A3BD'}},
  {id:'baggin',title:'Baggin’ Boss',category:'Tag',price:10,detail:'For keeping the line moving.',color:{background:'#B7EBE2',text:'#123E38',accent:'#69BDAF'}},
  {id:'milkshake',title:'Milkshake Monster',category:'Tag',price:25,detail:'A bright berry tag for dessert fans.',color:{background:'#6C204C',text:'#FFF3F9',accent:'#E393B6'}},
  {id:'second-mile',title:'Second-Mile Superstar',category:'Tag',price:12,detail:'A blue tag with a little extra shine.',color:{background:'#D6E4FE',text:'#263A62',accent:'#8FADE0'}},
  {id:'cow-crew',title:'Cow-Approved Crew',category:'Tag',price:10,detail:'High contrast and easy to spot.',color:{background:'#29252D',text:'#FFFFFF',accent:'#BAAEC0'}},
  {id:'custom-tag',title:'Custom tag',category:'Tag',price:15,detail:'Write a one-of-a-kind title for your profile.',color:{background:'#FFE2B7',text:'#532B16',accent:'#DD9352'}},
  {id:'classic',title:'Classic',category:'Wallpaper',price:0,detail:'The clean Waterfront profile.',color:{background:'#F5E8E8',text:'#471B2D',accent:'#DEA3B5'}},
  {id:'ocean',title:'Ocean',category:'Wallpaper',price:5,detail:'Deep blue with a soft tidal pattern.',color:{background:'#123E53',text:'#ECF9FF',accent:'#32A9B3'}},
  {id:'rose',title:'Rosé',category:'Wallpaper',price:30,detail:'Warm rose with a brushed blush accent.',color:{background:'#59223C',text:'#FFF4F8',accent:'#D7809C'}},
  {id:'gold',title:'Gold Rush',category:'Wallpaper',price:6,detail:'Honey and amber with a warm glow.',color:{background:'#FFE1A4',text:'#452B15',accent:'#E89631'}},
  {id:'sunrise',title:'Sunrise',category:'Wallpaper',price:5,detail:'Warm coral and peach.',color:{background:'#812940',text:'#FFF5F2',accent:'#FF9762'}},
  {id:'night',title:'Midnight',category:'Wallpaper',price:30,detail:'Deep slate with a soft indigo accent.',color:{background:'#182236',text:'#F1F6FF',accent:'#6381C3'}},
  {id:'font',title:'Editorial type',category:'Font',price:25,detail:'Classic serif headings on your public profile.',font:'editorial'},
  {id:'mono',title:'Retro mono',category:'Font',price:8,detail:'Bold monospaced profile headings.',font:'mono'},
  {id:'playlist',title:'Extra playlist slot',category:'Extra',price:15,detail:'Add a second song link.'},
];
export const shopItem = (id?: string) => shopItems.find((item) => item.id === id);
export const tagKey = (text: string) => text.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
export type PublicProfile = {
  photo?: string;
  tag?: string;
  wallpaper?: string;
  font?: string;
  customTag?: string;
  birthday?: string;
  showBirthday?: boolean;
  showAge?: boolean;
};
