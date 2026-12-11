// ავტობუსების ნამდვილი ფოტოები: public/images/real/<ფაილი>.webp
// "bus" = ავტობუსი, "salon" = სალონი (ამით ირჩევა ფოტოს აღწერა, alt). ძველი ფოტოები არ წაშალო.
export type Photo = [file: string, kind: "bus" | "salon"];

// მთავარი გვერდის დიდი ფოტო (Hero). „ფანჯრებში“ იგივე ფაილი იტვირთება (უკვე ჩამოტვირთულია, ასლი არ სჭირდება)
export const HERO = "bus-verhoeven-hotel";

// ავტობუსების გვერდი: მბრუნავი წრე (ტელეფონზე თითით ტრიალებს)
export const RING: Photo[] = [
  ["bus-alaibus-sunny", "bus"],
  ["interior-blue-night", "salon"],
  ["bus-verhoeven-hotel", "bus"],
  ["bus-alaibus-night", "bus"],
  ["interior-warm", "salon"],
  ["bus-sarp-border", "bus"],
  ["interior-night-lights", "salon"],
  ["bus-kutaisi-lukoil-night", "bus"],
  ["bus-navy-front", "bus"],
  ["interior-blue", "salon"],
  ["bus-alaibus-front", "bus"],
  ["bus-navy", "bus"]
];

// ავტობუსების გვერდი: გარედან
export const EXTERIOR: Photo[] = [
  ["bus-alaibus-sunny", "bus"],
  ["bus-verhoeven-hotel", "bus"],
  ["bus-alaibus-night", "bus"],
  ["bus-white-forest", "bus"],
  ["bus-kutaisi-lukoil-night", "bus"],
  ["bus-navy-front", "bus"],
  ["bus-gold-front", "bus"],
  ["bus-white-hotel", "bus"],
  ["bus-sarp-border", "bus"],
  ["bus-alaibus-front", "bus"],
  ["bus-gold-side", "bus"],
  ["bus-navy", "bus"],
  ["bus-alaibus-side", "bus"],
  ["bus-white-side", "bus"]
];

// ავტობუსების გვერდი: სალონი
export const INTERIOR: Photo[] = [
  ["interior-blue-night", "salon"],
  ["interior-warm", "salon"],
  ["interior-night-lights", "salon"],
  ["interior-blue", "salon"],
  ["interior-orange", "salon"],
  ["interior-red", "salon"]
];

// დაქირავების გვერდი: პირველი ფოტო დიდია
export const CHARTER: Photo[] = [
  ["bus-alaibus-sunny", "bus"],
  ["bus-verhoeven-hotel", "bus"],
  ["bus-sarp-border", "bus"],
  ["bus-alaibus-night", "bus"],
  ["interior-blue-night", "salon"],
  ["bus-navy-front", "bus"],
  ["interior-warm", "salon"],
  ["bus-kutaisi-lukoil-night", "bus"],
  ["bus-white-hotel", "bus"],
  ["bus-gold-front", "bus"],
  ["interior-night-lights", "salon"]
];

// მთავარი გვერდი: „ფანჯრები“ — მფლობელის არჩეული 10 ფოტო. [ფოტო, ბმული, სათაური, ქვესათაური]
export const WINDOWS: [file: string, href: string, title: string, sub: string][] = [
  ["bus-gold-side","buses","c1","c1t"],
  ["bus-gold-front","buses","bh","w3"],
  ["bus-white-forest","buses","brand","bsub"],
  ["bus-white-hotel","charter","chH","cpS"],
  ["bus-verhoeven-hotel","buses","nv1","am2"],
  ["bus-sarp-border","schedule","nv2","hw1t"],
  ["bus-navy","buses","am1","am3"],
  ["bus-navy-front","parcels","pc","c3t"],
  ["bus-alaibus-night","buses","amh","am5"],
  ["bus-alaibus-sunny","buses","phA","phAt"]
];

// ქალაქის გვერდები (bus/…): 4 ნამდვილი ფოტო, რომ ძებნამ და AI-მ ჩვენი ავტობუსი აჩვენოს (alt ქალაქის სახელით)
export const ROUTE: Photo[] = [
  ["bus-verhoeven-hotel", "bus"],
  ["interior-blue", "salon"],
  ["bus-white-forest", "bus"],
  ["interior-warm", "salon"]
];
