// Every colour in the app lives here. Change a colour once and it changes everywhere.

export type SurfaceColors = {
  background: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  /** Large coloured words on a card, such as the subject name. */
  highlight: string;
  /** The selected tab. */
  accent: string;
};

export const darkColors: SurfaceColors = {
  background: '#07080B',
  card: '#13161F',
  border: '#262A36',
  text: '#F4EFE6',
  muted: '#A2A7B4',
  highlight: '#F08A5D',
  accent: '#DDFB4B',
};

export const lightColors: SurfaceColors = {
  background: '#F6F2EA',
  card: '#FFFFFF',
  border: '#E3DCCF',
  text: '#13161F',
  muted: '#5A5F6C',
  highlight: '#B8451A',
  accent: '#153CC6',
};

// Bright tiles keep the same colours in light and dark mode.
export const tileColors = {
  blue: { background: '#153CC6', text: '#FFFFFF', muted: '#D5DEFF', mark: '#DDFB4B', empty: '#3D5DD3' },
  lime: { background: '#DDFB4B', text: '#111412', muted: '#4A5418', mark: '#3D1BA8', empty: '#A9C22F' },
  red: { background: '#B81D0C', text: '#FFF6EA', muted: '#FFD9CE', mark: '#FFC98A', empty: '#CC4A3B' },
  mint: { background: '#CFF3E1', text: '#04261C', muted: '#36584B', mark: '#04261C', empty: '#A4D3BE' },
  cream: { background: '#FFE9CC', text: '#17120F', muted: '#64574A', mark: '#DC4A0B', empty: '#EBCFA9' },
} as const;

export type TileColor = keyof typeof tileColors;
