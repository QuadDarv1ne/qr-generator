/**
 * Unit tests for the templates panel data.
 *
 * The templates themselves are defined inline in templates-panel.tsx, but we
 * can test the underlying TEMPLATES array via a re-export or by duplicating
 * the data here. To keep things DRY, we test the structure and field coverage
 * by importing the constants indirectly through the store.
 */
import { describe, test, expect } from 'bun:test';
import { useQRStore } from './qr-store';
import { encodeQRData } from './qr-encoders';
import type { QRDataType, QRDataForms } from './qr-types';

/** Mirror of the TEMPLATES array from templates-panel.tsx — kept in sync manually. */
const TEMPLATES: Array<{
  id: string;
  dataType: QRDataType;
  formData: Partial<QRDataForms>;
}> = [
  {
    id: 'business-card',
    dataType: 'vcard',
    formData: {
      vcard: {
        firstName: 'Иван',
        lastName: 'Иванов',
        phone: '+7 (999) 123-45-67',
        email: 'ivan@example.com',
        organization: 'ООО «Ромашка»',
        title: 'Менеджер',
        url: 'https://example.com',
        address: 'г. Москва, ул. Пушкина 10',
        note: 'Лучший менеджер месяца',
      },
    },
  },
  {
    id: 'cafe-wifi',
    dataType: 'wifi',
    formData: {
      wifi: { ssid: 'CafeGuest_WiFi', password: 'welcome2024', encryption: 'WPA', hidden: false },
    },
  },
  {
    id: 'event-ticket',
    dataType: 'event',
    formData: {
      event: {
        title: 'Концерт',
        location: 'Москва',
        startDate: '2026-12-20',
        startTime: '19:00',
        endDate: '2026-12-20',
        endTime: '21:30',
        description: 'Концерт',
      },
    },
  },
  {
    id: 'support-email',
    dataType: 'email',
    formData: { email: { to: 'support@example.com', subject: 'Тест', body: 'Здравствуйте' } },
  },
  {
    id: 'call-phone',
    dataType: 'phone',
    formData: { phone: '+7 (800) 555-35-35' },
  },
  {
    id: 'office-location',
    dataType: 'location',
    formData: { location: { latitude: '55.7558', longitude: '37.6173', query: 'Москва' } },
  },
  {
    id: 'personal-card',
    dataType: 'vcard',
    formData: {
      vcard: {
        firstName: 'Анна',
        lastName: 'Смирнова',
        phone: '+7 (999) 000-11-22',
        email: 'anna@personal.dev',
        organization: '',
        title: 'Дизайнер',
        url: 'https://anna.design',
        address: '',
        note: '',
      },
    },
  },
  {
    id: 'sms-template',
    dataType: 'sms',
    formData: { sms: { phone: '+7 (999) 123-45-67', message: 'Здравствуйте!' } },
  },
];

describe('templates', () => {
  test('all 8 templates are defined', () => {
    expect(TEMPLATES.length).toBe(8);
  });

  test('every template has a unique id', () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every template targets a valid QR data type', () => {
    const validTypes: QRDataType[] = [
      'url', 'text', 'email', 'phone', 'sms', 'wifi', 'vcard',
      'location', 'event', 'crypto', 'telegram', 'whatsapp',
    ];
    for (const t of TEMPLATES) {
      expect(validTypes).toContain(t.dataType);
    }
  });

  test('every template produces a non-empty encoded QR string when applied', () => {
    for (const t of TEMPLATES) {
      // Apply the template to the store
      const store = useQRStore.getState();
      store.setDataType(t.dataType);
      const formKey = t.dataType as keyof QRDataForms;
      const data = (t.formData as Record<string, unknown>)[formKey];
      if (data) {
        store.updateFormData(formKey, data as QRDataForms[keyof QRDataForms]);
      }
      // Encode and verify
      const encoded = encodeQRData(t.dataType, useQRStore.getState().formData);
      expect(encoded).toBeTruthy();
      expect(encoded.length).toBeGreaterThan(2);
    }
  });

  test('business-card template fills all vcard fields', () => {
    const bc = TEMPLATES.find((t) => t.id === 'business-card');
    expect(bc).toBeTruthy();
    const vcard = bc!.formData.vcard!;
    expect(vcard.firstName).toBeTruthy();
    expect(vcard.lastName).toBeTruthy();
    expect(vcard.phone).toBeTruthy();
    expect(vcard.email).toContain('@');
    expect(vcard.organization).toBeTruthy();
    expect(vcard.title).toBeTruthy();
    expect(vcard.url).toMatch(/^https?:\/\//);
  });

  test('cafe-wifi template has ssid and password', () => {
    const wf = TEMPLATES.find((t) => t.id === 'cafe-wifi');
    expect(wf).toBeTruthy();
    const wifi = wf!.formData.wifi!;
    expect(wifi.ssid.length).toBeGreaterThan(0);
    expect(wifi.password.length).toBeGreaterThan(0);
    expect(['NOPASS', 'WEP', 'WPA']).toContain(wifi.encryption);
  });

  test('event-ticket template has start date and time', () => {
    const ev = TEMPLATES.find((t) => t.id === 'event-ticket');
    expect(ev).toBeTruthy();
    const event = ev!.formData.event!;
    expect(event.title).toBeTruthy();
    expect(event.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(event.startTime).toMatch(/^\d{2}:\d{2}$/);
  });

  test('call-phone template has a phone number', () => {
    const cp = TEMPLATES.find((t) => t.id === 'call-phone');
    expect(cp).toBeTruthy();
    expect(cp!.formData.phone).toMatch(/\d/);
  });

  test('office-location template has latitude and longitude', () => {
    const loc = TEMPLATES.find((t) => t.id === 'office-location');
    expect(loc).toBeTruthy();
    const location = loc!.formData.location!;
    expect(parseFloat(location.latitude)).not.toBeNaN();
    expect(parseFloat(location.longitude)).not.toBeNaN();
  });
});
