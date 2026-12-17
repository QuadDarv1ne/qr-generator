'use client';

import { useQRStore } from '@/lib/qr-store';
import type { QRDataType, QRDataForms } from '@/lib/qr-types';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  Briefcase,
  Wifi,
  Calendar,
  Mail,
  Phone,
  MapPin,
  User,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

interface Template {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  dataType: QRDataType;
  formData: Partial<QRDataForms>;
}

const TEMPLATES: Template[] = [
  {
    id: 'business-card',
    title: 'Визитка',
    description: 'Контакт с именем, телефоном и email',
    icon: Briefcase,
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
    title: 'Wi-Fi кафе',
    description: 'Пароль от сети для гостей',
    icon: Wifi,
    dataType: 'wifi',
    formData: {
      wifi: {
        ssid: 'CafeGuest_WiFi',
        password: 'welcome2024',
        encryption: 'WPA',
        hidden: false,
      },
    },
  },
  {
    id: 'event-ticket',
    title: 'Событие',
    description: 'Билет/приглашение на мероприятие',
    icon: Calendar,
    dataType: 'event',
    formData: {
      event: {
        title: 'Концерт группы «Музыканты»',
        location: 'Москва, Кремлёвский дворец',
        startDate: '2026-12-20',
        startTime: '19:00',
        endDate: '2026-12-20',
        endTime: '21:30',
        description: 'Большой концерт с программой из лучших хитов',
      },
    },
  },
  {
    id: 'support-email',
    title: 'Email поддержки',
    description: 'Готовое письмо в техподдержку',
    icon: Mail,
    dataType: 'email',
    formData: {
      email: {
        to: 'support@example.com',
        subject: 'Обращение в техподдержку',
        body: 'Здравствуйте! Мне нужна помощь с...',
      },
    },
  },
  {
    id: 'call-phone',
    title: 'Звонок',
    description: 'Быстрый звонок по номеру',
    icon: Phone,
    dataType: 'phone',
    formData: {
      phone: '+7 (800) 555-35-35',
    },
  },
  {
    id: 'office-location',
    title: 'Офис на карте',
    description: 'Геолокация для навигатора',
    icon: MapPin,
    dataType: 'location',
    formData: {
      location: {
        latitude: '55.7558',
        longitude: '37.6173',
        query: 'Москва, Красная площадь',
      },
    },
  },
  {
    id: 'personal-card',
    title: 'Личная карточка',
    description: 'Минималистичный контакт',
    icon: User,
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
    title: 'SMS-шаблон',
    description: 'Заготовка сообщения',
    icon: Sparkles,
    dataType: 'sms',
    formData: {
      sms: {
        phone: '+7 (999) 123-45-67',
        message: 'Здравствуйте! Подтверждаю встречу.',
      },
    },
  },
];

export function TemplatesPanel() {
  const { setDataType, updateFormData, dataType } = useQRStore();

  const applyTemplate = (tpl: Template) => {
    setDataType(tpl.dataType);
    // Apply each form field from the template
    const formKey = tpl.dataType;
    const data = (tpl.formData as Record<string, unknown>)[formKey];
    if (data) {
      updateFormData(formKey as keyof QRDataForms, data as QRDataForms[keyof QRDataForms]);
    }
    toast.success(`Шаблон «${tpl.title}» применён`);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <Label className="text-xs font-medium text-muted-foreground">
          Быстрые шаблоны
        </Label>
      </div>
      <p className="text-xs text-muted-foreground -mt-1">
        Готовые заготовки данных — нажмите, чтобы заполнить форму
      </p>
      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          const isActive = dataType === tpl.dataType;
          return (
            <button
              key={tpl.id}
              onClick={() => applyTemplate(tpl)}
              className={cn(
                'group flex flex-col items-start gap-1.5 p-3 rounded-lg border text-left transition-all',
                'border-border hover:border-primary/40 hover:bg-accent/50'
              )}
              title={tpl.description}
            >
              <div className="flex items-center gap-2 w-full">
                <div
                  className={cn(
                    'shrink-0 w-7 h-7 rounded-md flex items-center justify-center transition-colors',
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-semibold truncate">{tpl.title}</span>
              </div>
              <span className="text-[10px] text-muted-foreground leading-tight line-clamp-2">
                {tpl.description}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[10px] text-muted-foreground italic px-2 py-1.5 rounded-md bg-muted/40 border border-dashed border-border">
        Шаблон заменит текущие данные в форме. После применения отредактируйте поля под себя.
      </p>
    </div>
  );
}
