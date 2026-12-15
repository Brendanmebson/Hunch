/**
 * Logo files for kit makers and shirt sponsors, in public/kit. A brand without a file
 * is printed as its name instead. See public/kit/CREDITS.md before launch.
 */
type KitLogo = {
  readonly src: string;
  /** The name printed beside an icon-only logo, so it reads as the brand's full lockup. */
  readonly label?: string;
  /** Print the name before the icon rather than after it. */
  readonly labelFirst?: boolean;
};

type KitLogoFile = { readonly file: string; readonly label?: string; readonly labelFirst?: boolean };

const KIT_LOGO_FILES: Readonly<Record<string, KitLogoFile>> = {
  Adidas: { file: 'adidas.svg' },
  Nike: { file: 'nike.svg' },
  Puma: { file: 'puma.svg' },
  'New Balance': { file: 'new-balance.svg' },
  Kappa: { file: 'kappa.png' },
  Jako: { file: 'jako.png' },
  Mizuno: { file: 'mizuno.png' },
  Macron: { file: 'macron.png' },
  Umbro: { file: 'umbro.png' },
  Indeed: { file: 'indeed.svg', label: 'indeed' },
  'American Express': { file: 'american-express.svg' },
  Temporal: { file: 'temporal.svg', label: 'Temporal' },
  ClickHouse: { file: 'clickhouse.svg', label: 'ClickHouse' },
  'Red Bull': { file: 'red-bull.svg', label: 'Red Bull' },
  'Etihad Airways': { file: 'etihad-airways.svg' },
  Snapdragon: { file: 'snapdragon.svg', label: 'Snapdragon' },
  Spotify: { file: 'spotify.svg', label: 'Spotify' },
  Jeep: { file: 'jeep.svg' },
  Suzuki: { file: 'suzuki.svg', label: 'SUZUKI' },
  Telekom: { file: 'telekom.svg', label: 'Telekom' },
  Vodafone: { file: 'vodafone.svg', label: 'vodafone' },
  SAP: { file: 'sap.svg' },
  Volkswagen: { file: 'volkswagen.svg' },
  Auchan: { file: 'auchan.svg', label: 'AUCHAN' },
  Boulanger: { file: 'boulanger.svg', label: 'Boulanger' },
  Robinhood: { file: 'robinhood.svg', label: 'Robinhood' },
  'Qatar Airways': { file: 'qatar-airways.svg', label: 'QATAR AIRWAYS' },
  'CMC Markets': { file: 'cmc-markets.png', label: 'CMC Markets' },
  Marex: { file: 'marex.png' },
  Kutxabank: { file: 'kutxabank.png' },
  'Riyadh Air': { file: 'riyadh-air.png' },
  Polymarket: { file: 'polymarket.png' },
  'CMA CGM': { file: 'cma-cgm.png' },
  Lexware: { file: 'lexware.png' },
  LBBW: { file: 'lbbw.png' },
  Betsson: { file: 'betsson.png' },
  Digi: { file: 'digi.png' },
};

/** The logo for a kit maker or sponsor, or undefined when we don't hold one. */
export const kitLogoFor = (brand: string): KitLogo | undefined => {
  const entry = KIT_LOGO_FILES[brand];
  if (entry === undefined) return undefined;
  return {
    src: `/kit/${entry.file}`,
    ...(entry.label ? { label: entry.label } : {}),
    ...(entry.labelFirst ? { labelFirst: true } : {}),
  };
};
