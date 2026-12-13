export const EMO = {
  neutral: {},
  feliz: { Cheerful: .9, "Blink Happy": .35, "にか": .9, "Blush 1": .2 },
  timida: { Sadness: .5, "Blush 1": .7, "Blush 2": 1, Hmm: .5, "Pupil Thin": .2 },
  sorprendida: { Surprised: 1, Higher: .7, Wow: .8, "Pupil Thin": .4 },
  triste: { Sadness: 1, "Tears 1": 1, "Tears 2": .5, Hmm: .5 },
  pensativa: { Serious: .5, Calm: .6, Hmm: .35 },
  enojada: { Anger: 1, "Left Anger": 1, "Right Anger": 1, Slant: .6, "ムッ": .8 },
  nerviosa: { Sadness: .7, "Left Sweat": 1, "Right Sweat": 1, "Blush 1": .6, "Pupil Thin": .4, "へ": .5 },
  enamorada: { Cheerful: .7, Heart: 1, "Blush 2": 1, "Blush 1": .7, "にか": .6 },
  emocionada: { Cheerful: 1, "Star Eye": 1, "Blush 1": .4, Ah: .3, "Pupil Big": .5 },
  obsesionada: { "Highlight None": 1, "Pupil Thin": .8, Stare: .7, Grin: .9, "Deep Face": .7, "Blush 1": .5 },
};
export const VISEMAS = ["Ah", "Oh", "U", "E"];
export const CIERRAN = ["Blink Happy", "Close><", "Wink", "Blink Happy 2"];
export const OCULTOS = /^(eyes(\+| [234])|eye HL)/;
export const TRANSPARENTES = /^(face eyebrow|facial|eye facial)/;
export const REGLAS = [
  [/^face /, "face"], [/^eyes\.002/, "eye"], [/^eye facial/, "eyeF"], [/^eye sclera/, null],
  [/^body arm\+/, "body2"], [/^body socks/, "sock"], [/^body/, "body01b"],
  [/^hair bangs/, "hair1"], [/^hair side/, "hair2"], [/^hair clip/, "clip"], [/^hair back/, "hair3"],
  [/^blouse ribbon/, "bow"], [/^blouse buttons/, null], [/^blouse/, "blouse"], [/^vest/, "vest"],
  [/^(blazer|buttons sleeves)/, "blazer"], [/^skirt/, "skirt"], [/^pants/, "sock"], [/^shoes/, "shoe"],
  [/^facial misc/, "faceF"], [/^facial/, "facials"],
];
export const TOQUES = [
  ["¡Ah! ... e-eso me tomó por sorpresa.", "timida"],
  ["P-por favor... avísame antes de hacer eso.", "nerviosa"],
  ["Ehm... ¿necesitas algo? Aquí estoy.", "feliz"],
  ["No me mires tan fijo... me pongo nerviosa.", "timida"],
  ["Me gusta que me prestes atención... aunque me da vergüenza.", "enamorada"],
];
