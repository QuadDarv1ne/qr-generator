import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  QRDataType,
  QRDataForms,
  QRColorSettings,
  DotShape,
  EyeFrameShape,
  EyeBallShape,
  ErrorCorrectionLevel,
  PrintPreset,
  LogoShape,
  PromoSettings,
  PromoBrandId,
  BrandFontStyle,
  MultiQrEntry,
} from './qr-types';
import { DEFAULT_PROMO_SETTINGS } from './qr-types';

interface LogoState {
  dataUrl: string | null;
  name: string;
}

interface QRStore {
  // Data type
  dataType: QRDataType;
  setDataType: (t: QRDataType) => void;

  // Form data
  formData: QRDataForms;
  updateFormData: <K extends keyof QRDataForms>(key: K, value: QRDataForms[K]) => void;

  // Colors
  colors: QRColorSettings;
  updateColors: (partial: Partial<QRColorSettings>) => void;

  // Logo
  logo: LogoState;
  setLogo: (logo: LogoState) => void;
  logoSize: number;
  setLogoSize: (s: number) => void;
  logoShape: LogoShape;
  setLogoShape: (s: LogoShape) => void;

  // Design
  dotShape: DotShape;
  setDotShape: (s: DotShape) => void;
  eyeFrame: EyeFrameShape;
  setEyeFrame: (s: EyeFrameShape) => void;
  eyeBall: EyeBallShape;
  setEyeBall: (s: EyeBallShape) => void;

  // Settings
  errorCorrection: ErrorCorrectionLevel;
  setErrorCorrection: (l: ErrorCorrectionLevel) => void;
  resolution: number;
  setResolution: (r: number) => void;
  margin: number;
  setMargin: (m: number) => void;
  printPreset: PrintPreset;
  setPrintPreset: (p: PrintPreset) => void;

  // Promo / Branded QR poster
  promo: PromoSettings;
  setPromo: (partial: Partial<PromoSettings>) => void;
  setPromoBrand: (b: PromoBrandId) => void;
  togglePromo: (enabled?: boolean) => void;
  setPromoFontStyle: (s: BrandFontStyle) => void;
  setPromoAvatar: (dataUrl: string | null) => void;
  addMultiQrEntry: (entry?: Partial<MultiQrEntry>) => void;
  updateMultiQrEntry: (id: string, partial: Partial<MultiQrEntry>) => void;
  removeMultiQrEntry: (id: string) => void;

  // Reset all settings to defaults
  reset: () => void;

  // Snapshot of all settings (without logo) for saving/restoring in history
  snapshotAll: () => QRSnapshot;
}

/**
 * Snapshot of all QR settings (without the logo image).
 * Used for saving/restoring QR codes in history.
 */
export interface QRSnapshot {
  dataType: QRDataType;
  formData: QRDataForms;
  colors: QRColorSettings;
  logoSize: number;
  logoShape: LogoShape;
  dotShape: DotShape;
  eyeFrame: EyeFrameShape;
  eyeBall: EyeBallShape;
  errorCorrection: ErrorCorrectionLevel;
  resolution: number;
  margin: number;
  printPreset: PrintPreset;
  promo: PromoSettings;
}

const defaultFormData: QRDataForms = {
  url: 'https://example.com',
  text: '',
  email: { to: '', subject: '', body: '' },
  phone: '',
  sms: { phone: '', message: '' },
  wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
  vcard: {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    organization: '',
    title: '',
    url: '',
    address: '',
    note: '',
  },
  location: { latitude: '', longitude: '', query: '' },
  event: {
    title: '',
    location: '',
    startDate: '',
    startTime: '09:00',
    endDate: '',
    endTime: '10:00',
    description: '',
  },
  crypto: { currency: 'BTC', address: '', amount: '', label: '' },
  telegram: { username: '', text: '' },
  whatsapp: { phone: '', message: '' },
};

const defaultColors: QRColorSettings = {
  mode: 'solid',
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
  gradientType: 'linear',
  gradientStartColor: '#000000',
  gradientEndColor: '#4F46E5',
  gradientRotation: 0,
  useSeparateDotColor: false,
  dotColor: '#000000',
  transparentBackground: false,
  useSeparateEyeColor: false,
  eyeFrameColor: '#000000',
  eyeBallColor: '#000000',
};

const initialState = {
  dataType: 'url' as QRDataType,
  formData: defaultFormData,
  colors: defaultColors,
  logo: { dataUrl: null as string | null, name: '' },
  logoSize: 22,
  logoShape: 'rounded' as LogoShape,
  dotShape: 'square' as DotShape,
  eyeFrame: 'square' as EyeFrameShape,
  eyeBall: 'square' as EyeBallShape,
  errorCorrection: 'M' as ErrorCorrectionLevel,
  resolution: 1024,
  margin: 8,
  printPreset: 'none' as PrintPreset,
  promo: { ...DEFAULT_PROMO_SETTINGS },
};

export const useQRStore = create<QRStore>()(
  persist(
    (set) => ({
      ...initialState,

      setDataType: (dataType) => set({ dataType }),

      updateFormData: (key, value) =>
        set((state) => ({ formData: { ...state.formData, [key]: value } })),

      updateColors: (partial) =>
        set((state) => ({ colors: { ...state.colors, ...partial } })),

      setLogo: (logo) => set({ logo }),

      setLogoSize: (logoSize) => set({ logoSize }),

      setLogoShape: (logoShape) => set({ logoShape }),

      setDotShape: (dotShape) => set({ dotShape }),

      setEyeFrame: (eyeFrame) => set({ eyeFrame }),

      setEyeBall: (eyeBall) => set({ eyeBall }),

      setErrorCorrection: (errorCorrection) => set({ errorCorrection }),

      setResolution: (resolution) => set({ resolution }),

      setMargin: (margin) => set({ margin }),

      setPrintPreset: (printPreset) => set({ printPreset }),

      // Promo / Branded QR poster
      setPromo: (partial) =>
        set((state) => ({ promo: { ...state.promo, ...partial } })),

      setPromoBrand: (brand) =>
        set((state) => ({ promo: { ...state.promo, brand } })),

      togglePromo: (enabled) =>
        set((state) => ({
          promo: {
            ...state.promo,
            enabled: typeof enabled === 'boolean' ? enabled : !state.promo.enabled,
          },
        })),

      setPromoFontStyle: (fontStyle) =>
        set((state) => ({ promo: { ...state.promo, fontStyle } })),

      setPromoAvatar: (centerAvatar) =>
        set((state) => ({ promo: { ...state.promo, centerAvatar } })),

      addMultiQrEntry: (entry) =>
        set((state) => {
          const id =
            entry?.id ?? `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const newEntry: MultiQrEntry = {
            id,
            brand: entry?.brand ?? 'youtube',
            data: entry?.data ?? '',
            label: entry?.label ?? '',
          };
          // Cap at 6 entries to keep the poster layout sane
          if (state.promo.multiQrEntries.length >= 6) return {};
          return {
            promo: {
              ...state.promo,
              multiQrEntries: [...state.promo.multiQrEntries, newEntry],
            },
          };
        }),

      updateMultiQrEntry: (id, partial) =>
        set((state) => ({
          promo: {
            ...state.promo,
            multiQrEntries: state.promo.multiQrEntries.map((e) =>
              e.id === id ? { ...e, ...partial } : e
            ),
          },
        })),

      removeMultiQrEntry: (id) =>
        set((state) => ({
          promo: {
            ...state.promo,
            multiQrEntries: state.promo.multiQrEntries.filter((e) => e.id !== id),
          },
        })),

      // Reset all settings to defaults
      reset: () => set({ ...initialState }),

      // Snapshot of all settings (without logo) for saving/restoring in history
      snapshotAll: () => {
        const s = useQRStore.getState();
        return {
          dataType: s.dataType,
          formData: s.formData,
          colors: s.colors,
          logoSize: s.logoSize,
          logoShape: s.logoShape,
          dotShape: s.dotShape,
          eyeFrame: s.eyeFrame,
          eyeBall: s.eyeBall,
          errorCorrection: s.errorCorrection,
          resolution: s.resolution,
          margin: s.margin,
          printPreset: s.printPreset,
          promo: s.promo,
        };
      },
    }),
    {
      name: 'qr-generator-settings',
      // SSR-safe: on the server there is no localStorage, so persistence is skipped
      storage:
        typeof window !== 'undefined'
          ? createJSONStorage(() => localStorage)
          : undefined,
      partialize: (state) => ({
        ...state,
        // Do not persist the logo (large data URL may exceed localStorage quota)
        logo: { dataUrl: null, name: '' },
        // Do not persist the promo center avatar (large data URL)
        promo: { ...state.promo, centerAvatar: null },
      }),
      // Rehydration guard: older persisted states may miss newer promo fields
      // (multiQr, multiQrEntries, multiQrTitle, showFrame, customLabel, ...).
      // Without this merge the renderers would crash on
      // "Cannot read properties of undefined (reading 'trim')".
      merge: (persisted, current) => {
        const persistedState = (persisted ?? {}) as Partial<QRStore>;
        const persistedPromo =
          (persistedState.promo as PromoSettings | undefined) ?? DEFAULT_PROMO_SETTINGS;
        return {
          ...current,
          ...persistedState,
          promo: {
            ...DEFAULT_PROMO_SETTINGS,
            ...persistedPromo,
            // Never rehydrate the avatar — it was stripped by partialize
            centerAvatar: null,
            // Entries must always be an array
            multiQrEntries: Array.isArray(persistedPromo.multiQrEntries)
              ? persistedPromo.multiQrEntries
              : [],
            // Text fields must always be strings for .trim() calls
            customLabel: typeof persistedPromo.customLabel === 'string' ? persistedPromo.customLabel : '',
            customSubtitle: typeof persistedPromo.customSubtitle === 'string' ? persistedPromo.customSubtitle : '',
            multiQrTitle: typeof persistedPromo.multiQrTitle === 'string' ? persistedPromo.multiQrTitle : '',
          },
        };
      },
    }
  )
);
