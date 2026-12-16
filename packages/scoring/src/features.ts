/**
 * The parts of the face, and how the shirt is worn. All free. The ids are the same
 * for both bodies; each is drawn its own way for a man and a woman.
 */

type Option = { readonly id: string; readonly name: string };
type Options = readonly [Option, ...Option[]];

/** The first option of each is what a new character starts with. Similar face shapes sit next to each other. */
export const CHARACTER_FEATURES = {
  face: [
    { id: 'fs-oval', name: 'Oval' },
    { id: 'fs-slimoval', name: 'Slim oval' },
    { id: 'fs-fulloval', name: 'Full oval' },
    { id: 'fs-bluntoval', name: 'Blunt oval' },
    { id: 'fs-highcheek', name: 'High cheekbones' },
    { id: 'fs-egg', name: 'Egg' },
    { id: 'fs-softegg', name: 'Soft egg' },
    { id: 'fs-tallegg', name: 'Tall egg' },
    { id: 'fs-shortegg', name: 'Short egg' },
    { id: 'fs-pearoval', name: 'Pear oval' },
    { id: 'fs-narrow', name: 'Narrow' },
    { id: 'fs-round', name: 'Round' },
    { id: 'fs-baby', name: 'Baby face' },
    { id: 'fs-chubby', name: 'Chubby' },
    { id: 'fs-wide', name: 'Wide' },
    { id: 'fs-square', name: 'Square' },
    { id: 'fs-softsquare', name: 'Soft square' },
    { id: 'fs-strong', name: 'Strong' },
    { id: 'fs-heavy', name: 'Heavy jaw' },
    { id: 'fs-angular', name: 'Angular' },
    { id: 'fs-rectangle', name: 'Rectangle' },
    { id: 'fs-long', name: 'Long' },
    { id: 'fs-heart', name: 'Heart' },
    { id: 'fs-diamond', name: 'Diamond' },
    { id: 'fs-inverted', name: 'Inverted triangle' },
    { id: 'fs-triangle', name: 'Triangle' },
    { id: 'fs-pointed', name: 'Pointed chin' },
    { id: 'fs-taper', name: 'Tapered' },
  ],
  eyes: [
    { id: 'ey-almond', name: 'Almond' },
    { id: 'ey-round', name: 'Round' },
    { id: 'ey-big', name: 'Big' },
    { id: 'ey-narrow', name: 'Narrow' },
    { id: 'ey-upturned', name: 'Upturned' },
    { id: 'ey-downturned', name: 'Downturned' },
    { id: 'ey-hooded', name: 'Hooded' },
    { id: 'ey-sleepy', name: 'Sleepy' },
  ],
  eyeColour: [
    { id: 'ec-brown', name: 'Brown' },
    { id: 'ec-dark', name: 'Dark brown' },
    { id: 'ec-hazel', name: 'Hazel' },
    { id: 'ec-amber', name: 'Amber' },
    { id: 'ec-green', name: 'Green' },
    { id: 'ec-blue', name: 'Blue' },
    { id: 'ec-grey', name: 'Grey' },
  ],
  brows: [
    { id: 'br-natural', name: 'Natural' },
    { id: 'br-thick', name: 'Thick' },
    { id: 'br-thin', name: 'Thin' },
    { id: 'br-arched', name: 'Arched' },
    { id: 'br-straight', name: 'Straight' },
    { id: 'br-fierce', name: 'Fierce' },
  ],
  nose: [
    { id: 'ns-soft', name: 'Soft' },
    { id: 'ns-button', name: 'Button' },
    { id: 'ns-straight', name: 'Straight' },
    { id: 'ns-wide', name: 'Wide' },
    { id: 'ns-pointed', name: 'Pointed' },
    { id: 'ns-curved', name: 'Curved' },
  ],
  mouth: [
    { id: 'mo-smile', name: 'Smile' },
    { id: 'mo-grin', name: 'Grin' },
    { id: 'mo-laugh', name: 'Laugh' },
    { id: 'mo-smirk', name: 'Smirk' },
    { id: 'mo-calm', name: 'Calm' },
    { id: 'mo-pout', name: 'Pout' },
  ],
  ears: [
    { id: 'ea-round', name: 'Round' },
    { id: 'ea-small', name: 'Small' },
    { id: 'ea-large', name: 'Large' },
    { id: 'ea-out', name: 'Sticking out' },
    { id: 'ea-pointed', name: 'Pointed' },
  ],
  /** Drawn on the male character only. The first is clean shaven. */
  beard: [
    { id: 'bz-none', name: 'Clean shaven' },
    { id: 'bz-stubble', name: 'Stubble' },
    { id: 'bz-moustache', name: 'Moustache' },
    { id: 'bz-handlebar', name: 'Handlebar' },
    { id: 'bz-soulpatch', name: 'Soul patch' },
    { id: 'bz-goatee', name: 'Goatee' },
    { id: 'bz-circle', name: 'Circle beard' },
    { id: 'bz-chinstrap', name: 'Chin strap' },
    { id: 'bz-short', name: 'Short beard' },
    { id: 'bz-full', name: 'Full beard' },
    { id: 'bz-long', name: 'Long beard' },
  ],
  /** Drawn on the female character only. */
  earrings: [
    { id: 'er-studs', name: 'Gold studs' },
    { id: 'er-none', name: 'None' },
    { id: 'er-pearls', name: 'Pearls' },
    { id: 'er-hoops', name: 'Hoops' },
    { id: 'er-bighoops', name: 'Big hoops' },
    { id: 'er-drops', name: 'Drops' },
  ],
  sleeves: [
    { id: 'sl-auto', name: 'As designed' },
    { id: 'sl-short', name: 'Short sleeves' },
    { id: 'sl-long', name: 'Long sleeves' },
  ],
  tuck: [
    { id: 'tk-out', name: 'Tucked out' },
    { id: 'tk-in', name: 'Tucked in' },
  ],
  pose: [
    { id: 'ps-relaxed', name: 'Relaxed' },
    { id: 'ps-fist', name: 'Fists' },
    { id: 'ps-wall', name: 'Hands behind' },
    { id: 'ps-wave', name: 'One hand up' },
    { id: 'ps-cheer', name: 'Both hands up' },
  ],
} as const satisfies Readonly<Record<string, Options>>;

export type FeatureKey = keyof typeof CHARACTER_FEATURES;
