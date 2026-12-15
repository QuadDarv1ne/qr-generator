'use client';

import { useRef } from 'react';
import { useQRStore } from '@/lib/qr-store';
import { PROMO_BRANDS } from '@/lib/qr-types';
import type { PromoBrandId, BrandFontStyle, MultiQrEntry } from '@/lib/qr-types';
import { getPromoAccentColor, getPromoBrand } from '@/lib/qr-promo-renderer';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Upload, X, Sparkles, Plus, Trash2, Layers } from 'lucide-react';
import { toast } from 'sonner';

const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export function PromoPanel() {
  const {
    promo,
    setPromo,
    setPromoBrand,
    togglePromo,
    setPromoFontStyle,
    setPromoAvatar,
    addMultiQrEntry,
    updateMultiQrEntry,
    removeMultiQrEntry,
  } = useQRStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const accent = getPromoAccentColor(promo);
  const brand = getPromoBrand(promo);

  const onPickAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error('Файл слишком большой (макс. 2 МБ)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPromoAvatar(reader.result);
        toast.success('Аватар загружен');
      }
    };
    reader.onerror = () => toast.error('Не удалось прочитать файл');
    reader.readAsDataURL(file);
    // Reset so the same file can be picked again
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Enable toggle */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Промо-режим
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Чёрный постер с цветным QR-кодом, стрелкой и подписью бренда
          </p>
        </div>
        <Switch
          checked={promo.enabled}
          onCheckedChange={(v) => togglePromo(v)}
        />
      </div>

      {!promo.enabled ? (
        <p className="text-xs text-muted-foreground italic px-3 py-4 rounded-lg bg-muted/40 border border-dashed border-border text-center">
          Включите промо-режим, чтобы создать брендированный постер с QR-кодом
          в стиле YouTube / Rutube / VK Video / Telegram и др.
        </p>
      ) : (
        <>
          {/* Brand preset grid */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Бренд</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {PROMO_BRANDS.map((b) => {
                const color = b.useGradient && b.gradientStartColor
                  ? `linear-gradient(135deg, ${b.gradientStartColor}, ${b.gradientEndColor ?? b.primaryColor})`
                  : b.primaryColor;
                const isActive = promo.brand === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setPromoBrand(b.id as PromoBrandId)}
                    title={b.hint}
                    className={cn(
                      'group flex flex-col items-center gap-1 p-2 rounded-lg border transition-all',
                      isActive
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/40 hover:bg-accent/50'
                    )}
                  >
                    <span
                      className="w-full h-5 rounded-md border border-border/60"
                      style={{ background: color }}
                    />
                    <span className="text-[10px] leading-tight text-center text-muted-foreground group-hover:text-foreground transition-colors truncate w-full">
                      {b.id === 'custom' ? 'Свой' : b.label || b.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom label */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              Подпись{brand.label ? ` (по умолчанию: ${brand.label})` : ''}
            </Label>
            <Input
              value={promo.customLabel}
              onChange={(e) => setPromo({ customLabel: e.target.value })}
              placeholder={brand.label || 'Например: @username'}
              className="h-9 text-sm"
            />
            <p className="text-[11px] text-muted-foreground">
              Оставьте пустым, чтобы использовать имя бренда
            </p>
          </div>

          {/* Custom subtitle */}
          {brand.id === 'custom' || brand.subtitle ? (
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">
                Подзаголовок{brand.subtitle ? ` (по умолчанию: ${brand.subtitle})` : ''}
              </Label>
              <Input
                value={promo.customSubtitle}
                onChange={(e) => setPromo({ customSubtitle: e.target.value })}
                placeholder={brand.subtitle || 'Маленький текст над подписью'}
                className="h-9 text-sm"
              />
            </div>
          ) : null}

          {/* Custom color override */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              Цвет акцента (QR / стрелка / подпись)
            </Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={promo.customColor ?? accent}
                onChange={(e) => setPromo({ customColor: e.target.value })}
                className="w-10 h-10 rounded-lg border border-border cursor-pointer appearance-none bg-transparent p-0.5 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-none"
              />
              <Input
                value={promo.customColor ?? ''}
                onChange={(e) =>
                  setPromo({
                    customColor: e.target.value.trim() === '' ? null : e.target.value,
                  })
                }
                placeholder="По умолчанию (бренд)"
                className="font-mono text-sm h-10 flex-1"
              />
              {promo.customColor && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPromo({ customColor: null })}
                  className="h-9 px-2 text-xs"
                  title="Сбросить к цвету бренда"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>

          {/* Font style */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Шрифт подписи</Label>
            <div className="flex rounded-lg border border-border overflow-hidden">
              <button
                onClick={() => setPromoFontStyle('handwriting' as BrandFontStyle)}
                className={cn(
                  'flex-1 py-2 text-sm font-medium transition-colors',
                  promo.fontStyle === 'handwriting'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card hover:bg-accent text-foreground'
                )}
                style={{ fontFamily: 'var(--font-caveat, Caveat), cursive', fontSize: '1.05rem' }}
              >
                Рукописный
              </button>
              <button
                onClick={() => setPromoFontStyle('bold' as BrandFontStyle)}
                className={cn(
                  'flex-1 py-2 text-sm font-medium transition-colors border-l border-border',
                  promo.fontStyle === 'bold'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card hover:bg-accent text-foreground'
                )}
              >
                Жирный
              </button>
            </div>
          </div>

          {/* Center avatar (for Telegram-style posters) */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              Центральный аватар / логотип
            </Label>
            <p className="text-[11px] text-muted-foreground -mt-1">
              Круглое изображение по центру QR-карты (стиль Telegram-канала).
              Заменяет «SCAN ME» и фирменный значок.
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => fileRef.current?.click()}
                className="h-9"
              >
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                Загрузить
              </Button>
              {promo.centerAvatar && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPromoAvatar(null)}
                  className="h-9"
                >
                  <X className="h-3.5 w-3.5 mr-1.5" />
                  Убрать
                </Button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={onPickAvatar}
                className="hidden"
              />
              {promo.centerAvatar && (
                <img
                  src={promo.centerAvatar}
                  alt="avatar preview"
                  className="w-9 h-9 rounded-full object-cover border border-border"
                />
              )}
            </div>
          </div>

          {/* Element toggles */}
          <div className="space-y-2.5">
            <Label className="text-xs font-medium text-muted-foreground">Элементы постера</Label>
            <div className="space-y-2">
              <ToggleRow
                label="«SCAN ME» в центре"
                checked={promo.showScanMe}
                onChange={(v) => setPromo({ showScanMe: v })}
                disabled={!!promo.centerAvatar || (brand.centerLogoKey !== undefined && brand.centerLogoKey !== 'none')}
                hint={
                  promo.centerAvatar
                    ? 'Скрыто, т.к. задан аватар'
                    : brand.centerLogoKey && brand.centerLogoKey !== 'none'
                      ? 'Скрыто, т.к. у бренда есть фирменный значок'
                      : undefined
                }
              />
              <ToggleRow
                label="Стрелка-указатель"
                checked={promo.showArrow}
                onChange={(v) => setPromo({ showArrow: v })}
                disabled={promo.multiQr}
                hint={promo.multiQr ? 'Недоступно в мульти-QR режиме' : undefined}
              />
              <ToggleRow
                label="Подпись бренда"
                checked={promo.showLabel}
                onChange={(v) => setPromo({ showLabel: v })}
              />
              <ToggleRow
                label="Цветная рамка вокруг QR-карты"
                checked={promo.showFrame}
                onChange={(v) => setPromo({ showFrame: v })}
              />
            </div>
          </div>

          {/* Multi-QR mode */}
          <div className="space-y-2.5 rounded-lg border border-border p-3 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  Мульти-QR режим
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Несколько QR-кодов в одном постере (вертикальный стек)
                </p>
              </div>
              <Switch
                checked={promo.multiQr}
                onCheckedChange={(v) => setPromo({ multiQr: v })}
              />
            </div>

            {promo.multiQr && (
              <div className="space-y-3 pt-1">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Заголовок постера (необязательно)
                  </Label>
                  <Input
                    value={promo.multiQrTitle}
                    onChange={(e) => setPromo({ multiQrTitle: e.target.value })}
                    placeholder="Например: ПОДПИСАТЬСЯ"
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-muted-foreground">
                      QR-коды ({promo.multiQrEntries.length}/6)
                    </Label>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addMultiQrEntry()}
                      disabled={promo.multiQrEntries.length >= 6}
                      className="h-7 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Добавить
                    </Button>
                  </div>

                  {promo.multiQrEntries.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic px-2 py-3 rounded-md bg-muted/40 border border-dashed border-border text-center">
                      Нет QR-кодов. Нажмите «Добавить», чтобы создать первый.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {promo.multiQrEntries.map((entry, idx) => (
                        <MultiQrEntryRow
                          key={entry.id}
                          entry={entry}
                          index={idx}
                          onChange={(partial) => updateMultiQrEntry(entry.id, partial)}
                          onRemove={() => removeMultiQrEntry(entry.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Background color */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Фон постера</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={promo.backgroundColor}
                onChange={(e) => setPromo({ backgroundColor: e.target.value })}
                className="w-10 h-10 rounded-lg border border-border cursor-pointer appearance-none bg-transparent p-0.5 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-none"
              />
              <Input
                value={promo.backgroundColor}
                onChange={(e) => setPromo({ backgroundColor: e.target.value })}
                className="font-mono text-sm h-10 flex-1"
              />
            </div>
          </div>

          {/* Quick hint */}
          <p className="text-[11px] text-muted-foreground italic px-3 py-2.5 rounded-lg bg-muted/40 border border-dashed border-border">
            {promo.multiQr
              ? 'Мульти-QR: каждый код использует свой бренд. Введите данные (URL и т.д.) прямо в карточках выше. Постер имеет вертикальный формат 4:5.'
              : 'Совет: данные (URL, Telegram, телефон и т.д.) берутся из раздела «Содержимое». Включите коррекцию ошибок H в «Настройках» для лучшей читаемости при наличии центрального аватара.'}
          </p>
        </>
      )}
    </div>
  );
}

function MultiQrEntryRow({
  entry,
  index,
  onChange,
  onRemove,
}: {
  entry: MultiQrEntry;
  index: number;
  onChange: (partial: Partial<MultiQrEntry>) => void;
  onRemove: () => void;
}) {
  const selectedBrand = PROMO_BRANDS.find((b) => b.id === entry.brand) ?? PROMO_BRANDS[0];
  const swatchBg = selectedBrand.useGradient && selectedBrand.gradientStartColor
    ? `linear-gradient(135deg, ${selectedBrand.gradientStartColor}, ${selectedBrand.gradientEndColor ?? selectedBrand.primaryColor})`
    : selectedBrand.primaryColor;

  return (
    <div className="rounded-lg border border-border bg-card p-2.5 space-y-2">
      <div className="flex items-center gap-2">
        <span
          className="w-5 h-5 rounded-md border border-border/60 shrink-0"
          style={{ background: swatchBg }}
        />
        <span className="text-[11px] font-medium text-muted-foreground">QR #{index + 1}</span>
        <div className="ml-auto">
          <Button
            size="sm"
            variant="ghost"
            onClick={onRemove}
            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
            title="Удалить"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground">Бренд</Label>
        <Select
          value={entry.brand}
          onValueChange={(v) => onChange({ brand: v as PromoBrandId })}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROMO_BRANDS.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.id === 'custom' ? 'Свой' : b.label || b.id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground">Данные (URL / текст)</Label>
        <Input
          value={entry.data}
          onChange={(e) => onChange({ data: e.target.value })}
          placeholder="https://..."
          className="h-8 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground">
          Подпись (необязательно)
        </Label>
        <Input
          value={entry.label}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder={selectedBrand.label || 'Свой текст'}
          className="h-8 text-xs"
        />
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-lg border border-border p-2.5',
        disabled && 'opacity-60'
      )}
    >
      <div className="space-y-0.5">
        <Label className="text-sm font-medium">{label}</Label>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}
