// Lore dataset (typed by inference)
// status: confirmed | unconfirmed | speculative
// confirmed = announced by Marvel Studios (SDCC 2024 Hall H; 26 Mar 2025 cast livestream).
// spoil: production id that must be "watched" to reveal `last` (last known status).
const MARVEL_CAST = "https://www.techradar.com/streaming/entertainment/marvels-avengers-doomsday-hub";
export interface Character { n: string; a: string; u: import("./productions").UniKey; s: "confirmed" | "unconfirmed" | "speculative"; ap: string[]; path: string; src: string | null; note?: string; last: string; spoil: string | null }
export const CHARACTERS: Character[] = [
  { n:"Victor von Doom", a:"Robert Downey Jr.", u:"mcu", s:"confirmed", ap:["first-steps"], path:"doom", src:"https://www.marvel.com/movies",
    note:"Announced at San Diego Comic-Con, July 2024.", last:"Not yet seen in the MCU on screen at time of writing.", spoil:null },
  { n:"Thor", a:"Chris Hemsworth", u:"mcu", s:"confirmed", ap:["avengers","ragnarok","infinity-war","endgame"], path:"avengers", src:MARVEL_CAST,
    last:"Left Earth with the Guardians, later took on a guardian role of his own.", spoil:"endgame" },
  { n:"Loki", a:"Tom Hiddleston", u:"mcu", s:"confirmed", ap:["avengers","loki-s1","loki-s2"], path:"loki", src:MARVEL_CAST,
    last:"Took his place at the heart of the timelines, holding the multiverse together.", spoil:"loki-s2" },
  { n:"Sam Wilson / Captain America", a:"Anthony Mackie", u:"mcu", s:"confirmed", ap:["winter-soldier","fws","bnw"], path:"cap", src:MARVEL_CAST,
    last:"Captain America, committed to rebuilding the Avengers.", spoil:"bnw" },
  { n:"Bucky Barnes", a:"Sebastian Stan", u:"mcu", s:"confirmed", ap:["winter-soldier","fws","thunderbolts"], path:"tbolts", src:MARVEL_CAST,
    last:"Part of a team publicly rebranded under a famous name.", spoil:"thunderbolts" },
  { n:"Yelena Belova", a:"Florence Pugh", u:"mcu", s:"confirmed", ap:["thunderbolts"], path:"tbolts", src:MARVEL_CAST,
    last:"Leads the new team.", spoil:"thunderbolts" },
  { n:"Red Guardian", a:"David Harbour", u:"mcu", s:"confirmed", ap:["thunderbolts"], path:"tbolts", src:MARVEL_CAST, last:"Team member.", spoil:"thunderbolts" },
  { n:"John Walker / U.S. Agent", a:"Wyatt Russell", u:"mcu", s:"confirmed", ap:["fws","thunderbolts"], path:"tbolts", src:MARVEL_CAST, last:"Team member.", spoil:"thunderbolts" },
  { n:"Ghost", a:"Hannah John-Kamen", u:"mcu", s:"confirmed", ap:["ant-man-wasp","thunderbolts"], path:"tbolts", src:MARVEL_CAST, last:"Team member.", spoil:"thunderbolts" },
  { n:"Bob / Sentry", a:"Lewis Pullman", u:"mcu", s:"confirmed", ap:["thunderbolts"], path:"tbolts", src:MARVEL_CAST, last:"In the team's care.", spoil:"thunderbolts" },
  { n:"Scott Lang / Ant-Man", a:"Paul Rudd", u:"mcu", s:"confirmed", ap:["ant-man","endgame","quantumania"], path:"avengers", src:MARVEL_CAST, last:"Home from the Quantum Realm.", spoil:"quantumania" },
  { n:"Shuri / Black Panther", a:"Letitia Wright", u:"mcu", s:"confirmed", ap:["black-panther","wakanda-forever"], path:"wakanda", src:MARVEL_CAST, last:"Took up her brother's mantle.", spoil:"wakanda-forever" },
  { n:"M'Baku", a:"Winston Duke", u:"mcu", s:"confirmed", ap:["black-panther","wakanda-forever"], path:"wakanda", src:MARVEL_CAST, last:"A leading voice in Wakanda.", spoil:"wakanda-forever" },
  { n:"Namor", a:"Tenoch Huerta Mejía", u:"mcu", s:"confirmed", ap:["wakanda-forever"], path:"wakanda", src:MARVEL_CAST, last:"Ruler of Talokan, in an uneasy truce.", spoil:"wakanda-forever" },
  { n:"Shang-Chi", a:"Simu Liu", u:"mcu", s:"confirmed", ap:["shang-chi"], path:"avengers", src:MARVEL_CAST, last:"Investigating the Ten Rings' signal.", spoil:"shang-chi" },
  { n:"Joaquin Torres / Falcon", a:"Danny Ramirez", u:"mcu", s:"confirmed", ap:["fws","bnw"], path:"cap", src:MARVEL_CAST, last:"The new Falcon.", spoil:"bnw" },
  { n:"Reed Richards", a:"Pedro Pascal", u:"ff828", s:"confirmed", ap:["first-steps"], path:"ff", src:MARVEL_CAST, last:"Leader of the Fantastic Four of Earth-828.", spoil:"first-steps" },
  { n:"Sue Storm", a:"Vanessa Kirby", u:"ff828", s:"confirmed", ap:["first-steps"], path:"ff", src:MARVEL_CAST, last:"Invisible Woman, mother.", spoil:"first-steps" },
  { n:"Johnny Storm", a:"Joseph Quinn", u:"ff828", s:"confirmed", ap:["first-steps"], path:"ff", src:MARVEL_CAST, last:"Human Torch.", spoil:"first-steps" },
  { n:"Ben Grimm", a:"Ebon Moss-Bachrach", u:"ff828", s:"confirmed", ap:["first-steps"], path:"ff", src:MARVEL_CAST, last:"The Thing.", spoil:"first-steps" },
  { n:"Professor X", a:"Patrick Stewart", u:"xmen", s:"confirmed", ap:["xmen-2000","x2","logan"], path:"xmen", src:MARVEL_CAST, last:"His Fox-era fate differs between timelines.", spoil:"logan" },
  { n:"Magneto", a:"Ian McKellen", u:"xmen", s:"confirmed", ap:["xmen-2000","x2","last-stand"], path:"xmen", src:MARVEL_CAST, last:"Reconciled with Charles in the revised future.", spoil:"dofp" },
  { n:"Mystique", a:"Rebecca Romijn", u:"xmen", s:"confirmed", ap:["xmen-2000","x2"], path:"xmen", src:MARVEL_CAST, last:"Lost her powers in the original timeline.", spoil:"last-stand" },
  { n:"Cyclops", a:"James Marsden", u:"xmen", s:"confirmed", ap:["xmen-2000","x2"], path:"xmen", src:MARVEL_CAST, last:"Restored in the revised future.", spoil:"dofp" },
  { n:"Nightcrawler", a:"Alan Cumming", u:"xmen", s:"confirmed", ap:["x2"], path:"xmen", src:MARVEL_CAST, last:"Last seen in X2.", spoil:"x2" },
  { n:"Beast", a:"Kelsey Grammer", u:"xmen", s:"confirmed", ap:["last-stand","the-marvels"], path:"xmen", src:MARVEL_CAST, last:"Glimpsed meeting an MCU hero.", spoil:"the-marvels" },
  { n:"Gambit", a:"Channing Tatum", u:"xmen", s:"confirmed", ap:["dp-wolverine"], path:"dp", src:MARVEL_CAST, last:"Fate left ambiguous in the Void.", spoil:"dp-wolverine" },
  { n:"Steve Rogers", a:"Chris Evans", u:"mcu", s:"confirmed", ap:["cap-first-avenger","winter-soldier","endgame"], path:"cap", src:"https://www.marvel.com/articles/movies/avengers-doomsday-teaser-trailer",
    note:"Confirmed by Marvel's first official teaser (Dec 2025): \"Steve Rogers will return.\" Not part of the March 2025 livestream.", last:"Passed on the shield.", spoil:"endgame" },
  { n:"Deadpool / Wolverine", a:"Ryan Reynolds / Hugh Jackman", u:"mcu", s:"speculative", ap:["dp-wolverine"], path:"dp", src:null,
    note:"Fan speculation only. Not announced.", last:"Living on the Sacred Timeline.", spoil:"dp-wolverine" },
];

export const INTEL = [
  { d:"2024-07-27", k:"official", t:"Robert Downey Jr. revealed as Doctor Doom at SDCC Hall H; Russo brothers to direct Avengers: Doomsday and Secret Wars.", src:"https://www.marvel.com/movies" },
  { d:"2025-03-26", k:"official", t:"Marvel Studios livestream reveals the cast via named chairs — 27 names including the X-Men legacy cast and the Fantastic Four.", src:MARVEL_CAST },
  { d:"2025-06", k:"official", t:"Release moved from 1 May 2026 to 18 December 2026; Secret Wars moves to 17 December 2027.", src:"https://www.gamesradar.com/avengers-kang-dynasty-release-date-cast-plot-trailer" },
  { d:"2025-07-25", k:"official", t:"The Fantastic Four: First Steps released — the last MCU team introduced before Doomsday.", src:"https://www.marvel.com/movies" },
  { d:"2025-12", k:"official", t:"First teaser trailer debuts in theaters ahead of Avatar: Fire and Ash, then online: \"Steve Rogers will return.\" Chris Evans confirmed.", src:"https://www.marvel.com/articles/movies/avengers-doomsday-teaser-trailer" },
  { d:"—", k:"theory", t:"Speculation: Marvel's copy avoids calling Steve \"Captain America\", which some outlets read as a variant or alternate timeline. Unconfirmed.", src:"https://www.rollingstone.com/tv-movies/tv-movie-news/avengers-doomsday-teaser-chris-evans-returns-steve-rogers-1235489524/" },
  { d:"—", k:"theory", t:"Fan theory: Doom is a variant of Tony Stark. No official confirmation — Marvel has presented him only as Victor von Doom.", src:null },
];

export const DOOM_COMICS = [
  { y:"1962", t:"Fantastic Four #5", by:"Stan Lee & Jack Kirby", why:"First appearance. Doom forces the FF back through time." },
  { y:"1984–85", t:"Secret Wars", by:"Jim Shooter & Mike Zeck", why:"Doom steals the Beyonder's power. Origin of the event's name." },
  { y:"1989", t:"Doctor Strange & Doctor Doom: Triumph and Torment", by:"Roger Stern & Mike Mignola", why:"Doom's annual attempt to free his mother's soul from Hell. The most human Doom." },
  { y:"2003", t:"Fantastic Four: Unthinkable", by:"Mark Waid & Mike Wieringo", why:"Doom trades science for sorcery. Peak menace." },
  { y:"2005–06", t:"Books of Doom", by:"Ed Brubaker & Pablo Raimondi", why:"The definitive origin, told by Victor himself." },
  { y:"2015–16", t:"Secret Wars", by:"Jonathan Hickman & Esad Ribić", why:"Incursions destroy the multiverse; Doom rebuilds it as Battleworld and rules as God-Emperor. The single most relevant comic." },
  { y:"2016–18", t:"Infamous Iron Man", by:"Brian Michael Bendis & Alex Maleev", why:"Doom wears Iron Man's mantle — fascinating given the casting." },
  { y:"2025", t:"One World Under Doom", by:"Ryan North & R.B. Silva", why:"Doom, now Sorcerer Supreme, declares himself ruler of Earth." },
];

export const LEGACY = [
  { era:"Before the Universe", yrs:"1998 — 2007", hue:"#c9a24a", line:"Blade proved Marvel could work on film. X-Men made it serious. Spider-Man made it a phenomenon.", picks:["xmen-2000","sm2002","x2","sm2","ff2005"] },
  { era:"Phase One · The Assembling", yrs:"2008 — 2012", hue:"#d24b3e", line:"A post-credits promise in 2008 became the most ambitious experiment in film history.", picks:["iron-man","cap-first-avenger","avengers"] },
  { era:"The Infinity Saga", yrs:"2013 — 2019", hue:"#8c5cff", line:"Twenty-three films. Six stones. One snap — and one final 'assemble'.", picks:["winter-soldier","civil-war","black-panther","infinity-war","endgame"] },
  { era:"The Fox Legacy", yrs:"2011 — 2019", hue:"#e0b340", line:"A parallel saga ended its own way — with a farewell on a mountain road.", picks:["first-class","dofp","logan","deadpool"] },
  { era:"The Multiverse Saga", yrs:"2021 — 2026", hue:"#3ddc97", line:"A god of mischief, a broken timeline, and universes that were never supposed to touch.", picks:["loki-s1","nwh","mom","loki-s2","dp-wolverine","thunderbolts","first-steps"] },
  { era:"Doomsday", yrs:"18 · 12 · 2026", hue:"#1f6b4a", line:"Everything converges.", picks:[] },
];
