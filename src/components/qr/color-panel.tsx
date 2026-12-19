'use client';

import { useQRStore } from '@/lib/qr-store';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';
import { COLOR_PRESETS, COLOR_THEMES } from '@/lib/qr-color-presets';
import type { ColorPreset } from '@/lib/qr-color-presets';
import { checkQRColorContrast } from '@/lib/qr-contrast';

function ColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <div className="relative">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-10 h-10 rounded-lg border border-border cursor-pointer appearance-none bg-transparent p-0.5 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-none"
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="font-mono text-sm h-10"
          maxLength={7}
        />
      </div>
    </div>
  );
}

export function ColorPanel() {
  const { colors, updateColors } = useQRStore();

  // Warn early: light module colors (< ~3:1 against the background) merge
  // with it during decoding and the code stops scanning.
  const contrast = checkQRColorContrast(colors);

  const applyPreset = (preset: ColorPreset) => {
    if (preset.mode === 'solid') {
      updateColors({
        mode: 'solid',
        foregroundColor: preset.foregroundColor!,
        backgroundColor: preset.backgroundColor!,
      });
    } else {
      updateColors({
        mode: 'gradient',
        gradientStartColor: preset.gradientStartColor!,
        gradientEndColor: preset.gradientEndColor!,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Low-contrast warning */}
      {!contrast.ok && contrast.worst && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
          <p className="text-xs leading-snug text-amber-700 dark:text-amber-400">
            Цвет «{contrast.worst}» слабо контрастирует с фоном ({contrast.min.toFixed(1)}:1) —
            код может не сканироваться. Выберите более тёмный оттенок.
          </p>
        </div>
      )}

      {/* Presets */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">Готовые схемы</Label>
        <div className="grid grid-cols-4 gap-1.5">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              title={preset.name}
              className="group flex flex-col items-center gap-1 p-1.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/50 transition-all"
            >
              <span
                className="w-full h-5 rounded-md border border-border/60"
                style={{
                  background:
                    preset.mode === 'gradient'
                      ? `linear-gradient(135deg, ${preset.gradientStartColor}, ${preset.gradientEndColor})`
                      : preset.foregroundColor,
                }}
              />
              <span className="text-[10px] leading-tight text-center text-muted-foreground group-hover:text-foreground transition-colors">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Themed color groups */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">Темы</Label>
        <div className="space-y-2.5">
          {COLOR_THEMES.map((theme) => (
            <div key={theme.id} className="space-y-1.5">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium">
                {theme.name}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {theme.presets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    title={preset.name}
                    className="group flex flex-col items-center gap-1 p-1.5 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/50 transition-all"
                  >
                    <span
                      className="w-full h-5 rounded-md border border-border/60"
                      style={{
                        background:
                          preset.mode === 'gradient'
                            ? `linear-gradient(135deg, ${preset.gradientStartColor}, ${preset.gradientEndColor})`
                            : preset.foregroundColor,
                      }}
                    />
                    <span className="text-[10px] leading-tight text-center text-muted-foreground group-hover:text-foreground transition-colors truncate w-full">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mode toggle */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Режим цвета</Label>
        <div className="flex rounded-lg border border-border overflow-hidden">
          <button
            onClick={() => updateColors({ mode: 'solid' })}
            className={cn(
              'flex-1 py-2 text-sm font-medium transition-colors',
              colors.mode === 'solid'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card hover:bg-accent text-foreground'
            )}
          >
            Сплошной
          </button>
          <button
            onClick={() => updateColors({ mode: 'gradient' })}
            className={cn(
              'flex-1 py-2 text-sm font-medium transition-colors border-l border-border',
              colors.mode === 'gradient'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card hover:bg-accent text-foreground'
            )}
          >
            Градиент
          </button>
        </div>
      </div>

      {colors.mode === 'solid' ? (
        <>
          <ColorPicker
            label="Цвет QR-кода"
            value={colors.foregroundColor}
            onChange={(foregroundColor) => updateColors({ foregroundColor })}
          />
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Отдельный цвет точек</Label>
            <Switch
              checked={colors.useSeparateDotColor}
              onCheckedChange={(useSeparateDotColor) =>
                updateColors({ useSeparateDotColor })
              }
            />
          </div>
          {colors.useSeparateDotColor && (
            <ColorPicker
              label="Цвет точек данных"
              value={colors.dotColor}
              onChange={(dotColor) => updateColors({ dotColor })}
            />
          )}
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Отдельный цвет глаз</Label>
            <Switch
              checked={colors.useSeparateEyeColor}
              onCheckedChange={(useSeparateEyeColor) =>
                updateColors({ useSeparateEyeColor })
              }
            />
          </div>
          {colors.useSeparateEyeColor && (
            <div className="grid grid-cols-2 gap-3">
              <ColorPicker
                label="Рамка глаз"
                value={colors.eyeFrameColor}
                onChange={(eyeFrameColor) => updateColors({ eyeFrameColor })}
              />
              <ColorPicker
                label="Ядро глаз"
                value={colors.eyeBallColor}
                onChange={(eyeBallColor) => updateColors({ eyeBallColor })}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <ColorPicker
            label="Начальный цвет"
            value={colors.gradientStartColor}
            onChange={(gradientStartColor) =>
              updateColors({ gradientStartColor })
            }
          />
          <ColorPicker
            label="Конечный цвет"
            value={colors.gradientEndColor}
            onChange={(gradientEndColor) =>
              updateColors({ gradientEndColor })
            }
          />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              Тип градиента
            </Label>
            <Select
              value={colors.gradientType}
              onValueChange={(gradientType) =>
                updateColors({ gradientType: gradientType as 'linear' | 'radial' })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="linear">Линейный</SelectItem>
                <SelectItem value="radial">Радиальный</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {colors.gradientType === 'linear' && (
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs font-medium text-muted-foreground">
                  Угол градиента
                </Label>
                <span className="text-xs text-muted-foreground">{colors.gradientRotation}°</span>
              </div>
              <Slider
                value={[colors.gradientRotation]}
                onValueChange={([gradientRotation]) =>
                  updateColors({ gradientRotation })
                }
                min={0}
                max={360}
                step={15}
              />
            </div>
          )}
        </>
      )}

      {/* Background */}
      <ColorPicker
        label="Цвет фона"
        value={colors.backgroundColor}
        onChange={(backgroundColor) => updateColors({ backgroundColor })}
      />
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">Прозрачный фон</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Подходит для наклеек и оверлеев на изображения
          </p>
        </div>
        <Switch
          checked={colors.transparentBackground}
          onCheckedChange={(transparentBackground) =>
            updateColors({ transparentBackground })
          }
        />
      </div>
    </div>
  );
}