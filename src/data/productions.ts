/* The road. Watch order, parts, stop points, side quests, "core"/"optional" status and Rotten Tomatoes
   scores follow the fan guide at https://roadtodoomsday.com (checked 26 Nov 2026). The short notes below are
   our own wording of that guide's guidance, not quotes. Synopses come from TMDB at build time
   (`npm run assets`), as do runtimes, episode lists, release dates and images (see lib/catalog.ts).
   rel: E core · H main road · O optional · C side quest.   path: 1 core · 2 full road · 3 + optional · 4 + side quests */
export type Rel = "E" | "H" | "R" | "O" | "C" | "N";
export type UniKey = "mcu" | "xmen" | "ff" | "sony" | "ff828" | "anim" | "legacy";
export type Part = "I" | "II" | "III" | "IV" | "V" | "side";
export interface Production {
  id: string; t: string; y: number; d: string; u: UniKey; ph?: number; k: "Movie" | "Series" | "Special" | "Short";
  rt: number | null; ep?: number; season?: number; rel: Rel; path: number; syn: string; why: string;
  chars: string[]; conn: string[]; pre?: string[]; eps?: string; keyEps?: number[]; tmdbType: "movie" | "tv"; theme: string;
  part: Part; step: string; score?: number; watch?: string; tie?: string; stop?: string; flag?: string; epRange?: [number, number]; quest?: string;
}
export const UNIVERSES: Record<UniKey, { name: string; short: string; color: string }> = {
  mcu: { name: "Earth-616 — the Sacred Timeline", short: "Earth-616", color: "#3ddc97" },
  xmen: { name: "Earth-10005 — the Fox X-Men", short: "Earth-10005", color: "#7fa8d8" },
  ff: { name: "Fox Fantastic Four", short: "Fox FF", color: "#5aa9ff" },
  sony: { name: "The Raimi & Webb Spider-Man Earths", short: "Spider-Verse", color: "#e05252" },
  ff828: { name: "Earth-828 — First Steps", short: "Earth-828", color: "#f2a541" },
  anim: { name: "Animated continuities", short: "Animation", color: "#b48cff" },
  legacy: { name: "The street-level shows", short: "Street level", color: "#c9a24a" },
};
export const REL: Record<Rel, { label: string; why: string }> = {
  E: { label: "Core", why: "Marked core by the road: sets up the Doomsday roster or the multiverse story directly." },
  H: { label: "Main road", why: "Part of the main road. Not every step is essential, but each one builds the story Doomsday lands on." },
  R: { label: "Main road", why: "Part of the main road." },
  O: { label: "Optional", why: "Off the critical path. Worth it for context or for fun; skip it if you're short on time." },
  C: { label: "Side quest", why: "A detour for completists. Not Doomsday homework." },
  N: { label: "Not on the road", why: "Not part of the road." },
};
export const PARTS: { id: Part; n: string; name: string; sub: string }[] = [
  { id: "I", n: "I", name: "The Infinity Saga", sub: "Movies only, no shows needed." },
  { id: "II", n: "II", name: "The street-level track", sub: "A flashback block set in 2015–18. Watch it any time after Civil War; finish it before Born Again." },
  { id: "III", n: "III", name: "The Multiverse Saga: Phases 4–5", sub: "Where the stop points really matter." },
  { id: "IV", n: "IV", name: "The X-Men homework pack", sub: "Doomsday's X-Men are the original Fox-film versions." },
  { id: "V", n: "V", name: "The final run", sub: "Phase 5 into Phase 6, right up to December." },
];
// Per-title visual identity (used by the designed fallback when a poster is missing)
export const THEMES: Record<string, { a: string; b: string; ink: string; font: string }> = {
  doom: { a: "#2fd68b", b: "#06140e", ink: "#e9efec", font: "var(--f-display)" },
  tva: { a: "#e88b2e", b: "#1a1206", ink: "#f2e6cf", font: "var(--f-display)" },
  xmen: { a: "#9ec3ff", b: "#0a1220", ink: "#e6eef8", font: "var(--f-display)" },
  ff: { a: "#f2a541", b: "#0c1830", ink: "#fff4e0", font: "var(--f-display)" },
  street: { a: "#c9302c", b: "#0a0505", ink: "#ffffff", font: "var(--f-display)" },
  mystic: { a: "#ff8a3d", b: "#140a24", ink: "#f5e9ff", font: "var(--f-display)" },
  avengers: { a: "#c9a24a", b: "#0b0d10", ink: "#f3efe6", font: "var(--f-display)" },
  spidey: { a: "#e53935", b: "#0a0c1a", ink: "#ffffff", font: "var(--f-display)" },
  cosmic: { a: "#6fb1ff", b: "#060a18", ink: "#eef4ff", font: "var(--f-display)" },
};

type S = { id: string; t: string; d: string; k?: Production["k"]; rt?: number; ep?: number; season?: number; u?: UniKey; c?: "core" | "opt";
  score?: number; th?: string; why?: string; watch?: string; tie?: string; stop?: string; flag?: string; chars?: string[]; epRange?: [number, number]; tv?: boolean };
const ROAD: [Part, S[]][] = [
  ["I", [
    { id: "iron-man", t: "Iron Man", d: "2008-05-02", rt: 126, score: 94, chars: ["Tony Stark"], watch: "Keep an eye on Coulson's agency and the very last line of the press conference. Stay for the credits.", tie: "The post-credits scene introduces Nick Fury and the Avengers Initiative; the Ten Rings come back in Shang-Chi." },
    { id: "incredible-hulk", t: "The Incredible Hulk", d: "2008-06-13", rt: 112, score: 67, chars: ["Bruce Banner", "Thaddeus Ross"], why: "No longer skippable: Ross and The Leader return in Brave New World, and Hulk is in Brand New Day.", watch: "The experiment behind Hulk tried to recreate a WWII super-soldier programme. Notice Samuel Sterns' injury.", tie: "Ross becomes Red Hulk and Sterns becomes The Leader in Brave New World; Blonsky resurfaces in Shang-Chi and She-Hulk." },
    { id: "iron-man-2", t: "Iron Man 2", d: "2010-05-07", rt: 124, score: 71, chars: ["Tony Stark", "Natasha Romanoff"], watch: "A new actor plays Rhodey, and the new Stark legal hire matters more than she seems. Stay for the crater.", tie: "Natasha Romanoff's debut starts the thread that leads to Yelena; the crater hands straight off to Thor." },
    { id: "thor", t: "Thor", d: "2011-05-06", rt: 115, score: 77, chars: ["Thor", "Loki"], watch: "Spot the archer in the crane, and remember the idea that magic is science we don't yet understand.", tie: "Loki's road to the Doomsday roster begins here; the glowing cube links into Captain America and The Avengers." },
    { id: "cap-first-avenger", t: "Captain America: The First Avenger", d: "2011-07-22", rt: 124, score: 80, th: "avengers", chars: ["Steve Rogers", "Bucky Barnes"], watch: "Howard Stark helps Steve; remember Bucky's name. It ends in the present day.", tie: "Bucky's fall starts a thread through Civil War, Thunderbolts and Doomsday; Hydra doesn't stay beaten." },
    { id: "avengers", t: "The Avengers", d: "2012-05-04", rt: 143, score: 91, chars: ["Loki", "Thor", "Steve Rogers", "Tony Stark"], watch: "Follow Coulson closely and stay through both credit scenes.", tie: "The mid-credits reveal points everything at Thanos; Loki's 2012 escape (seen in Endgame) is the Loki series' premise." },
    { id: "iron-man-3", t: "Iron Man 3", d: "2013-05-03", rt: 130, score: 79, chars: ["Tony Stark"], watch: "It's really about Tony not sleeping since New York. Go in unspoiled on the Mandarin.", tie: "Shang-Chi later reveals the real Ten Rings behind this film's twist." },
    { id: "thor-dark-world", t: "Thor: The Dark World", d: "2013-11-08", rt: 112, score: 66, chars: ["Thor", "Loki"], watch: "Watch the red Aether and everything Loki does late on. The mid-credits scene is required.", tie: "The Aether is the Reality Stone; Jane's exposure to it pays off in Love and Thunder." },
    { id: "winter-soldier", t: "Captain America: The Winter Soldier", d: "2014-04-04", rt: 136, score: 90, chars: ["Bucky Barnes", "Sam Wilson"], watch: "Note who the Winter Soldier is, what happens to Fury, and the twins after the credits.", tie: "Hydra inside S.H.I.E.L.D. reshapes everything; Sam Wilson starts his road to becoming Captain America." },
    { id: "gotg", t: "Guardians of the Galaxy", d: "2014-08-01", rt: 121, score: 92, th: "cosmic", chars: ["Star-Lord"], watch: "Note what's inside the orb, and your first proper look at Thanos.", tie: "The orb holds the Power Stone; Gamora and Nebula's story runs all the way to Endgame." },
    { id: "gotg2", t: "Guardians of the Galaxy Vol. 2", d: "2017-05-05", rt: 136, score: 85, th: "cosmic", chars: ["Star-Lord"], why: "Moved up: it's set months after Vol. 1, and the family arc plays best back-to-back.", watch: "A film about fathers. Five credit scenes; the golden cocoon is the one that matters.", tie: "The cocoon teases Adam Warlock, who arrives in Vol. 3." },
    { id: "age-of-ultron", t: "Avengers: Age of Ultron", d: "2015-05-01", rt: 141, score: 76, c: "core", chars: ["Thor", "Steve Rogers", "Ultron"], why: "Ultron returns in VisionQuest, so this is required setup.", watch: "Wanda's visions are seeds; note the African nation named and the gauntlet after the credits.", tie: "Vision is born (→ WandaVision), Wakanda is named, and the cracks Civil War opens start here." },
    { id: "ant-man", t: "Ant-Man", d: "2015-07-17", rt: 117, score: 83, chars: ["Scott Lang", "Cassie Lang"], watch: "A heist palate-cleanser. Learn the Quantum Realm rules. Two credit scenes.", tie: "The Quantum Realm drives Endgame's time heist; Cassie grows up to join the Doomsday roster." },
    { id: "civil-war", t: "Captain America: Civil War", d: "2016-05-06", rt: 147, score: 90, chars: ["Steve Rogers", "Bucky Barnes", "Sam Wilson", "T'Challa"], watch: "The airport fight, and how Zemo operates with nothing but patience. Two major debuts mid-film.", tie: "The Accords split is why the Avengers are scattered for Infinity War; Zemo returns in Falcon and the Winter Soldier." },
    { id: "black-widow", t: "Black Widow", d: "2021-07-09", rt: 134, score: 79, c: "core", chars: ["Yelena Belova", "Red Guardian"], why: "Moved here because it's set right after Civil War. Introduces Yelena and Red Guardian, both in Doomsday.", stop: "Stop before the post-credits scene. It happens after Far From Home; watch it when you reach Hawkeye.", watch: "Natasha on the run between Civil War and Infinity War. Go in blind on Taskmaster.", tie: "Yelena, Red Guardian and Taskmaster feed into Thunderbolts; the post-credits scene aims Yelena at Hawkeye." },
    { id: "doctor-strange", t: "Doctor Strange", d: "2016-11-04", rt: 115, score: 89, th: "mystic", chars: ["Stephen Strange"], watch: "Listen to the Ancient One's warnings and the green amulet's rules.", tie: "The Eye of Agamotto is the Time Stone; its vocabulary underpins the Multiverse Saga." },
    { id: "homecoming", t: "Spider-Man: Homecoming", d: "2017-07-07", rt: 133, score: 92, th: "spidey", chars: ["Peter Parker"], watch: "Small on purpose: a high-school film in a world where the Avengers exist.", tie: "The Vulture's business is built on the Battle of New York's wreckage; the Stark mentorship anchors Peter's trilogy." },
    { id: "ragnarok", t: "Thor: Ragnarok", d: "2017-11-03", rt: 130, score: 93, chars: ["Thor", "Loki", "Bruce Banner"], watch: "A tonal reinvention. Note what Hela reveals about Asgard, and the very large ship mid-credits.", tie: "Infinity War opens on that ship seconds later." },
    { id: "black-panther", t: "Black Panther", d: "2018-02-16", rt: 134, score: 96, c: "core", th: "avengers", chars: ["T'Challa", "Shuri", "M'Baku"], why: "Shuri and M'Baku are on the Doomsday roster.", watch: "Killmonger has a point about the problem, if not the answer. Two credit scenes.", tie: "Shuri and M'Baku's origins; Bucky heals in Wakanda, which is why Infinity War's battle happens there." },
    { id: "infinity-war", t: "Avengers: Infinity War", d: "2018-04-27", rt: 149, score: 85, chars: ["Thor", "Loki", "Steve Rogers", "Tony Stark"], watch: "Opens seconds after Ragnarok. Keep a tally of the stones; the ending is the design, not a mistake.", tie: "The Snap shapes everything in Phases 4 and 5." },
    { id: "ant-man-wasp", t: "Ant-Man and the Wasp", d: "2018-07-06", rt: 118, score: 87, chars: ["Scott Lang", "Ghost"], watch: "Deliberately light. Do not skip the mid-credits scene.", tie: "That scene leaves Scott stranded in the Quantum Realm during the Snap, the mechanism of Endgame; Ghost later joins the Thunderbolts." },
    { id: "captain-marvel", t: "Captain Marvel", d: "2019-03-08", rt: 123, score: 79, th: "cosmic", chars: ["Carol Danvers", "Nick Fury"], watch: "It's 1995. Note the pager, and don't trust what you're told about the Skrulls.", tie: "The pager is what Fury triggers at the end of Infinity War; the Skrull story continues in Secret Invasion." },
    { id: "endgame", t: "Avengers: Endgame", d: "2019-04-26", rt: 181, score: 94, chars: ["Thor", "Loki", "Steve Rogers", "Tony Stark", "Sam Wilson"], flag: "Watch the Encore cut on Disney+: about four minutes of new footage that sets up Doomsday.", watch: "Three hours. Learn its time-travel rules, then let the last hour happen.", tie: "The heist branches the timeline: a 2012 Loki escapes (→ Loki), and Steve hands the shield to Sam." },
    { id: "ffh", t: "Spider-Man: Far From Home", d: "2019-07-02", rt: 129, score: 90, th: "spidey", chars: ["Peter Parker"], flag: "Part I ends here. Part II jumps back in time; movies-first viewers can skip to Part III and return before Born Again.", watch: "The world is processing the Blip. Question everything Mysterio says; both credit scenes matter.", tie: "The mid-credits reveal powers No Way Home; the post-credits twist sets up Secret Invasion." },
  ]],
  ["II", [
    { id: "daredevil-s1", t: "Daredevil — Season 1", d: "2015-04-10", k: "Series", ep: 13, season: 1, u: "legacy", score: 99, th: "street", chars: ["Matt Murdock", "Wilson Fisk"], watch: "Darker and slower than the films. The single-take hallway fight in episode 2 sets the tone.", tie: "Matt and Fisk both carry into the MCU proper, through Hawkeye, Echo and Born Again." },
    { id: "jessica-jones-s1", t: "Jessica Jones — Season 1", d: "2015-11-20", k: "Series", ep: 13, season: 1, u: "legacy", score: 93, th: "street", chars: ["Jessica Jones"], why: "Jessica appears in Born Again Season 2.", watch: "A noir detective story with powers in it. Heavy themes, handled seriously.", tie: "Jessica returns in Born Again Season 2; Luke Cage debuts here." },
    { id: "daredevil-s2", t: "Daredevil — Season 2", d: "2016-03-18", k: "Series", ep: 13, season: 2, u: "legacy", score: 78, th: "street", chars: ["Matt Murdock", "Frank Castle"], why: "Introduces the Punisher.", watch: "The first half is about Frank Castle — the reason this season is on the road.", tie: "Frank's arc leads to two Punisher seasons, a 2026 special and Brand New Day." },
    { id: "punisher-s1", t: "The Punisher — Season 1", d: "2017-11-17", k: "Series", ep: 13, season: 1, u: "legacy", score: 67, th: "street", chars: ["Frank Castle"], watch: "The heaviest show on the list: war trauma, taken seriously.", tie: "Frank's arc here is the man who walks into One Last Kill and Brand New Day." },
    { id: "daredevil-s3", t: "Daredevil — Season 3", d: "2018-10-19", k: "Series", ep: 13, season: 3, u: "legacy", score: 97, th: "street", chars: ["Matt Murdock", "Wilson Fisk", "Bullseye"], watch: "Often called the best Netflix Marvel season. Bullseye arrives.", tie: "Born Again's direct predecessor: Matt, Fisk and Bullseye all carry straight in." },
    { id: "punisher-s2", t: "The Punisher — Season 2", d: "2019-01-18", k: "Series", ep: 13, season: 2, u: "legacy", score: 61, th: "street", chars: ["Frank Castle"], watch: "Messier, but it closes Frank's chapter.", tie: "His state of mind here is where the 2026 special picks him up." },
  ]],
  ["III", [
    { id: "wandavision", t: "WandaVision", d: "2021-01-15", k: "Series", ep: 9, season: 1, c: "core", score: 91, th: "mystic", chars: ["Wanda Maximoff", "Vision"], why: "Required for Multiverse of Madness and VisionQuest. Watch all nine.", watch: "The sitcom formats are the story. Two credit scenes, both required.", tie: "Wanda walks into Multiverse of Madness, Agatha gets her own show, and White Vision's thread is picked up in VisionQuest." },
    { id: "fws", t: "The Falcon and the Winter Soldier", d: "2021-03-19", k: "Series", ep: 6, season: 1, c: "core", score: 84, chars: ["Sam Wilson", "Bucky Barnes", "John Walker"], why: "Sam becomes Captain America and John Walker (Doomsday roster) debuts.", watch: "A show about what the shield means. Watch John Walker carefully.", tie: "Sam takes the shield (→ Brave New World); Walker becomes U.S. Agent and joins the Thunderbolts." },
    { id: "loki-s1", t: "Loki — Season 1", d: "2021-06-09", k: "Series", ep: 6, season: 1, c: "core", score: 92, th: "tva", chars: ["Loki", "Sylvie"], stop: "Do not continue into Season 2 yet. It comes after Quantumania.", watch: "Learn the TVA's rules — they're the constitution of the Multiverse Saga.", tie: "The multiverse opens here; No Way Home and Multiverse of Madness depend on this finale." },
    { id: "what-if-s1", t: "What If...? — Season 1", d: "2021-08-11", k: "Series", ep: 9, season: 1, u: "anim", score: 91, th: "cosmic", chars: ["The Watcher", "Strange Supreme"], why: "Episode 4 sets up a key character in Multiverse of Madness. Seasons 2–3 are optional.", watch: "Episodes stand alone; episode 4 (Doctor Strange) is the required one.", tie: "Strange Supreme and Captain Carter ideas feed into Multiverse of Madness." },
    { id: "shang-chi", t: "Shang-Chi and the Legend of the Ten Rings", d: "2021-09-03", rt: 132, c: "core", score: 91, th: "mystic", chars: ["Shang-Chi"], why: "Shang-Chi is in Doomsday.", watch: "The bus fight, and how the film fixes Iron Man 3's Mandarin. Both credit scenes count.", tie: "The real Ten Rings pay off Iron Man 1; the rings' beacon is still an open mystery." },
    { id: "eternals", t: "Eternals", d: "2021-11-05", rt: 156, c: "opt", score: 47, th: "cosmic", chars: [], why: "No Doomsday cast, but the giant Celestial it leaves behind keeps coming up.", watch: "Divisive but ambitious cosmic myth-making. Stay for both stingers.", tie: "Brave New World mines the frozen Celestial for adamantium." },
    { id: "hawkeye", t: "Hawkeye — episodes 1–5", d: "2021-11-24", k: "Series", ep: 5, season: 1, epRange: [1, 5], score: 92, chars: ["Clint Barton", "Kate Bishop", "Yelena Belova"], flag: "Before episode 1, watch the Black Widow post-credits scene you skipped.", stop: "Stop after episode 5. Watch No Way Home first — that's the real release order.", watch: "Street-level Christmas. Yelena arrives, and you'll know why.", tie: "Kate Bishop joins the young heroes gathering across these shows." },
    { id: "nwh", t: "Spider-Man: No Way Home", d: "2021-12-17", rt: 148, c: "core", score: 93, th: "spidey", chars: ["Peter Parker", "Stephen Strange"], watch: "Loki's multiverse rules are now movie canon. Stay through everything.", tie: "Peter's life is reset — the runway for Brand New Day. The returning villains come from the Raimi and Webb films." },
    { id: "hawkeye-finale", t: "Hawkeye — episode 6", d: "2021-12-22", k: "Series", ep: 1, season: 1, epRange: [6, 6], score: 92, chars: ["Kate Bishop", "Yelena Belova", "Wilson Fisk"], why: "Yelena and Kingpin collide; both matter going forward.", watch: "The finale connects two corners of the universe.", tie: "Kingpin formally enters the MCU, leading into Echo and Born Again." },
    { id: "moon-knight", t: "Moon Knight", d: "2022-03-30", k: "Series", ep: 6, season: 1, c: "opt", score: 86, th: "mystic", chars: ["Marc Spector"], watch: "Fully standalone: Oscar Isaac in two roles at once.", tie: "Self-contained by design." },
    { id: "mom", t: "Doctor Strange in the Multiverse of Madness", d: "2022-05-06", rt: 126, score: 74, th: "mystic", chars: ["Stephen Strange", "Wanda Maximoff"], why: "Needs WandaVision; helped by What If...?", watch: "Learn the word 'incursion'. Two stingers.", tie: "Incursions — universes colliding — are the idea Secret Wars is built on." },
    { id: "ms-marvel", t: "Ms. Marvel", d: "2022-06-08", k: "Series", ep: 6, season: 1, score: 98, th: "cosmic", chars: ["Kamala Khan"], why: "Required before The Marvels.", watch: "Note the bangle, and the mid-credits scene — it leads straight into The Marvels.", tie: "Kamala co-leads The Marvels." },
    { id: "love-and-thunder", t: "Thor: Love and Thunder", d: "2022-07-08", rt: 119, c: "core", score: 64, chars: ["Thor"], why: "Thor is in Doomsday; the mid-credits scene teases Hercules.", watch: "Christian Bale's Gorr plays it completely straight.", tie: "Thor ends the film as the man he'll be in Doomsday." },
    { id: "she-hulk", t: "She-Hulk: Attorney at Law", d: "2022-08-18", k: "Series", ep: 9, season: 1, c: "opt", score: 80, chars: ["Jennifer Walters", "Bruce Banner"], why: "Tracks Hulk and introduces Skaar before Brand New Day.", watch: "A legal sitcom that knows what it is. Daredevil drops by.", tie: "Hulk's son Skaar is revealed." },
    { id: "wakanda-forever", t: "Black Panther: Wakanda Forever", d: "2022-11-11", rt: 161, c: "core", score: 84, chars: ["Shuri", "M'Baku", "Namor"], why: "Namor, Namora and Attuma are all confirmed for Doomsday.", watch: "A film about grief, made inside real grief. Stay for the mid-credits.", tie: "Shuri takes up the mantle; Riri Williams debuts (→ Ironheart)." },
    { id: "quantumania", t: "Ant-Man and the Wasp: Quantumania", d: "2023-02-17", rt: 125, c: "core", score: 46, chars: ["Scott Lang", "Cassie Lang"], why: "Cassie Lang is on the Doomsday roster.", watch: "Both stingers matter for Loki Season 2.", tie: "The Loki stinger hands off directly to Season 2." },
    { id: "loki-s2", t: "Loki — Season 2", d: "2023-10-05", k: "Series", ep: 6, season: 2, c: "core", score: 82, th: "tva", chars: ["Loki", "Sylvie"], why: "Loki's ending is expected to matter for Doomsday and Secret Wars.", watch: "Learn what the Loom is, and sit with the ending.", tie: "Loki ends the season holding the multiverse together; the TVA becomes its guardian." },
    { id: "gotg3", t: "Guardians of the Galaxy Vol. 3", d: "2023-05-05", rt: 150, score: 82, th: "cosmic", chars: ["Rocket", "Star-Lord"], watch: "Rocket's backstory, finally. Stay for both scenes.", tie: "A farewell: the team disbands and Rocket becomes captain." },
    { id: "secret-invasion", t: "Secret Invasion", d: "2023-06-21", k: "Series", ep: 6, season: 1, c: "opt", score: 53, chars: ["Nick Fury"], why: "Only explains Fury and Rhodey's situation before The Marvels.", watch: "Manage expectations; it exists to move Fury's pieces.", tie: "Puts Fury on the station where The Marvels finds him." },
    { id: "the-marvels", t: "The Marvels", d: "2023-11-10", rt: 105, c: "core", score: 62, th: "cosmic", chars: ["Carol Danvers", "Kamala Khan", "Monica Rambeau", "Beast"], why: "The mid-credits scene is your first real Doomsday breadcrumb.", watch: "Short and fast. The mid-credits scene is the one to remember.", tie: "Monica ends up in another universe — met by Beast of the X-Men." },
    { id: "echo", t: "Echo", d: "2024-01-09", k: "Series", ep: 5, season: 1, c: "opt", score: 70, th: "street", chars: ["Maya Lopez", "Wilson Fisk"], why: "Bridges Hawkeye's Kingpin to Born Again.", watch: "Kingpin's aftermath from Maya's side.", tie: "Fisk ends the show heading for a run at mayor." },
  ]],
  ["IV", [
    { id: "xmen-2000", t: "X-Men", d: "2000-07-14", rt: 104, u: "xmen", c: "core", score: 82, th: "xmen", chars: ["Professor X", "Magneto", "Mystique", "Cyclops"], watch: "The film that restarted superhero cinema. Meet the Xavier and Magneto Doomsday brings back.", tie: "This cast is Doomsday's X-Men." },
    { id: "x2", t: "X2: X-Men United", d: "2003-05-02", rt: 134, u: "xmen", c: "core", score: 85, th: "xmen", chars: ["Nightcrawler", "Mystique"], why: "Alan Cumming's Nightcrawler is confirmed for Doomsday.", watch: "The Nightcrawler opening is still one of the genre's best. Watch Jean at the end.", tie: "Nightcrawler and Mystique return in these exact versions." },
    { id: "last-stand", t: "X-Men: The Last Stand", d: "2006-05-26", rt: 104, u: "xmen", c: "core", score: 57, th: "xmen", chars: ["Beast", "Magneto"], why: "Kelsey Grammer's Beast is confirmed for Doomsday.", watch: "The rough one, but Beast debuts. Stay through the credits.", tie: "Closes the original trilogy's status quo." },
    { id: "dofp", t: "X-Men: Days of Future Past", d: "2014-05-23", rt: 132, u: "xmen", score: 90, th: "xmen", chars: ["Professor X", "Magneto"], why: "Reshuffles the Fox timeline with the original cast. First Class fits right before it.", watch: "Two casts, one timeline war. Watch what the ending does to the earlier films.", tie: "The ending soft-reboots the Fox timeline." },
    { id: "deadpool", t: "Deadpool", d: "2016-02-12", rt: 108, u: "xmen", score: 85, th: "street", chars: ["Deadpool"], watch: "R-rated and aware of every franchise around it.", tie: "Wade's self-awareness becomes a plot device in Deadpool & Wolverine." },
    { id: "logan", t: "Logan", d: "2017-03-03", rt: 137, u: "xmen", score: 93, th: "xmen", chars: ["Wolverine", "Professor X"], why: "Watch between the two Deadpools: Deadpool 2 opens by responding to Logan's ending.", watch: "Set in 2029. Heavy, and the best of the Fox films.", tie: "Deadpool & Wolverine is built around this ending." },
    { id: "deadpool2", t: "Deadpool 2", d: "2018-05-18", rt: 119, u: "xmen", score: 84, th: "street", chars: ["Deadpool", "Cable"], watch: "The opening answers Logan. Stay for the mid-credits.", tie: "Cable's time device matters for Deadpool & Wolverine." },
    { id: "dp-wolverine", t: "Deadpool & Wolverine", d: "2024-07-26", rt: 128, c: "core", score: 78, th: "tva", chars: ["Deadpool", "Wolverine", "Gambit"], why: "The film that formally pulls the Fox universe into the MCU's multiverse.", watch: "The TVA turns up; learn the term 'anchor being'.", tie: "This is how Doomsday's X-Men can matter at all." },
  ]],
  ["V", [
    { id: "agatha", t: "Agatha All Along", d: "2024-09-18", k: "Series", ep: 9, season: 1, score: 86, th: "mystic", chars: ["Agatha Harkness", "Billy Maximoff"], why: "Billy Maximoff's story is expected to feed VisionQuest.", watch: "A witch-heist show with a mid-season reveal.", tie: "The teen is Billy Maximoff, Wanda's son." },
    { id: "bnw", t: "Captain America: Brave New World", d: "2025-02-14", rt: 118, c: "core", score: 48, chars: ["Sam Wilson", "Joaquin Torres", "Thaddeus Ross"], why: "Sam's new Avengers, Red Hulk, and Joaquin Torres (Doomsday roster).", watch: "Sam's first film as Captain America. Threads from The Incredible Hulk pay off.", tie: "Sam starts rebuilding the Avengers; adamantium enters the MCU." },
    { id: "daredevil-ba-s1", t: "Daredevil: Born Again — Season 1", d: "2025-03-04", k: "Series", ep: 9, season: 1, u: "legacy", score: 87, th: "street", chars: ["Matt Murdock", "Wilson Fisk"], watch: "The Netflix seasons are assumed knowledge. Watch Fisk with real power.", tie: "Mayor Fisk versus Matt continues into Season 2." },
    { id: "thunderbolts", t: "Thunderbolts*", d: "2025-05-02", rt: 127, c: "core", score: 88, th: "avengers", chars: ["Yelena Belova", "Bucky Barnes", "Red Guardian", "John Walker", "Ghost", "Sentry"], why: "Don't skip it: this team is the backbone of the Doomsday roster, and the post-credits scene bridges straight to Doomsday.", watch: "Count how many of the team you've already met. Stay through everything.", tie: "The New Avengers are named, and the post-credits scene leads directly into Doomsday." },
    { id: "ironheart", t: "Ironheart", d: "2025-06-24", k: "Series", ep: 6, season: 1, c: "opt", score: 84, chars: ["Riri Williams"], why: "Its big finale reveal is a Secret Wars seed, not a Doomsday one.", watch: "Riri from Wakanda Forever, home in Chicago.", tie: "The finale plants a seed for the Secret Wars era." },
    { id: "first-steps", t: "The Fantastic Four: First Steps", d: "2025-07-25", rt: 115, u: "ff828", c: "core", score: 87, th: "ff", chars: ["Reed Richards", "Sue Storm", "Johnny Storm", "Ben Grimm"], why: "Don't skip it: the post-credits scene leads directly into Doomsday.", watch: "A retro-futurist Earth that isn't the main timeline — on purpose.", tie: "Earth-828's Fantastic Four are who Doomsday picks up." },
    { id: "wonder-man", t: "Wonder Man", d: "2026-01-27", k: "Series", ep: 8, season: 1, c: "opt", th: "avengers", chars: ["Simon Williams"], why: "Confirmed self-contained.", watch: "A Hollywood satire that happens to star a superhero.", tie: "No Doomsday homework value." },
    { id: "daredevil-ba-s2", t: "Daredevil: Born Again — Season 2", d: "2026-03-04", k: "Series", ep: 8, season: 2, u: "legacy", th: "street", chars: ["Matt Murdock", "Wilson Fisk", "Jessica Jones"], stop: "Finish all of Season 2 before Brand New Day — the season crosses over with the film.", watch: "New York under Fisk, with Jessica Jones back.", tie: "The season crosses over with Spider-Man: Brand New Day." },
    { id: "punisher-olk", t: "The Punisher: One Last Kill", d: "2026-05-12", k: "Special", u: "legacy", th: "street", chars: ["Frank Castle"], why: "Frank Castle appears in Brand New Day.", watch: "A one-off special: Frank Castle, one last job.", tie: "Puts Frank exactly where Brand New Day needs him." },
    { id: "bnd", t: "Spider-Man: Brand New Day", d: "2026-07-31", rt: 144, c: "core", score: 90, th: "spidey", chars: ["Peter Parker", "Frank Castle", "Bruce Banner"], why: "The second-to-last stop, with Hulk, the Punisher and a New Avengers connection.", watch: "Set four years after No Way Home. Stay to the very end of the credits.", tie: "Peter crosses paths with the New Avengers' Black Widow." },
    { id: "visionquest", t: "VisionQuest", d: "2026-10-01", k: "Series", ep: 8, season: 1, c: "core", th: "mystic", chars: ["Vision", "Ultron"], why: "Stay to the very end of the credits: the final stinger is the most direct Doomsday setup yet. Needs Age of Ultron, WandaVision and Agatha.", watch: "White Vision, years after WandaVision. James Spader returns as Ultron.", tie: "The final stinger shows Doom gathering a powerful new ally." },
  ]],
];
/** Side quests: optional detours, placed where the road suggests. Some contain trackable titles. */
export const SIDE_QUESTS: { id: string; after: string; name: string; note: string; ids?: string[] }[] = [
  { id: "A", after: "cap-first-avenger", name: "Agent Carter S1–2 and the Marvel One-Shots", note: "Peggy's post-war years. Canon depth for completists, no Doomsday homework." },
  { id: "B", after: "iron-man-3", name: "Agents of S.H.I.E.L.D. Season 1", note: "If you do it, weave it around Thor: The Dark World and The Winter Soldier; the show changes after that film." },
  { id: "C", after: "daredevil-s2", name: "Luke Cage, Iron Fist, The Defenders, Jessica Jones S2–3", note: "The rest of the Netflix street-level shows. The Defenders needs Luke Cage and Iron Fist first." },
  { id: "D", after: "hawkeye", name: "The Raimi and Webb Spider-Man films", note: "Their villains and Spider-Men are central to No Way Home. Spider-Man 2 is the one to pick if you only watch one.", ids: ["sm2002", "sm2", "sm3", "asm", "asm2"] },
  { id: "E", after: "she-hulk", name: "Werewolf by Night and the Guardians Holiday Special", note: "Werewolf by Night fits before Wakanda Forever; the Holiday Special right after it.", ids: ["werewolf-by-night", "gotg-holiday"] },
  { id: "F", after: "dp-wolverine", name: "First Class, Apocalypse, Dark Phoenix and the Wolverine solo films", note: "The rest of the Fox X-Men library.", ids: ["first-class", "origins-wolverine", "the-wolverine", "apocalypse", "dark-phoenix"] },
  { id: "G", after: "ironheart", name: "Eyes of Wakanda and Marvel Zombies", note: "Canon-adjacent animation. Pure bonus.", ids: ["eyes-of-wakanda", "marvel-zombies"] },
  { id: "H", after: "visionquest", name: "X-Men '97 and Your Friendly Neighborhood Spider-Man", note: "Separate animated continuities. Dessert.", ids: ["xmen97", "fns-spidey"] },
];
const QUEST_TITLES: S[] = [
  { id: "sm2002", t: "Spider-Man", d: "2002-05-03", rt: 121, u: "sony", th: "spidey", chars: ["Peter Parker", "Green Goblin"] },
  { id: "sm2", t: "Spider-Man 2", d: "2004-06-30", rt: 127, u: "sony", th: "spidey", chars: ["Peter Parker", "Doctor Octopus"] },
  { id: "sm3", t: "Spider-Man 3", d: "2007-05-04", rt: 139, u: "sony", th: "spidey", chars: ["Peter Parker", "Sandman"] },
  { id: "asm", t: "The Amazing Spider-Man", d: "2012-07-03", rt: 136, u: "sony", th: "spidey", chars: ["Peter Parker", "Lizard"] },
  { id: "asm2", t: "The Amazing Spider-Man 2", d: "2014-05-02", rt: 142, u: "sony", th: "spidey", chars: ["Peter Parker", "Electro"] },
  { id: "werewolf-by-night", t: "Werewolf by Night", d: "2022-10-07", k: "Special", rt: 53, th: "mystic", chars: [] },
  { id: "gotg-holiday", t: "The Guardians of the Galaxy Holiday Special", d: "2022-11-25", k: "Special", rt: 44, th: "cosmic", chars: [] },
  { id: "first-class", t: "X-Men: First Class", d: "2011-06-03", rt: 132, u: "xmen", th: "xmen", chars: ["Professor X", "Magneto"] },
  { id: "origins-wolverine", t: "X-Men Origins: Wolverine", d: "2009-05-01", rt: 107, u: "xmen", th: "xmen", chars: ["Wolverine"] },
  { id: "the-wolverine", t: "The Wolverine", d: "2013-07-26", rt: 126, u: "xmen", th: "xmen", chars: ["Wolverine"] },
  { id: "apocalypse", t: "X-Men: Apocalypse", d: "2016-05-27", rt: 144, u: "xmen", th: "xmen", chars: [] },
  { id: "dark-phoenix", t: "Dark Phoenix", d: "2019-06-07", rt: 113, u: "xmen", th: "xmen", chars: [] },
  { id: "eyes-of-wakanda", t: "Eyes of Wakanda", d: "2025-08-01", k: "Series", ep: 4, season: 1, u: "anim", th: "avengers", chars: [] },
  { id: "marvel-zombies", t: "Marvel Zombies", d: "2025-09-24", k: "Series", ep: 4, season: 1, u: "anim", th: "mystic", chars: [] },
  { id: "xmen97", t: "X-Men '97", d: "2024-03-20", k: "Series", ep: 10, season: 1, u: "anim", th: "xmen", chars: ["Cyclops", "Magneto"] },
  { id: "fns-spidey", t: "Your Friendly Neighborhood Spider-Man", d: "2025-01-29", k: "Series", ep: 10, season: 1, u: "anim", th: "spidey", chars: ["Peter Parker"] },
];

const mk = (s: S, part: Part, step: string, rel: Rel, path: number, quest?: string): Production => {
  const k = s.k ?? "Movie";
  return { id: s.id, t: s.t, d: s.d, y: +s.d.slice(0, 4), u: s.u ?? "mcu", k, rt: s.rt ?? null, ep: s.ep, season: s.season, rel, path, theme: s.th ?? "avengers",
    syn: "", why: s.why ?? "", chars: s.chars ?? [], conn: [], tmdbType: k === "Series" ? "tv" : "movie", part, step, score: s.score, watch: s.watch, tie: s.tie,
    stop: s.stop, flag: s.flag, epRange: s.epRange, quest };
};
let n = 0;
export const PRODUCTIONS: Production[] = [
  ...ROAD.flatMap(([part, list]) => list.map(s => { n++; const rel: Rel = s.c === "core" ? "E" : s.c === "opt" ? "O" : "H"; return mk(s, part, String(n), rel, rel === "E" ? 1 : rel === "H" ? 2 : 3); })),
  ...QUEST_TITLES.map(s => { const q = SIDE_QUESTS.find(x => x.ids?.includes(s.id))!; return mk(s, "side", q.id, "C", 4, q.id); }),
];
export const BY_ID = Object.fromEntries(PRODUCTIONS.map(p => [p.id, p]));

export const PATHS = [
  { id: 1, name: "Core only", tag: "Fastest", desc: "Just the steps the road marks core: the Doomsday roster and the multiverse setup.", excl: "Leaves out everything not marked core. Stop points still apply." },
  { id: 2, name: "The full road", tag: "Recommended", desc: "Every numbered step except the ones marked optional.", excl: "Leaves out optional steps and side quests." },
  { id: 3, name: "Everything", tag: "All steps", desc: "All numbered steps, optional ones included.", excl: "Leaves out only the side quests." },
  { id: 4, name: "Everything + side quests", tag: "Completionist", desc: "The whole road plus the side-quest films and shows.", excl: "Nothing on the road is left out." },
];
export const CHAR_PATHS = [
  { id: "doom", name: "Doctor Doom", ids: ["iron-man", "endgame", "loki-s2", "thunderbolts", "first-steps", "visionquest"] },
  { id: "avengers", name: "The Avengers", ids: ["avengers", "age-of-ultron", "civil-war", "infinity-war", "endgame", "bnw"] },
  { id: "ff", name: "Fantastic Four", ids: ["first-steps"] },
  { id: "xmen", name: "X-Men", ids: ["xmen-2000", "x2", "last-stand", "dofp", "logan", "the-marvels", "dp-wolverine"] },
  { id: "loki", name: "Loki & the TVA", ids: ["thor", "avengers", "ragnarok", "endgame", "loki-s1", "loki-s2", "dp-wolverine"] },
  { id: "spidey", name: "Spider-Man", ids: ["civil-war", "homecoming", "ffh", "nwh", "bnd"] },
  { id: "dp", name: "Deadpool & Wolverine", ids: ["xmen-2000", "deadpool", "logan", "deadpool2", "dp-wolverine"] },
  { id: "cap", name: "Captain America", ids: ["cap-first-avenger", "winter-soldier", "civil-war", "fws", "bnw"] },
  { id: "tbolts", name: "Thunderbolts", ids: ["black-widow", "winter-soldier", "ant-man-wasp", "fws", "hawkeye", "thunderbolts"] },
  { id: "wakanda", name: "Wakanda", ids: ["black-panther", "infinity-war", "wakanda-forever"] },
];
/** The road's order (story-first; this is the default and recommended order). */
export const NARR = PRODUCTIONS.filter(p => p.part !== "side").map(p => p.id);
/** Full road order with each side quest's titles placed right after the step the road attaches it to. */
export const ROAD_ORDER: string[] = NARR.flatMap(id => [id, ...SIDE_QUESTS.filter(q => q.after === id).flatMap(q => q.ids ?? [])]);
