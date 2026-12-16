// Three palettes from the 60-30-10 rule: 60% main background, 30% sidebar and second
// surfaces, 10% accent for buttons and highlights.

export type PaletteId = 'noma' | 'orbi' | 'kivo';

export const PALETTES: Record<PaletteId, { name: string; vars: Record<string, string> }> = {
  noma: {
    name: 'NOMA Fog',
    vars: {
      '--paper': '#E8ECEE', '--paper-raised': '#FFFFFF', '--ink': '#0F2E33', '--ink-soft': '#5B6E72',
      '--second': '#0E4D52', '--second-text': '#EDEFE7', '--accent': '#FF6A4D', '--accent-text': '#1A1A1A',
      '--line': '#D3DADE',
    },
  },
  orbi: {
    name: 'ORBI Night',
    vars: {
      '--paper': '#141A2A', '--paper-raised': '#1D2538', '--ink': '#EEF2F8', '--ink-soft': '#93A0B8',
      '--second': '#8FE8C8', '--second-text': '#0F1523', '--accent': '#FF3D8B', '--accent-text': '#0F1523',
      '--line': '#2B3552',
    },
  },
  kivo: {
    name: 'KIVO Cream',
    vars: {
      '--paper': '#F5ECD2', '--paper-raised': '#FFFBF0', '--ink': '#2E1A2B', '--ink-soft': '#7A6474',
      '--second': '#4A2340', '--second-text': '#F5ECD2', '--accent': '#22C55E', '--accent-text': '#1D1020',
      '--line': '#E2D5B4',
    },
  },
};

export function applyPalette(id: PaletteId): void {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(PALETTES[id].vars)) {
    root.style.setProperty(key, value);
  }
}
