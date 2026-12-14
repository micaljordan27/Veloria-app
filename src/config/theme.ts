export type PaletteId =
  | 'veloria'
  | 'rose'
  | 'gold'
  | 'emerald'
  | 'plum'
  | 'terracotta'
  | 'teal'
  | 'noir';

export interface ThemeTokens {
  bg: string;
  bg2: string;
  card: string;
  fg: string;
  muted: string;
  mutedFg: string;
  border: string;
  primary: string;
  primaryStrong: string;
  primaryFg: string;
  accent: string;
  accentSoft: string;
  tintA: string;
  tintB: string;
  tintC: string;
  deep: string;
  deep2: string;
  plum: string;
  plumDeep: string;
  cta1: string;
  cta2: string;
  cta3: string;
  gold: string;
  goldInk: string;
}

export interface PaletteMeta {
  id: PaletteId;
  name: string;
  tagline: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

const SHARED_DARK_BASE = {
  gold: '#E6B454',
  goldInk: '#E6B454',
  cta1: '#F5478F',
  cta2: '#EC1E79',
  cta3: '#C9146A',
  deep2: '#2A0A28',
  plumDeep: '#24071F',
};

export const PALETTES: PaletteMeta[] = [
  {
    id: 'veloria',
    name: 'Signature',
    tagline: 'Imperial plum · champagne & silk',
    light: {
      bg: '#FAF7F5', bg2: '#F4EEF1', card: '#FFFFFF', fg: '#1D0E1D',
      muted: '#F1EAEF', mutedFg: '#6D5C6E', border: 'rgba(35,14,35,0.09)',
      primary: '#4A1248', primaryStrong: '#340A33', primaryFg: '#FFFFFF',
      accent: '#C92A6D', accentSoft: '#EC6A9F',
      tintA: '#F3E8F4', tintB: '#FCE8F0', tintC: '#FAF0DE',
      deep: '#2A0929', deep2: '#1C051C', plum: '#4A1248', plumDeep: '#160416',
      cta1: '#7B1D5C', cta2: '#5A134B', cta3: '#3B0A35',
      gold: '#C9983A', goldInk: '#7D5812',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#100B11', bg2: '#18111A', card: '#1E1521', fg: '#F4EDE6',
      muted: '#291E2D', mutedFg: '#AC98AD', border: 'rgba(255,255,255,0.10)',
      primary: '#E8BE6E', primaryStrong: '#D4A54C', primaryFg: '#1C0E1C',
      accent: '#F06A9E', accentSoft: '#C92A6D',
      tintA: '#2D1E31', tintB: '#361E2C', tintC: '#2D2419',
      deep: '#2D0D2E', plum: '#531750',
      cta1: '#9C2B74', cta2: '#781D5B', cta3: '#531242',
    },
  },
  {
    id: 'rose',
    name: 'Rose Atelier',
    tagline: 'Deep rose · blush silk',
    light: {
      bg: '#FFF7FA', bg2: '#FFEFF6', card: '#FFFEFD', fg: '#3A0F2A',
      muted: '#FAEDF3', mutedFg: '#7D5C6E', border: '#EEDCE6',
      primary: '#C01463', primaryStrong: '#960D4B', primaryFg: '#FFFFFF',
      accent: '#E42A7D', accentSoft: '#FF7BAC',
      tintA: '#FFE8F1', tintB: '#FDE1ED', tintC: '#FFF0EA',
      deep: '#4D0F31', deep2: '#330A20', plum: '#73164B', plumDeep: '#240617',
      cta1: '#F65997', cta2: '#E42A7D', cta3: '#B9145C',
      gold: '#D4992F', goldInk: '#8C5E14',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#1D0F17', bg2: '#24131D', card: '#2A1722', fg: '#F8EBF2',
      muted: '#371F2D', mutedFg: '#C59FB4', border: 'rgba(255,255,255,0.12)',
      primary: '#FF7BAC', primaryStrong: '#E42A7D', primaryFg: '#2A0B1B',
      accent: '#FF5F95', accentSoft: '#E42A7D',
      tintA: '#3A1D2E', tintB: '#441E33', tintC: '#362225',
      deep: '#4A1230', plum: '#73164B',
    },
  },
  {
    id: 'gold',
    name: 'Champagne Gold',
    tagline: 'Liquid gold · warm cream',
    light: {
      bg: '#FFFBF1', bg2: '#FFF6E3', card: '#FFFEFB', fg: '#2C200C',
      muted: '#F6EFE0', mutedFg: '#7A6B52', border: '#EAE0C9',
      primary: '#8C5E14', primaryStrong: '#6E480C', primaryFg: '#FFFFFF',
      accent: '#C08A1E', accentSoft: '#E6B454',
      tintA: '#FAF0D7', tintB: '#FDF4DC', tintC: '#FCEAD5',
      deep: '#3D2B0D', deep2: '#281B07', plum: '#634616', plumDeep: '#1E1405',
      cta1: '#E6B454', cta2: '#C08A1E', cta3: '#8C5E14',
      gold: '#C08A1E', goldInk: '#6E480C',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#1C1509', bg2: '#241B0D', card: '#2B2111', fg: '#F7EFE0',
      muted: '#382B17', mutedFg: '#C6B496', border: 'rgba(255,255,255,0.12)',
      primary: '#E9C06A', primaryStrong: '#DFAF45', primaryFg: '#251B07',
      accent: '#DFAF45', accentSoft: '#E9C06A',
      tintA: '#382B14', tintB: '#423319', tintC: '#3B2814',
      deep: '#42300E', plum: '#634616', cta1: '#E9C06A', cta2: '#C08A1E', cta3: '#8C5E14',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Spa',
    tagline: 'Botanical green · fresh mint',
    light: {
      bg: '#F5FBF7', bg2: '#ECF8F1', card: '#FFFFFF', fg: '#0E291F',
      muted: '#E8F3EC', mutedFg: '#537164', border: '#D5E7DD',
      primary: '#0B7A55', primaryStrong: '#075B3F', primaryFg: '#FFFFFF',
      accent: '#0FA36B', accentSoft: '#4EC79A',
      tintA: '#E1F5EA', tintB: '#DCF6EC', tintC: '#EEF7E3',
      deep: '#0B3527', deep2: '#07241A', plum: '#12543E', plumDeep: '#051A13',
      cta1: '#23B87F', cta2: '#0FA36B', cta3: '#0B7A55',
      gold: '#D4992F', goldInk: '#8C5E14',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#0D1613', bg2: '#111E19', card: '#162620', fg: '#E7F5EE',
      muted: '#1E332B', mutedFg: '#96B8A8', border: 'rgba(255,255,255,0.12)',
      primary: '#57CE9E', primaryStrong: '#4EC79A', primaryFg: '#07241A',
      accent: '#4EC79A', accentSoft: '#23B87F',
      tintA: '#1B382C', tintB: '#1E4032', tintC: '#243528',
      deep: '#0E3829', plum: '#12543E', cta1: '#57CE9E', cta2: '#0FA36B', cta3: '#0B7A55',
    },
  },
  {
    id: 'plum',
    name: 'Plum Noir',
    tagline: 'Velvet plum · mauve mist',
    light: {
      bg: '#FBF6FA', bg2: '#F6EDF4', card: '#FFFFFF', fg: '#2C1125',
      muted: '#F2E7F0', mutedFg: '#77596F', border: '#E4D3E1',
      primary: '#7A1E5E', primaryStrong: '#5B1345', primaryFg: '#FFFFFF',
      accent: '#A8327E', accentSoft: '#D873AE',
      tintA: '#F3E3EF', tintB: '#F8E3EE', tintC: '#F6EAE6',
      deep: '#3D1030', deep2: '#280920', plum: '#5E184A', plumDeep: '#1C0616',
      cta1: '#C74E97', cta2: '#A8327E', cta3: '#7A1E5E',
      gold: '#D4992F', goldInk: '#8C5E14',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#1A0F18', bg2: '#221420', card: '#281826', fg: '#F4EAF2',
      muted: '#342131', mutedFg: '#BA9EB5', border: 'rgba(255,255,255,0.12)',
      primary: '#D873AE', primaryStrong: '#C74E97', primaryFg: '#280920',
      accent: '#C74E97', accentSoft: '#A8327E',
      tintA: '#382034', tintB: '#41233C', tintC: '#36242C',
      deep: '#3F1435', plum: '#5E184A', cta1: '#D873AE', cta2: '#A8327E', cta3: '#7A1E5E',
    },
  },
  {
    id: 'terracotta',
    name: 'Terracotta Sun',
    tagline: 'Warm clay · amber glow',
    light: {
      bg: '#FFF9F2', bg2: '#FFF2E5', card: '#FFFEFC', fg: '#331A0A',
      muted: '#F7ECE1', mutedFg: '#7D6351', border: '#EAD9C9',
      primary: '#A64F1D', primaryStrong: '#7E3912', primaryFg: '#FFFFFF',
      accent: '#DD6A1F', accentSoft: '#F5A25D',
      tintA: '#FCEBD9', tintB: '#FDE7D4', tintC: '#FDF1DD',
      deep: '#47210B', deep2: '#2E1406', plum: '#743714', plumDeep: '#210E04',
      cta1: '#F58A3E', cta2: '#DD6A1F', cta3: '#A64F1D',
      gold: '#D4992F', goldInk: '#7E3912',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#1D1309', bg2: '#25180C', card: '#2C1D0F', fg: '#F7EDE2',
      muted: '#3A2817', mutedFg: '#C5AA92', border: 'rgba(255,255,255,0.12)',
      primary: '#F5A25D', primaryStrong: '#E88E3F', primaryFg: '#2E1406',
      accent: '#E88E3F', accentSoft: '#DD6A1F',
      tintA: '#3B2613', tintB: '#462C16', tintC: '#3C2B14',
      deep: '#47240D', plum: '#743714', cta1: '#F5A25D', cta2: '#DD6A1F', cta3: '#A64F1D',
    },
  },
  {
    id: 'teal',
    name: 'Teal Serenity',
    tagline: 'Coastal teal · calm aqua',
    light: {
      bg: '#F3FAF9', bg2: '#E9F6F5', card: '#FFFFFF', fg: '#0B2626',
      muted: '#E4F1F0', mutedFg: '#4F6E6E', border: '#D0E4E3',
      primary: '#0D6E6E', primaryStrong: '#085252', primaryFg: '#FFFFFF',
      accent: '#12A5A0', accentSoft: '#5CC9C4',
      tintA: '#DCF2F1', tintB: '#D9F5F3', tintC: '#EAF4E8',
      deep: '#0A3333', deep2: '#062222', plum: '#115050', plumDeep: '#041818',
      cta1: '#2BB3AD', cta2: '#12A5A0', cta3: '#0D6E6E',
      gold: '#D4992F', goldInk: '#8C5E14',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#0C1715', bg2: '#10201E', card: '#142725', fg: '#E6F5F4',
      muted: '#1C3432', mutedFg: '#92B5B3', border: 'rgba(255,255,255,0.12)',
      primary: '#5CC9C4', primaryStrong: '#2BB3AD', primaryFg: '#062222',
      accent: '#2BB3AD', accentSoft: '#12A5A0',
      tintA: '#173735', tintB: '#1A403E', tintC: '#1F342D',
      deep: '#0C3634', plum: '#115050', cta1: '#5CC9C4', cta2: '#12A5A0', cta3: '#0D6E6E',
    },
  },
  {
    id: 'noir',
    name: 'Monochrome Noir',
    tagline: 'Ink & ivory · quiet luxury',
    light: {
      bg: '#FAFAF8', bg2: '#F4F3F0', card: '#FFFFFF', fg: '#19171D',
      muted: '#EFEFF2', mutedFg: '#635F6B', border: '#E1DFE6',
      primary: '#26232B', primaryStrong: '#121016', primaryFg: '#FFFFFF',
      accent: '#4A4552', accentSoft: '#8C8698',
      tintA: '#ECEBEF', tintB: '#E9E7EE', tintC: '#F2EFEA',
      deep: '#1C1A21', deep2: '#121016', plum: '#454050', plumDeep: '#0C0B10',
      cta1: '#575161', cta2: '#3A3644', cta3: '#1C1A21',
      gold: '#B58938', goldInk: '#6E4E14',
    },
    dark: {
      ...SHARED_DARK_BASE,
      bg: '#141318', bg2: '#1A1820', card: '#201E27', fg: '#F2F0F5',
      muted: '#292632', mutedFg: '#A6A0B0', border: 'rgba(255,255,255,0.12)',
      primary: '#B5AEC1', primaryStrong: '#8C8698', primaryFg: '#121016',
      accent: '#8C8698', accentSoft: '#6E6879',
      tintA: '#26242E', tintB: '#2A2730', tintC: '#1F1E24',
      deep: '#1C1A21', plum: '#454050', cta1: '#B5AEC1', cta2: '#6E6879', cta3: '#3A3644',
    },
  },
];

export const PALETTE_IDS: PaletteId[] = PALETTES.map((p) => p.id);
export const DEFAULT_PALETTE: PaletteId = 'veloria';

export function getPalette(id: string | null | undefined): PaletteMeta {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const TYPE = {
  eyebrow: { fontSize: 10.5, fontWeight: '700' as const, letterSpacing: 1.0, textTransform: 'uppercase' as const },
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.4, lineHeight: 30 },
  h2: { fontSize: 18, fontWeight: '800' as const, letterSpacing: -0.3, lineHeight: 24 },
  h3: { fontSize: 15, fontWeight: '700' as const, letterSpacing: -0.15, lineHeight: 20 },
  body: { fontSize: 13.5, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 16 },
  tabular: { fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
};
