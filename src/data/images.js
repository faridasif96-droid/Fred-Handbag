// Every image comes from the Fred Handbag Paper file. Full-size originals live in
// design-originals/; `npm run images` writes compressed WebP copies to public/images/.
// Files are referenced by their original names and served as .webp.
const ASSET_BASE = '/images/';

export const img = (file) => `${ASSET_BASE}${file.replace(/\.(png|jpe?g)$/i, '.webp')}`;

export const images = {
  homeHero: img('7DTJNGN6CG2YVAAB53WBRRHVVE.png'),
  homeHeroMobile: img('26Y58DPAH5AHFYWEARGD94VZ37.png'),
  homeLifestyleMobile: img('2Y8P85FYPHDG1HCFC8XZS0K96V.png'),
  checkoutBg: img('0GDMQF77793A7HHXCPKE2328PQ.jpg'),
  confirmationBg: img('0W25V46Y7DR9ZX82EE7C8CAYPQ.jpg'),
  confirmationMap: img('1HFG3T4FCRAEQ3J96F9BJP1ESP.png'),
  aboutHero: img('4P3Z61TGPBB1CYXDW4TND26M6H.png'),
  aboutIcons: [
    img('2D33VTNMBWZFQ3A00ZA8WW9RWP.png'),
    img('6V2R6KG5RJN5276VJ5E2QJNG8W.png'),
    img('1TYWC0TVQBSHGH5KYGMNKC610S.png'),
  ],
  featureLeather: img('1ZXS6NS2SAD442EXJN8K9S5M9G.jpg'),
  featureQuality: img('098K9MCBCR0YN32B0V1RAG0VZJ.jpg'),
  featureWarranty: img('6CDNSEP2291VBG919ACFG03HHF.jpg'),
  orderThumbs: {
    carryall: img('05N31WX0EMSZ57T00V8VWWSHZ2.png'),
    hobo: img('variant-monaco-hobo-tan.png'),
  },
};
