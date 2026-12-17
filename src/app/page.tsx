'use client';

import { TypeSelector } from '@/components/qr/type-selector';
import { DataForm } from '@/components/qr/data-forms';
import { ColorPanel } from '@/components/qr/color-panel';
import { LogoPanel } from '@/components/qr/logo-panel';
import { DesignPanel } from '@/components/qr/design-panel';
import { SettingsPanel } from '@/components/qr/settings-panel';
import { BatchPanel } from '@/components/qr/batch-panel';
import { HistoryPanel } from '@/components/qr/history-panel';
import { ScannerPanel } from '@/components/qr/scanner-panel';
import { PromoPanel } from '@/components/qr/promo-panel';
import { TemplatesPanel } from '@/components/qr/templates-panel';
import { PreviewColumn } from '@/components/qr/preview-column';
import { ThemeToggle } from '@/components/theme-toggle';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  QrCode,
  Palette,
  ImageIcon,
  Shapes,
  Settings2,
  Zap,
  Shield,
  ExternalLink,
  Layers,
  History,
  ScanLine,
  Sparkles,
  Megaphone,
} from 'lucide-react';

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-1.5 px-2 rounded-md hover:bg-accent/50"
    >
      <ExternalLink className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </a>
  );
}

export default function QRGeneratorPage() {
  useKeyboardShortcuts();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-14 items-center justify-between gap-3 px-4 md:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight truncate">QR Generator</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
              <Zap className="h-3.5 w-3.5 text-primary" />
              Бесплатно
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Без водяных знаков
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section>
        <div className="container mx-auto px-4 md:px-6 pt-8 pb-4 md:pt-12 md:pb-6">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
              Maestro7IT
            </p>
            <h1 className="mt-2 text-3xl md:text-5xl font-bold tracking-tight text-balance">
              QR-код под ваш дизайн
            </h1>
            <p className="mt-3 text-muted-foreground text-sm md:text-lg leading-relaxed text-balance">
              Соберите код, настройте вид и скачайте его. Подсказка по клавишам — Ctrl+/.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-2">
        <div className="container mx-auto px-4 md:px-6">
          <TypeSelector />
        </div>
      </section>

      {/* Main generator */}
      <main className="flex-1">
        <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8">
            {/* One column: first on small screens, right side from lg up. */}
            <div className="order-1 lg:order-2 lg:col-span-5 xl:col-span-4">
              <PreviewColumn />
            </div>

            <div className="order-2 lg:order-1 lg:col-span-7 xl:col-span-8">
              <div className="surface rounded-2xl">
                <Accordion
                  type="multiple"
                  defaultValue={['content', 'design']}
                  className="w-full"
                >
                  <AccordionItem value="content" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <QrCode className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Содержимое</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <DataForm />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="templates" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Шаблоны</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <TemplatesPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="promo" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Промо QR</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <PromoPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="colors" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Palette className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Цвета</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <ColorPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="logo" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Логотип</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <LogoPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="design" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Shapes className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Дизайн</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <DesignPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="settings" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Settings2 className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Настройки</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <SettingsPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="batch" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Пакетная генерация</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <BatchPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="scanner" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <ScanLine className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">Сканер QR</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <ScannerPanel />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="history" className="border-border px-4 md:px-5">
                    <AccordionTrigger className="py-3.5 md:py-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm md:text-base">История</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 md:pb-5">
                      <HistoryPanel />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="container mx-auto px-4 md:px-6 py-8 md:py-10">
          {/* Top row — author & project info */}
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 mb-6">
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                  <QrCode className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-sm tracking-tight">QR Generator</span>
              </div>
              <p className="text-xs text-muted-foreground text-center md:text-left">
                Дуплей Максим Игоревич · Maestro7IT
              </p>
              <p className="text-xs text-muted-foreground">
                Проект от 18.08.2026
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border pt-6">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">
              Полезные ссылки
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              <FooterLink href="https://school-maestro7it.ru/" label="Сайт школы" />
              <FooterLink href="https://via-antiqua-maestro7it.amvera.io/" label="Via Antiqua" />
              <FooterLink href="https://t.me/quadd4rv1n7" label="Telegram" />
              <FooterLink href="https://vk.com/maestro7it" label="VK" />
              <FooterLink href="https://wa.me/79150480249" label="WhatsApp" />
              <FooterLink href="https://www.youtube.com/channel/UCqA5pl9NkVDrirMDlNVmU7g" label="YouTube" />
              <FooterLink href="https://rutube.ru/channel/4218729/" label="RuTube" />
              <FooterLink href="https://plvideo.ru/@it-coders" label="PLVideo" />
              <FooterLink href="https://live.vkvideo.ru/quadd4rv1n7" label="VK Video" />
              <FooterLink href="https://github.com/QuadDarv1ne" label="GitHub" />
              <FooterLink href="https://github.com/QuadDarv1ne/maestro7it_education" label="GitHub Edu" />
              <FooterLink href="https://gitverse.ru/quadd4rv1n7/maestro7it_education" label="Gitverse" />
              <FooterLink href="https://orcid.org/0009-0007-7605-539X" label="ORCID" />
              <FooterLink href="https://stepik.org/users/150943726/teach" label="Stepik" />
              <FooterLink href="https://worldchess.com/profile/1094367" label="Chess" />
              <FooterLink href="https://taplink.cc/maestro7it" label="TapLink" />
              <FooterLink href="https://max.ru/u/f9LHodD0cOLxcVXpSMqTSZLCFG_q6uz0QRQKOhGSBc5RIx4h-KYqVRvzW3k" label="Макс.про" />
              <FooterLink href="http://school-maestro7it.tilda.ws/price-list" label="Прайс-лист" />
              <FooterLink href="http://school-maestro7it.tilda.ws/faq/ru" label="FAQ школы" />
              <FooterLink href="https://infourok.ru/user/duplej-maksim-igorevich" label="Инфоурок" />
            </div>
          </div>

          {/* Bottom row */}
          <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              Лицензия MIT
            </p>
            <p className="text-xs text-muted-foreground text-center sm:text-right">
              © 2026 Дуплей Максим Игоревич
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
