export interface ColorPreset {
  name: string;
  mode: 'solid' | 'gradient';
  foregroundColor?: string;
  backgroundColor?: string;
  gradientStartColor?: string;
  gradientEndColor?: string;
}

/**
 * Quick color presets shown as swatches at the top of the color panel.
 * Dark-foreground presets (solid black, indigo, emerald, ruby, graphite).
 */
export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Чёрный', mode: 'solid', foregroundColor: '#000000', backgroundColor: '#FFFFFF' },
  { name: 'Индиго', mode: 'solid', foregroundColor: '#4F46E5', backgroundColor: '#FFFFFF' },
  { name: 'Изумруд', mode: 'solid', foregroundColor: '#059669', backgroundColor: '#FFFFFF' },
  { name: 'Гранат', mode: 'solid', foregroundColor: '#DC2626', backgroundColor: '#FFFFFF' },
  { name: 'Графит', mode: 'solid', foregroundColor: '#111827', backgroundColor: '#F3F4F6' },
  { name: 'Ночь', mode: 'solid', foregroundColor: '#F8FAFC', backgroundColor: '#0F172A' },
  { name: 'Закат', mode: 'gradient', gradientStartColor: '#EA580C', gradientEndColor: '#7C3AED' },
  { name: 'Океан', mode: 'gradient', gradientStartColor: '#0891B2', gradientEndColor: '#8B5CF6' },
];

/** Seasonal / mood-based color themes — each is a small set of coordinated colors. */
export interface ColorTheme {
  id: string;
  name: string;
  presets: ColorPreset[];
}

/**
 * Gradient presets use dark shades of the same hue on purpose: QR decoders
 * binarize by luminance, and light colors (< ~3:1 contrast against the
 * background) merge with it — the code becomes unscannable. Every gradient
 * stop here was verified to decode successfully with jsQR.
 */
export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'seasons',
    name: 'Сезоны',
    presets: [
      { name: 'Весна', mode: 'gradient', gradientStartColor: '#4D7C0F', gradientEndColor: '#166534' },
      { name: 'Лето', mode: 'gradient', gradientStartColor: '#C2410C', gradientEndColor: '#A16207' },
      { name: 'Осень', mode: 'gradient', gradientStartColor: '#B45309', gradientEndColor: '#9F1239' },
      { name: 'Зима', mode: 'gradient', gradientStartColor: '#0E7490', gradientEndColor: '#0F766E' },
    ],
  },
  {
    id: 'mood',
    name: 'Настроение',
    presets: [
      { name: 'Огонь', mode: 'gradient', gradientStartColor: '#FF512F', gradientEndColor: '#DD2476' },
      { name: 'Лаванда', mode: 'gradient', gradientStartColor: '#8E2DE2', gradientEndColor: '#4A00E0' },
      { name: 'Мята', mode: 'gradient', gradientStartColor: '#0F766E', gradientEndColor: '#4D7C0F' },
      { name: 'Розовый', mode: 'gradient', gradientStartColor: '#BE123C', gradientEndColor: '#9F1239' },
    ],
  },
  {
    id: 'pastel',
    name: 'Пастель',
    presets: [
      { name: 'Пудра', mode: 'solid', foregroundColor: '#A14A58', backgroundColor: '#FFF5F7' },
      { name: 'Мята', mode: 'solid', foregroundColor: '#2F7A5E', backgroundColor: '#F0F7F4' },
      { name: 'Лаванда', mode: 'solid', foregroundColor: '#6D5BA6', backgroundColor: '#F5F2FA' },
      { name: 'Голубой', mode: 'solid', foregroundColor: '#3D6E96', backgroundColor: '#F0F5FA' },
    ],
  },
  {
    id: 'mono',
    name: 'Монохром',
    presets: [
      { name: 'Чёрный', mode: 'solid', foregroundColor: '#000000', backgroundColor: '#FFFFFF' },
      { name: 'Тёмно-серый', mode: 'solid', foregroundColor: '#374151', backgroundColor: '#F9FAFB' },
      { name: 'Серый', mode: 'solid', foregroundColor: '#6B7280', backgroundColor: '#F3F4F6' },
      { name: 'Стальной', mode: 'solid', foregroundColor: '#4B5563', backgroundColor: '#F9FAFB' },
    ],
  },
];
