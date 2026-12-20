// QR Code data type definitions

export type QRDataType =
  | 'url'
  | 'text'
  | 'email'
  | 'phone'
  | 'sms'
  | 'wifi'
  | 'vcard'
  | 'location'
  | 'event'
  | 'crypto'
  | 'telegram'
  | 'whatsapp';

export interface QRDataForms {
  url: string;
  text: string;
  email: { to: string; subject: string; body: string };
  phone: string;
  sms: { phone: string; message: string };
  wifi: { ssid: string; password: string; encryption: 'NOPASS' | 'WEP' | 'WPA'; hidden: boolean };
  vcard: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    organization: string;
    title: string;
    url: string;
    address: string;
    note: string;
  };
  location: { latitude: string; longitude: string; query: string };
  event: {
    title: string;
    location: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    description: string;
  };
  crypto: { currency: CryptoCurrency; address: string; amount: string; label: string };
  telegram: { username: string; text: string };
  whatsapp: { phone: string; message: string };
}

export type CryptoCurrency = 'BTC' | 'ETH' | 'USDT' | 'LTC' | 'DOGE' | 'BCH';

export const CRYPTO_CURRENCY_LABELS: Record<CryptoCurrency, string> = {
  BTC: 'Bitcoin (BTC)',
  ETH: 'Ethereum (ETH)',
  USDT: 'Tether (USDT, TRC-20)',
  LTC: 'Litecoin (LTC)',
  DOGE: 'Dogecoin (DOGE)',
  BCH: 'Bitcoin Cash (BCH)',
};

export interface QRColorSettings {
  mode: 'solid' | 'gradient';
  foregroundColor: string;
  backgroundColor: string;
  gradientType: 'linear' | 'radial';
  gradientStartColor: string;
  gradientEndColor: string;
  gradientRotation: number;
  useSeparateDotColor: boolean;
  dotColor: string;
  transparentBackground: boolean;
  useSeparateEyeColor: boolean;
  eyeFrameColor: string;
  eyeBallColor: string;
}

export type DotShape =
  | 'square'
  | 'rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded'
  | 'diamond'
  | 'star'
  | 'extra-rounded'
  | 'triangle'
  | 'hexagon'
  | 'flower';

export type EyeFrameShape =
  | 'square'
  | 'dot'
  | 'rounded'
  | 'extra-rounded'
  | 'circle';

export type EyeBallShape =
  | 'square'
  | 'dot'
  | 'rounded'
  | 'circle';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type LogoShape = 'rounded' | 'circle' | 'square';

export const LOGO_SHAPE_LABELS: Record<LogoShape, string> = {
  rounded: 'Скруглённый',
  circle: 'Круг',
  square: 'Квадрат',
};

export type PrintPreset =
  | 'none'
  | 'business-card'
  | 'plastic-card'
  | 'sticker'
  | 'badge'
  | 'menu'
  | 'packaging';

export const QR_DATA_TYPE_LABELS: Record<QRDataType, string> = {
  url: 'URL',
  text: 'Текст',
  email: 'Email',
  phone: 'Телефон',
  sms: 'SMS',
  wifi: 'Wi-Fi',
  vcard: 'Контакт (vCard)',
  location: 'Геолокация',
  event: 'Событие',
  crypto: 'Криптовалюта',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
};

export const QR_DATA_TYPE_ICONS: Record<QRDataType, string> = {
  url: 'Link',
  text: 'Type',
  email: 'Mail',
  phone: 'Phone',
  sms: 'MessageSquare',
  wifi: 'Wifi',
  vcard: 'Contact',
  location: 'MapPin',
  event: 'Calendar',
  crypto: 'Coins',
  telegram: 'Send',
  whatsapp: 'MessageCircle',
};

export const PRINT_PRESET_LABELS: Record<PrintPreset, string> = {
  none: 'Без печати',
  'business-card': 'Визитка',
  'plastic-card': 'Пластиковая карта',
  sticker: 'Наклейка',
  badge: 'Бейдж',
  menu: 'Меню / тейбл-тент',
  packaging: 'Упаковка / коробка',
};

export const DOT_SHAPE_LABELS: Record<DotShape, string> = {
  square: 'Квадрат',
  rounded: 'Скруглённый',
  dots: 'Круги',
  classy: 'Классический',
  'classy-rounded': 'Класс. скруглённый',
  diamond: 'Ромб',
  star: 'Звезда',
  'extra-rounded': 'Макс. скруглённый',
  triangle: 'Треугольник',
  hexagon: 'Шестиугольник',
  flower: 'Цветок',
};

export const EYE_FRAME_LABELS: Record<EyeFrameShape, string> = {
  square: 'Квадрат',
  dot: 'Точка',
  rounded: 'Скруглённый',
  'extra-rounded': 'Макс. скруглённый',
  circle: 'Круг',
};

export const EYE_BALL_LABELS: Record<EyeBallShape, string> = {
  square: 'Квадрат',
  dot: 'Точка',
  rounded: 'Скруглённый',
  circle: 'Круг',
};

/* ------------------------------------------------------------------ */
/* Promo / Branded QR poster                                          */
/* ------------------------------------------------------------------ */

export type PromoBrandId =
  | 'youtube'
  | 'rutube'
  | 'vkvideo'
  | 'vk'
  | 'github'
  | 'orcid'
  | 'telegram'
  | 'whatsapp'
  | 'max'
  | 'tbank'
  | 'stepik'
  | 'plvideo'
  | 'taplink'
  | 'discord'
  | 'twitch'
  | 'x'
  | 'instagram'
  | 'linkedin'
  | 'facebook'
  | 'tiktok'
  | 'chess'
  | 'maestro7it'
  | 'custom';

export interface PromoBrand {
  id: PromoBrandId;
  /** Display label shown at the bottom of the poster in handwriting font */
  label: string;
  /** Optional subtitle rendered above the main label (e.g. "Школа программирования") */
  subtitle?: string;
  /** Main brand color — used for QR dots, arrow and label */
  primaryColor: string;
  /** Secondary accent (e.g. red part of "VK Video"). When set, the label is split into two-color text */
  secondaryColor?: string;
  /** Word in the label that should be colored with secondaryColor */
  secondaryWord?: string;
  /** Use gradient fill for QR modules instead of solid primaryColor */
  useGradient?: boolean;
  gradientStartColor?: string;
  gradientEndColor?: string;
  /**
   * Darkened variant of the brand color used for the QR modules themselves.
   * Light brand colors (T-Bank yellow, ORCID green, X white) are invisible
   * to decoders on the white card — the poster decorations keep the bright
   * brand color, the QR gets the scannable one (contrast >= 3.1:1, verified
   * with jsQR).
   */
  qrColor?: string;
  /** Darkened gradient stops for the QR modules (gradient brands only) */
  qrGradientStart?: string;
  qrGradientEnd?: string;
  /** Optional emoji/icon overlay key drawn in the center instead of the SCAN ME box */
  centerLogoKey?: 'telegram' | 'max' | 'whatsapp' | 'none';
  /** Hint shown on the preset card */
  hint: string;
}

export const PROMO_BRANDS: PromoBrand[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    primaryColor: '#FF0000',
    hint: 'Видео-канал',
  },
  {
    id: 'rutube',
    label: 'Rutube',
    primaryColor: '#FF1A1A',
    hint: 'Видео-платформа',
  },
  {
    id: 'vkvideo',
    label: 'VK Video',
    primaryColor: '#0077FF',
    secondaryColor: '#FF3344',
    secondaryWord: 'Video',
    hint: 'VK Видео',
  },
  {
    id: 'vk',
    label: 'VK',
    primaryColor: '#0077FF',
    hint: 'ВКонтакте',
  },
  {
    id: 'github',
    label: 'GitHub',
    primaryColor: '#2B6CB0',
    hint: 'Профиль / репозиторий',
  },
  {
    id: 'orcid',
    label: 'ORCID',
    primaryColor: '#A6CE39',
    qrColor: '#5C8A1E',
    hint: 'Научный профиль',
  },
  {
    id: 'telegram',
    label: '@username',
    primaryColor: '#229ED9',
    useGradient: true,
    gradientStartColor: '#7B3FEE',
    gradientEndColor: '#229ED9',
    qrGradientEnd: '#1B87C2',
    centerLogoKey: 'telegram',
    hint: 'Telegram-канал',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    primaryColor: '#25D366',
    qrColor: '#128C7E',
    centerLogoKey: 'whatsapp',
    hint: 'Чат WhatsApp',
  },
  {
    id: 'max',
    label: 'MAX',
    primaryColor: '#6C5CE7',
    useGradient: true,
    gradientStartColor: '#6C5CE7',
    gradientEndColor: '#00A3FF',
    qrGradientEnd: '#0077CC',
    centerLogoKey: 'max',
    hint: 'MAX мессенджер',
  },
  {
    id: 'tbank',
    label: 'ТБанк',
    subtitle: 'Перевод по СБП',
    primaryColor: '#FFDD2D',
    qrColor: '#A16207',
    hint: 'Перевод по СБП',
  },
  {
    id: 'stepik',
    label: 'Stepik',
    primaryColor: '#1FA8E0',
    qrColor: '#0E7AB8',
    hint: 'Курсы Stepik',
  },
  {
    id: 'plvideo',
    label: 'PLVideo',
    primaryColor: '#FF0050',
    hint: 'PLVideo канал',
  },
  {
    id: 'taplink',
    label: 'Taplink',
    primaryColor: '#0EAE6E',
    qrColor: '#0B8A57',
    hint: 'Мультиссылка',
  },
  {
    id: 'discord',
    label: 'Discord',
    primaryColor: '#5865F2',
    hint: 'Discord-сервер',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    primaryColor: '#9146FF',
    hint: 'Twitch-канал',
  },
  {
    id: 'x',
    label: 'X',
    primaryColor: '#FFFFFF',
    qrColor: '#000000',
    hint: 'X (Twitter)',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    primaryColor: '#E1306C',
    useGradient: true,
    gradientStartColor: '#FEDA75',
    gradientEndColor: '#E1306C',
    qrGradientStart: '#C2410C',
    hint: 'Instagram-аккаунт',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    primaryColor: '#0A66C2',
    hint: 'LinkedIn-профиль',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    primaryColor: '#1877F2',
    hint: 'Facebook-страница',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    primaryColor: '#FF0050',
    secondaryColor: '#00F2EA',
    secondaryWord: 'Tok',
    hint: 'TikTok-аккаунт',
  },
  {
    id: 'chess',
    label: 'Chess.com',
    primaryColor: '#7FA650',
    qrColor: '#5C7A38',
    hint: 'Шахматный профиль',
  },
  {
    id: 'maestro7it',
    label: 'Maestro7IT',
    subtitle: 'Школа программирования',
    primaryColor: '#2563EB',
    hint: 'Школа программирования',
  },
  {
    id: 'custom',
    label: '',
    primaryColor: '#FF6B00',
    qrColor: '#D95A00',
    hint: 'Свой бренд',
  },
];

export const PROMO_BRAND_LABELS: Record<PromoBrandId, string> = PROMO_BRANDS.reduce(
  (acc, b) => {
    acc[b.id] = b.hint;
    return acc;
  },
  {} as Record<PromoBrandId, string>
);

/** Style of the curved arrow that points to the QR card */
export type ArrowStyle = 'curve-left' | 'none';

/** Text style for the bottom brand label */
export type BrandFontStyle = 'handwriting' | 'bold';

export interface PromoSettings {
  enabled: boolean;
  brand: PromoBrandId;
  /** Custom label — overrides the brand label when non-empty */
  customLabel: string;
  /** Custom subtitle */
  customSubtitle: string;
  /** Override the brand primary color */
  customColor: string | null;
  /** Show the "SCAN ME" overlay in the center of the QR */
  showScanMe: boolean;
  /** Show the curved arrow on the left */
  showArrow: boolean;
  /** Show the brand label at the bottom */
  showLabel: boolean;
  /** Show a thin colored frame around the QR card */
  showFrame: boolean;
  /** Handwriting vs bold font for the label */
  fontStyle: BrandFontStyle;
  /** Optional center avatar/logo image (data URL) drawn as a circle on top of the QR */
  centerAvatar: string | null;
  /** Background color of the poster (default pure black) */
  backgroundColor: string;
  /** Multi-QR mode: render a stack of branded QR cards instead of one */
  multiQr: boolean;
  /** Entries for the multi-QR poster (when multiQr is true) */
  multiQrEntries: MultiQrEntry[];
  /** Optional poster title shown at the top in multi-QR mode */
  multiQrTitle: string;
}

/** A single entry in the multi-QR poster. */
export interface MultiQrEntry {
  id: string;
  brand: PromoBrandId;
  data: string;
  /** Optional override for the bottom label */
  label: string;
}

export const DEFAULT_PROMO_SETTINGS: PromoSettings = {
  enabled: false,
  brand: 'youtube',
  customLabel: '',
  customSubtitle: '',
  customColor: null,
  showScanMe: true,
  showArrow: true,
  showLabel: true,
  showFrame: false,
  fontStyle: 'handwriting',
  centerAvatar: null,
  backgroundColor: '#000000',
  multiQr: false,
  multiQrEntries: [],
  multiQrTitle: '',
};
