export const TEXTS = {
  hy: [
    "արագ տպագրությունը սովորում ենք ամեն օր փոքր քայլերով",
    "հայերեն և անգլերեն ստեղնաշարով գրելը դառնում է սովորություն",
    "ճշգրտությունն ավելի կարևոր է քան պարզապես շատ արագ սեղմելը",
    "շարժիր հրթիռը դեպի արևը և պահիր ռիթմը առանց սխալների",
    "ամեն ճշգրիտ բառ բարձրացնում է կոմբոն և մաքրում մտքերը",
  ],
  en: [
    "typing fast comes from steady rhythm and clean accuracy",
    "switch between armenian and english anytime during practice",
    "speed grows when your hands stop looking at the keyboard",
    "short bursts every day beat long sessions once a week",
    "precision builds confidence before raw speed ever matters",
  ],
};

export const FALLING_WORDS = {
  hy: [
    "արև", "կրակ", "լույս", "հրթիռ", "քամի", "ամպ", "աստղ", "շող",
    "ճանապարհ", "արագություն", "հաղթանակ", "վահան", "կայծ", "լեռ",
    "գիշեր", "օր", "բառ", "միտք", "ռիթմ", "փայլ", "տիեզերք", "ուժ",
  ],
  en: [
    "solar", "blaze", "orbit", "laser", "pulse", "comet", "shield", "nova",
    "spark", "drift", "vector", "cipher", "alias", "kernel", "surge", "zenith",
    "strike", "photon", "nebula", "chrono", "phantom", "ignition",
  ],
};

export const DIGRAPH_MAP = {
  sh: "շ",
  ch: "ճ",
  gh: "ղ",
  dz: "ձ",
  ev: "և",
  vo: "ո",
};

export const PHONETIC_MAP = {
  a: "ա",
  b: "բ",
  g: "գ",
  d: "դ",
  e: "ե",
  z: "զ",
  y: "ը",
  t: "թ",
  j: "ժ",
  i: "ի",
  l: "լ",
  x: "խ",
  c: "ծ",
  k: "կ",
  h: "հ",
  m: "մ",
  n: "ն",
  p: "պ",
  r: "ր",
  s: "ս",
  v: "վ",
  w: "ւ",
  q: "ք",
  o: "օ",
  f: "ֆ",
};

export const CHAR_TO_KEY = {
  ...Object.fromEntries(Object.entries(PHONETIC_MAP).map(([k, v]) => [v, k])),
  ...Object.fromEntries(Object.entries(DIGRAPH_MAP).map(([k, v]) => [v, k])),
  ռ: "r",
  է: "e",
  չ: "ch",
  ջ: "j",
  փ: "p",
  ց: "c",
  յ: "y",
};

export const KEYBOARD_ROWS = {
  en: [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ],
  hy: [
    ["է", "թ", "փ", "ձ", "ջ", "և", "ր", "չ", "ճ", "ժ", "ի"],
    ["ա", "ս", "դ", "ֆ", "գ", "հ", "յ", "կ", "լ", "խ", "ծ"],
    ["զ", "ղ", "ց", "վ", "բ", "ն", "մ", "շ", "ո", "ռ", "ը"],
  ],
};