import { STAR_CHAINS, habitatName, type Species } from "./data";
import { REGION_EN, englishName } from "./i18n-names";
import { translateText } from "./i18n";

/**
 * 英文故事：明星 30 链 + 初始 3 链为手写完整英文版（与中文三段一一对应）；
 * 史诗/传说（rarity>=4）其余 102 链为三阶段完整英文叙事（链专属特征、栖息地、
 * 系别、定位与专属大招入文，句式按链号轮换），史诗以上覆盖 132/132 链；
 * 稀有以下为英文梗概。
 */
export const STORIES_EN: Record<number, [string, string, string]> = {
  // 初始三链
  0: [
    "Emberfox was born by a hot spring at the foot of the magma volcano, the little flame on its tail never once going out. Impatient by nature, it runs like a string of sparks and loves stamping tiny plum-blossom prints in the snow.",
    "When the volcano erupted, Crimson Spirit Fox wove its three flame tails into a net of fire and stopped the lava rolling toward the village. From that day, people at the volcano's foot hang little fox lanterns by their doors.",
    "Nine-Sun Celestial Fox carries a small sun on each of its nine tails. Legend says it tours the night sky once a century; wherever it passes, winter ends early and children may make a wish.",
  ],
  4: [
    "Bubbletide Dolphin carries a tiny sea in the bubble on its head, always blowing it big so little fish can party inside. Its laugh sounds like waves and is extremely contagious.",
    "Tidal Spirit Dolphin learned the language of the tides. Before a tsunami once, it sang all night and persuaded the great wave back to the deep; the fishing village built it a small shrine.",
    "Ocean God Dolphin's song can halt a storm. It is the source of sailors' legends — hear its song, they say, and home is not far.",
  ],
  8: [
    "Sprout Deer makes small flowers bloom wherever it walks, so bees chase it everywhere. Gentle by nature, it apologizes even for stepping on an ant.",
    "Sylva Spirit Deer understands the whole forest. The year hunters came, it hid every animal in tree hollows and dismantled the hunters' traps one by one with vines.",
    "Flowers of all four seasons bloom on Myriad-Wood God Deer's antlers. Legend says that during the great forest fire it stood in the flames for three days and nights, and rain fell for three days and nights.",
  ],
  // 星穹五曜
  25: [
    "Young Light Qilin is a cub of the Starglow Ruins, a small star balanced on its horn. It toddles as it walks, yet already has a leader's air — when sharing food, it always serves others first.",
    "Rainbow Qilin's mane is seven-colored; legend says whoever sees it gains a year of luck. It grew up in the ruins, listening to tales of the ancient civilization.",
    "Seven-Color God Qilin is the Starry Vault Emperor of the Five Radiants; its auspicious steps can make deserts bloom. It and Shadow Wolf are rivals and confidants — light and shadow are two sides of one coin, as they know better than anyone.",
  ],
  3: [
    "Firefeather Sparrow's feathers are naturally warm; in deep winter small animals queue up to rub against its wings. Soft-spoken, it can always end an argument with a single sentence.",
    "Blazing Spirit Kite flew across the snowfields on a blizzard night, guiding a lost caravan with the warm light of its wings. The caravan leader's daughter knitted it a red scarf.",
    "Undying Phoenix is the Nirvana Phoenix Queen of the Five Radiants, reborn in fire every five hundred years. Its tears cure all illness, but it weeps only for the truly kind.",
  ],
  13: [
    "Stormcloud Eagle gathers storm clouds with its wingbeats. Sharp-eyed and calm, it is the plateau's fastest hunter and its most silent observer.",
    "Thunderbolt War Eagle once guided a lost airship through a thunderstorm, the lightning on its wings the brightest beacon in the night sky. The airship captain later became its close friend.",
    "Thunder God Eagle is the Thunder Heavenly Master of the Five Radiants; overlooking the continent, it sees through every scheme. It and Little Ghost are rivals — one sees everything, the other hides everything.",
  ],
  21: [
    "Windmane Horse's mane is forever wind-blown, clouds form beneath its hooves, and it runs without touching dust. Fierce-tempered, it lets only trusted partners near.",
    "Cloudstep Sky Horse once carried the town doctor over snowy mountains overnight to save a life; ever since, the doctor paints a white horse on the medicine box.",
    "Wind-Riding God Steed is the Gale War God of the Five Radiants, always first in the charge. It and Blazescale Whelp are rivals — wind feeds fire, and when they fight half the sky burns, yet neither ever yields.",
  ],
  17: [
    "Snowball Rabbit looks like a ball of fresh snow and walks without sound. Timid, but the ice crystals on its ear tips are breathtaking in moonlight.",
    "Frostmoon Spirit Rabbit appears only on full-moon nights, its footprints blooming into ice flowers on the snow. A hunter tracked it for ten years and collected a single ice flower.",
    "Moon Palace Jade Rabbit is the Moon Palace Ice Emperor of the Five Radiants, living in the highest ice palace of the snowfields. It and Little Blue Whale are rivals — one freezes the sea, one swallows it; they always argue, then always watch the moon together.",
  ],
  // 渊月五极
  31: [
    "Shadow Wolf appears only on moonlit nights; its howl silences the whole snowfield. A loner, yet it always shows up beside the lost during blizzards.",
    "Darkmoon Demon Wolf's eyes see through lies; it guards the moon's secrets and the wolf pack's dignity.",
    "Moon-Devouring Sky Wolf is the Abyss Moon Demon Lord of the Five Extremes; legend says it once swallowed the moon and spat it back out. With Seven-Color God Qilin it is rival and friend — every Mid-Autumn they drink atop the ruins until dawn.",
  ],
  2: [
    "Blazescale Whelp slept in its dragon egg for ninety-nine years; on hatching it sneezed and blackened half the cave. Short-tempered, but helpless before anything shiny.",
    "Flame Wyvern fought the phantom of the Flame Emperor Ancient Dragon for three days over the volcano's heart, then understood power is not for showing off, reined in its flames, and became the volcano's gatekeeper.",
    "Flame Emperor Ancient Dragon is the Skyburn Dragon Emperor of the Five Extremes, earth-core fire flowing beneath its scales. Firefeather Sparrow is its rival and confidant — one burns everything, the other lets everything be reborn.",
  ],
  30: [
    "Little Ghost loves hiding in shadows to scare people, though it's the biggest coward of all and runs away first after scaring. It dreams of a friend who isn't afraid of it.",
    "Shadow Wraith can pass through walls; it uses this to find exits for people trapped in the ruins, becoming the explorers' guardian spirit.",
    "Underworld Ghost King is the Underworld Ghost Emperor of the Five Extremes, keeper of life and death's secrets. It and Stormcloud Eagle are rivals — one hides in shadow, one overlooks all; their chess game has never had a winner.",
  ],
  14: [
    "Sparklight Cat's whiskers carry charge, crackling with sparks when it rubs against you. Aloof yet clingy, it shows its belly only to those it trusts.",
    "Thundermark Spirit Cat's claws draw arcs of lightning; it powered the town clock tower for ten years, and the mayor gave it an honorary citizen plaque.",
    "Violetbolt Cat God is the Violetbolt Heavenly Queen of the Five Extremes, a master of electrotherapy. It and Firefeather Sparrow are rivals and best friends — one uses lightning, one fire; when they argue the whole street lights up.",
  ],
  6: [
    "Little Blue Whale is the greediest of the whale pod; its spout reaches the clouds. It dreams of one day swimming in the sky.",
    "A small island grew on Deep-Sea Giant Whale's back — birds nest there, turtles sunbathe at its edge. It became a moving harbor, rescuing countless sailors.",
    "Sky-Swallowing Whale Emperor is the Ocean Whale Emperor of the Five Extremes; one gulp can swallow a whole storm cloud. Icecrystal Whelp is its rival — one swallows the sea, one freezes it; every meeting redraws the sea charts.",
  ],
  // 天命五圣
  36: [
    "Skyfire Phoenix Chick's feathers burn with skyfire; flying over snowfields it melts ice into streams and coaxes buds from dead wood. Saint Phoenix of the Five Saints, noble-hearted, it cannot abide evil.",
    "Skyfire Spirit Phoenix built a warm current between volcano and snowfield, and two feuding tribes shook hands. Fire's mission, it says, is not destruction but bringing spring.",
    "Skyfire God Phoenix leads the Five Saints; beneath its prairie blaze, demons retreat. Magmaheart Demon Emperor is its rival — both are flame, one bringing life, the other destruction.",
  ],
  38: [
    "Skyriver Whale Calf swims the Skyriver; its spouted water becomes a rainbow bridge birds cross the river on. Gentle and generous, it is the Five Saints' guardian.",
    "Skyriver Spirit Whale carries a cloud island on its back where lost airships rest. The Skyriver's waters, it says, flow wherever they are needed.",
    "Skyriver God Whale in anger floods the Skyriver down. Abyss-Sea Demon Lord is its rival — one guards the Skyriver, one lurks in the deep; above and below the water, an eternal standoff.",
  ],
  40: [
    "World-Tree Sprout is a seed of the World Tree, its roots linked to the continent's lifeline. It speaks slowly, every sentence like a prophecy.",
    "World-Tree Spirit's branches heal all wounds; forest animals queue to hear its ancient tales. It is the Five Saints' sage.",
    "World-Tree God roots spread across the continent; one sneeze and distant flowers bloom. Wither-Bloom Demon Lord is its rival — life and death are two sides of the same tree.",
  ],
  42: [
    "Nine-Heaven Roc Chick's wingspan covers the sky, lightning coursing through its feathers. Proud to the heavens, it submits only to the Saint Phoenix.",
    "Nine-Heaven Thunder Roc's punishment strikes only evildoers; bandits flee clutching their heads at the sound of thunder. It is the Five Saints' enforcer.",
    "Nine-Heaven Thunder Emperor cries out and ten thousand thunders answer. Darkthunder Demon Lord is its rival — bright thunder and dark thunder, one in the sky, one in the clouds.",
  ],
  48: [
    "Holylight Foal treads on holylight; pain fades where it passes. Saint of the Five Saints, gentle yet steadfast.",
    "Holylight Sky Horse carries the wounded across battlefields, wounds closing where its light falls. It is the most welcome sight on any battlefield.",
    "Holylight Sky Emperor's heavenly punishment purifies all evil. Fallenlight Demon Lord is its rival — once companions, now poles of light and dark.",
  ],
  // 逆命五魔
  37: [
    "Magmaheart Whelp's heart is a magma core, beating like war drums. Violent-tempered, it dreams of making the whole continent hear its heartbeat.",
    "Magmaheart Demon Dragon devoured the power of three volcanoes; earth-core fire flows beneath its scales and the ground cracks where it passes. It is the Five Demons' vanguard.",
    "Magmaheart Demon Emperor's heartbeat can trigger earthquakes. Its duel with Skyfire God Phoenix has lasted a thousand years; every clash rains fire from the sky.",
  ],
  39: [
    "Abyss-Sea Hatchling lurks in the fathomless abyss, its eyes the only light on the seabed. Silent — by the time prey sees the light, it is too late.",
    "Abyss-Sea Demon Serpent's body can raise tsunamis; fleets detour at its hiss. It is the Five Demons' assassin.",
    "Abyss-Sea Demon Lord coils at the abyss floor; legend says when it opens its mouth, the whole sea flows backward. Its feud with Skyriver God Whale is the feud of sky and sea.",
  ],
  41: [
    "Wither-Bloom Vine Serpent is half withered, half flourishing, governing the life and death of plants. Gloomy by nature, it always says all bloom ends in withering.",
    "Wither-Bloom Demon Vine can wither a whole forest overnight, or make dead wood bloom overnight — depending on its mood. It is the Five Demons' curser.",
    "Wither-Bloom Demon Lord has faced World-Tree God for a thousand years. Flourishing without withering is false, it says; the World-Tree God replies that withering without flourishing is despair.",
  ],
  43: [
    "Darkthunder Bat Pup sleeps in storm clouds; when it wakes, the whole sky discharges. Cunning and treacherous, it loves ambushing from the dark.",
    "Darkthunder Demon Bat's ultrasound carries current and can paralyze a whole army. It is the Five Demons' assassin.",
    "Darkthunder Demon Lord hides in the deepest storm clouds; Nine-Heaven Thunder Emperor has searched for it a thousand years. Where light cannot find, it says, is my throne.",
  ],
  49: [
    "Fallenlight Caterpillar was once a messenger of light, its wings half holy, half dark. It struggled between light and dark, and finally chose the dark.",
    "Fallenlight Demon Butterfly's powder makes people see their deepest fears. It is the Five Demons' illusionist, sorrow hidden in its laughter.",
    "Fallenlight Demon Lord and Holylight Sky Emperor were once closest friends; the day they split, half the sky went dark. The light abandoned me, it says, so I embrace the dark.",
  ],
  // 苍穹五帝
  24: [
    "Lightfeather Sparrow's feathers glow; its first dawn cry wakes the whole town. A born lead singer, its voice pierces the clouds.",
    "Where Dawn Phoenix Sparrow flies, night ends early. Night watchmen say seeing it means the long night is finally over.",
    "Sun God Bird spreads its wings like sunrise, symbol of the continent's light, sworn with Nightveil Spirit Cat to guard day and night in turns.",
  ],
  44: [
    "Aurora Phoenix Chick's tail feathers are woven from aurora; auroras follow it over the snowfields. Ice Emperor of the Five Emperors, coldly noble.",
    "Aurora Ice Phoenix's song can freeze time; even blizzards stop to listen. It guards the far north's ice palace.",
    "Aurora Ice Emperor in anger brings Aurora Desperation and freezes all things. Nightfall Ice Demon Lord is its rival — aurora or eternal night, who rules the snowfields?",
  ],
  46: [
    "Firmament Whelp was born above the nine heavens, its breath the monsoon. Dragon Emperor of the Five Emperors, majestic with a child's heart.",
    "Firmament Wind Dragon's song can change the monsoon; farmers watch its flight to time sowing. It is the sky's sovereign.",
    "Firmament Dragon Emperor coils in the ninth heaven, overlooking the continent like a chessboard. Skyrend Demon Lord is its rival — one guards the sky, one tears it.",
  ],
  52: [
    "Skypillar Hatchling carries a corner of the Skypillar on its back, holding up the firmament. Steady as a mountain, it is the Five Emperors' guardian.",
    "Skypillar God Turtle shakes the earth with each step, and the ground makes way. It has guarded the Skypillar for a thousand years without leaving.",
    "If Skypillar God Emperor falls, the pillar topples and the sky shatters. Heavenrend Demon Lord is its rival — one holds up the sky, one rends it.",
  ],
  51: [
    "Twin Kitten is half light, half shadow — two souls in one body, often arguing with itself. It is the most mysterious of the Five Emperors.",
    "Light-Dark Twin Cat can wield light and dark at once; its two souls finally learned to cooperate. We were always one, it says.",
    "Light-Dark Twin Emperor balances light and dark; both the Five Emperors and Five Lords respect it. Nethermoon Demon Emperor is its rival and confidant.",
  ],
  // 幽冥五君
  28: [
    "Shadowclaw Cat uses shadows as springboards, slipping silently through moonlight. Proud and independent, yet on rainy nights it leaves its umbrella for a soaked puppy.",
    "Nightveil Spirit Cat's eyes are like two amethysts; prey it fixes with its gaze forget to run. It guards the town's nights, and thieves flee at its name.",
    "Nightfall Cat God is queen of the night, sharing the sky's watch with Sun God Bird. Night is not day's opposite, she says — it is day's dream.",
  ],
  50: [
    "Nethermoon Phoenix Chick was reborn beneath the nether moon, its feathers absorbing all light. Demon Emperor of the Five Lords, mysterious and powerful.",
    "Nethermoon Demon Phoenix's song can summon the dead; when the nether moon rises, the departed briefly return to say goodbye.",
    "Nethermoon Demon Emperor and Sun God Emperor are rivals — nether moon and sun in eternal standoff. After the sun sets, it says, the world is mine.",
  ],
  45: [
    "Nightfall Ice Wolf Pup hunts in eternal night, its paw prints freezing into crystal paths. Aloof and ruthless, it is the Five Lords' hunter.",
    "Nightfall Ice Wolf's howl summons blizzards; hunters say if you hear it, hurry home — late means never.",
    "Nightfall Ice Demon Lord rules the eternal-night snowfields, facing Aurora Ice Emperor for a thousand years. However beautiful the aurora, it says, it cannot shine into eternal night's heart.",
  ],
  47: [
    "Skyrend Eaglet's wings can tear space, leaving a vacuum trail as it dives. Untamed, it is the Five Lords' assassin.",
    "Skyrend Demon Eagle is fast enough to catch its own shadow; its assassinations never fail because prey never sees it.",
    "Skyrend Demon Lord can tear space with one strike; its duels with Firmament Dragon Emperor above the nine heavens split the clouds.",
  ],
  53: [
    "Heavenrend Bear Cub rends the sky with one paw and shatters mountains with one roar. Violent and battle-hungry, it is the Five Lords' vanguard.",
    "Heavenrend Demon Bear's roar can shatter city walls; armies scatter at its voice. It dreams of one day toppling the Skypillar.",
    "Heavenrend Demon Lord has faced Skypillar God Emperor for a thousand years, pushing the pillar all that time without moving it an inch. One day, it says, I will push it down.",
  ],
};

const ELEMENT_EN: Record<string, string> = {
  fire: "Fire", water: "Water", grass: "Grass", electric: "Electric", ice: "Ice",
  wind: "Wind", light: "Light", dark: "Dark", rock: "Rock",
};
const RARITY_EN = ["", "Common", "Common", "Rare", "Epic", "Legendary"];

const ROLE_EN: Record<string, string> = { "坦克": "a steadfast guardian", "输出": "a fierce striker", "辅助": "a gentle supporter", "控制": "a cunning controller" };
const ELEMENT_LORE: Record<string, string> = {
  fire: "embers drift in its wake and cold nights feel warmer near it",
  water: "the sound of tides follows it, and rain seems to fall softer around it",
  grass: "new shoots lean toward it as it passes, as if greeting an old friend",
  electric: "static dances along its body, and storms gather a little faster above it",
  ice: "frost feathers the ground at its feet and its breath hangs like mist",
  wind: "a playful breeze circles it, carrying petals and distant bells",
  light: "a soft radiance clings to it, and shadows retreat a respectful step",
  dark: "the night deepens around it, yet stars shine clearer in its presence",
  rock: "the earth hums faintly beneath it, steady as a heartbeat",
};
/** 史诗/传说链三阶段完整英文叙事：每段 3-4 句，链专属特征与大招入文。 */
function epicStoryEn(sp: Species, name: string, region: string, element: string, rarity: string, trait: string): string {
  const h = sp.chainId;
  const role = ROLE_EN[sp.role] ?? "a remarkable spirit";
  const lore = ELEMENT_LORE[sp.el] ?? "";
  const ult = translateText(sp.skills[2]);
  const openers = [
    `In ${region}, travelers tell of a ${rarity} ${element}-type spirit named ${name}`,
    `Old maps of ${region} mark one spot with a warning and a promise: ${name} lives there`,
    `Children in ${region} grow up hearing about ${name}, the ${rarity} ${element}-type spirit`,
    `Few spirits of ${region} are spoken of with more respect than ${name}`,
  ];
  const middles = [
    `Those who meet it remember one thing above all: ${trait.charAt(0).toLowerCase() + trait.slice(1)}.`,
    `Its most famous trait is unmistakable — ${trait.charAt(0).toLowerCase() + trait.slice(1)}.`,
    `Ask anyone in ${region} and they will tell you: ${trait.charAt(0).toLowerCase() + trait.slice(1)}.`,
    `Even rival spirits concede its signature gift: ${trait.charAt(0).toLowerCase() + trait.slice(1)}.`,
  ];
  if (sp.stage === 0) {
    return `${openers[h % 4]}. Still young, it is already ${role} in the making, and ${lore}. ${middles[h % 4]} Trainers who earn its trust say the journey is only beginning — what it will become, nobody in ${region} dares to guess, but everyone wants to see it.`;
  }
  if (sp.stage === 1) {
    return `After evolving, ${name} returned to ${region} changed: stronger, surer, and unmistakably ${role}. ${middles[(h + 1) % 4]} When danger threatened the region, it stood where others fled, and ${lore}. From that day, its name was carved into the local shrine beside the heroes of old.`;
  }
  return `Super Evolved ${name} is the living legend of ${region}, a ${rarity} ${element}-type at the very peak of its line. ${middles[(h + 2) % 4]} Its exclusive ultimate, [${ult}], is said to turn the tide of any battle, and ${lore}. Challengers still come from across Aetheran to witness it — most leave as storytellers, a rare few as partners.`;
}

/** 英文故事：明星/初始手写完整版，史诗以上完整叙事，其余梗概。 */
export function storyEn(sp: Species): string {
  const full = STORIES_EN[sp.chainId];
  if (full && !sp.isNewForm) return full[sp.storyStage]!;
  const name = englishName(sp);
  const region = REGION_EN[habitatName(sp)] ?? habitatName(sp);
  const element = ELEMENT_EN[sp.el] ?? sp.el;
  const rarity = RARITY_EN[sp.rarity] ?? "";
  const trait = translateText(sp.desc.replace(/^进化之后气势大涨，/, "").replace(/^超级进化完成！.*拥有专属大招【[^】]*】，/, "").replace(/。$/, ""));
  const traitClause = trait.charAt(0).toLowerCase() + trait.slice(1);
  if (sp.isNewForm) {
    return sp.stageLabel === "成长期"
      ? `${name} is the adolescent growth form of its line in ${region}: no longer a baby, not yet mature, its power awakening day by day. ${trait}. Trainers say the growth stage reveals what a spirit will become — and in ${name}'s eyes, the shadow of its ultimate form is already visible.`
      : `${name} is the super-evolved form of its line, divine armor and aura newly forged. ${trait}. One step remains to its ultimate form, yet it already stands against legends without flinching, and the whole battlefield falls silent at its arrival.`;
  }
  if (sp.rarity >= 4) return epicStoryEn(sp, name, region, element, rarity, trait);
  if (sp.stage === 0) {
    return `${name} is a ${rarity} ${element}-type spirit from ${region}. ${trait}. Young and curious, it is just beginning its journey across Aetheran.`;
  }
  if (sp.stage === 1) {
    return `After evolving, ${name} grew stronger in ${region}: ${traitClause}. Local people and spirits alike have come to rely on it.`;
  }
  const ult = sp.skills[2];
  return `Super Evolved ${name} stands at the peak of its line in ${region}, wielding the exclusive ultimate [${translateText(ult)}]. ${trait}. Its legend is still being written.`;
}

export const STORY_FULL_CHAINS = Object.keys(STORIES_EN).length;
/** 史诗以上英文完整故事覆盖（手写 30 + 完整叙事 102 = 132/132）。 */
export const EPIC_STORY_COVERAGE = "132/132";
export const STAR_STORY_COVERAGE = STAR_CHAINS.filter((c) => STORIES_EN[c]).length;
