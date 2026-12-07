// story.js — every word in the game: the title, the intro, what Old Fen says (he
// remembers what you did), what each thing says when examined, and the two endings.
// One job: the writing. Nothing here moves Mara or draws anything.

export const TITLE = 'The Lantern Keeper of Tidehollow';
export const SUBTITLE = 'a point-and-click tale of one lamp, one storm, and one night to save the fleet';

export const INTRO_LINES = [
  { speaker: 'Mara', text: 'The storm is coming, and the great lamp is dark. If the fleet cannot see Tidehollow light, they will break on the rocks.' },
  { speaker: 'Mara', text: 'Oil for the lamp. A lens to throw the light. And a spark. Old Fen will know where to start — he always does.' },
];

export const OBJECTIVES = [
  { id: 'fen', text: 'Ask Old Fen about the lighthouse' },
  { id: 'door', text: 'Unlock the lighthouse door' },
  { id: 'oil', text: 'Fill the lamp with oil' },
  { id: 'lens', text: 'Fit the lens into the lamp' },
  { id: 'light', text: 'Light the lamp before the storm' },
];

/** What Old Fen says. He remembers: each stage is a different conversation. */
export function fenDialogue(flags) {
  if (flags.lampLit) {
    return [
      { speaker: 'Old Fen', text: 'There she burns! I told the harbourmaster you were the right keeper, Mara. The fleet will see us now.' },
      { speaker: 'Mara', text: 'You gave me the key, the matches and the push I needed. This light is half yours, Fen.' },
      { speaker: 'Old Fen', text: 'Ha! Then pour me a tea when the storm passes. Tonight, you keep the light.' },
    ];
  }
  if (flags.doorUnlocked) {
    return [
      { speaker: 'Old Fen', text: 'Door’s open, then. Mind the lamp: oil first, then the lens, then the spark. Light it dry and you’ll crack the glass.' },
      { speaker: 'Mara', text: 'Oil, lens, spark. I won’t forget.' },
    ];
  }
  if (flags.metFen) {
    return [
      { speaker: 'Old Fen', text: 'The key opens the lighthouse door. The oil barrel is by my boat — take the can. And mind the clock: the fleet is already past the point.' },
      { speaker: 'Mara', text: 'Key, oil, lens, spark. I’m on it.' },
    ];
  }
  return [
    { speaker: 'Old Fen', text: 'Mara! The lamp’s been dark since your grandfather’s day, and tonight of all nights the fleet comes home.' },
    { speaker: 'Mara', text: 'Then I’ll light it. Where do I start?' },
    { speaker: 'Old Fen', text: 'Take my brass key — it opens the lighthouse door. The oil barrel stands by my boat. And here, matches. A keeper without a spark is just a tourist.' },
    { speaker: 'Mara', text: 'Key, matches… and oil. Thank you, Fen. I won’t let the fleet down.' },
  ];
}

export const EXAMINE = {
  fen: 'Old Fen mends his nets with hands that have done it for fifty winters. He knows every stone in Tidehollow.',
  boat: 'Fen’s rowboat, the Gull. Its paint is peeling, but it has never once let him down.',
  barrel: 'An oil barrel, stencilled LAMP OIL in careful letters. A tin can leans against it, ready to be filled.',
  board: 'NOTICE — FLEET RETURNS AT NIGHTFALL. LAMP KEEPER: LIGHT THE GREAT LAMP. Someone has underlined LIGHT twice.',
  doorLocked: 'The lighthouse door, iron-banded and locked. A brass keyhole glints in the lamplight.',
  doorOpen: 'The lighthouse door stands open. Warm dark and the smell of old oil wait inside.',
  path: 'A worn path climbs the cliff to the lighthouse. Gulls argue over it even in this weather.',
  lampEmpty: 'The great lamp: a cold glass belly, empty of oil, its lens cradle bare. It has waited years for tonight.',
  lampOiled: 'The lamp is full of oil now, amber and patient. It only lacks its lens — and a spark.',
  lampLensed: 'Oil and lens both in place. One spark, and Tidehollow will have a light again.',
  lensCrate: 'A crate marked LENS — FRAGILE. Inside, wrapped in sailcloth, the great lens waits.',
  window: 'From the lamp-room window the whole bay lies below: black water, and somewhere out there, the fleet.',
  stairs: 'Iron stairs wind down into the dark of the tower. The harbour waits at the bottom.',
};

export const USE_LINES = {
  keyOnDoor: { speaker: 'Mara', text: 'The brass key turns — stiff, then smooth. The lighthouse door is open.' },
  wrongKey: { speaker: 'Mara', text: 'That doesn’t fit here. The storm is eating my time — think, Mara.' },
  oilOnLamp: { speaker: 'Mara', text: 'Oil glugs into the lamp, amber and slow. Half the job done.' },
  oilTooEarly: { speaker: 'Mara', text: 'There’s nothing to pour it into yet — the lamp is down in the tower? No — the lamp is here. Wait…' },
  lensOnLamp: { speaker: 'Mara', text: 'The lens settles into its cradle with a soft click. Now it can throw the light for miles.' },
  matchesOnLamp: { speaker: 'Mara', text: 'One match. One breath. The wick catches —' },
  matchesTooSoon: { speaker: 'Mara', text: 'Not yet. A dry lamp lit now would crack the glass. Oil first, then the lens.' },
  needOilFirst: { speaker: 'Mara', text: 'The lens needs a lit lamp to mean anything — and the lamp needs oil first.' },
  takeOil: { speaker: 'Mara', text: 'Oil can, full and heavy. Careful — one spill and the whole night smells of it.' },
  takeLens: { speaker: 'Mara', text: 'The lens, wrapped in sailcloth. It catches even this grey light and throws it back.' },
  alreadyHave: { speaker: 'Mara', text: 'I already have that. No need to carry two.' },
  wrongPlace: { speaker: 'Mara', text: 'That won’t work here. The clock is ticking — the fleet won’t wait.' },
};

export const WIN_LINES = [
  { speaker: 'Mara', text: 'Light! The beam rolls out across the bay, and out in the dark the fleet’s lanterns answer, one by one.' },
  { speaker: 'Mara', text: 'Tidehollow is lit. The fleet is coming home. And I — I am the Lantern Keeper.' },
];

export const LOSE_LINE = {
  speaker: 'Mara',
  text: 'The storm takes the bay, and out in the dark the fleet’s lights go out one by one. I was too slow. The lamp is still dark — but a keeper gets another night. Try again.',
};
