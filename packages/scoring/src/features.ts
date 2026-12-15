/**
 * The parts of the face, and how the shirt is worn. All free. The ids are the same
 * for both bodies; each is drawn its own way for a man and a woman.
 */

type Option = { readonly id: string; readonly name: string };
type Options = readonly [Option, ...Option[]];

/** The first option of each is what a new character starts with. */
export const CHARACTER_FEATURES = {
  face: [
    { id: 'fs-oval', name: 'Oval' },
    { id: 'fs-round', name: 'Round' },
    { id: 'fs-square', name: 'Square' },
    { id: 'fs-heart', name: 'Heart' },
    { id: 'fs-long', name: 'Long' },
    { id: 'fs-diamond', name: 'Diamond' },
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
} as const satisfies Readonly<Record<string, Options>>;

export type FeatureKey = keyof typeof CHARACTER_FEATURES;
