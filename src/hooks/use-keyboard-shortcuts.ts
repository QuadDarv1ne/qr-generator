'use client';

import { useEffect } from 'react';
import { useQRStore } from '@/lib/qr-store';
import { toast } from 'sonner';

/**
 * Global keyboard shortcuts for the QR generator.
 *
 * - Ctrl/Cmd + S: export PNG (prevents default browser save)
 * - Ctrl/Cmd + Shift + S: export SVG
 * - Ctrl/Cmd + B: copy QR to clipboard
 * - Ctrl/Cmd + R: reset all settings (with confirmation toast)
 * - Ctrl/Cmd + ,: toggle promo mode
 * - Ctrl/Cmd + /: show shortcuts help
 *
 * Shortcuts are disabled when the user is typing in an input/textarea/select
 * or has a contenteditable element focused (except for Ctrl+/ which always works).
 */
export function useKeyboardShortcuts() {
  const togglePromo = useQRStore((s) => s.togglePromo);
  const reset = useQRStore((s) => s.reset);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      // Help shortcut always works
      if (e.key === '/') {
        e.preventDefault();
        toast.info(
          'Горячие клавиши:\n' +
            'Ctrl+S — скачать PNG\n' +
            'Ctrl+Shift+S — скачать SVG\n' +
            'Ctrl+B — копировать в буфер\n' +
            'Ctrl+, — вкл/выкл промо-режим\n' +
            'Ctrl+R — сбросить настройки',
          { duration: 6000 }
        );
        return;
      }

      // Don't trigger other shortcuts while typing in form fields
      const target = e.target as HTMLElement;
      const tag = target?.tagName;
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable;

      if (isTyping) return;

      // Export PNG
      if (e.key === 's' && !e.shiftKey) {
        e.preventDefault();
        // Find and click the main "Скачать PNG" button
        const btn = document.querySelector<HTMLButtonElement>('button[data-export="png"]');
        btn?.click();
        return;
      }

      // Export SVG
      if (e.key === 'S' || (e.key === 's' && e.shiftKey)) {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>('button[data-export="svg"]');
        btn?.click();
        return;
      }

      // Copy to clipboard
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>('button[data-export="copy"]');
        btn?.click();
        return;
      }

      // Toggle promo mode
      if (e.key === ',') {
        e.preventDefault();
        // Read the CURRENT state at the time of the keypress — the closure
        // would capture a stale value on repeated toggles.
        const before = useQRStore.getState().promo.enabled;
        togglePromo();
        toast.success(`Промо-режим ${!before ? 'включён' : 'выключен'}`);
        return;
      }

      // Reset (with confirmation)
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (confirm('Сбросить все настройки?')) {
          reset();
          toast.success('Настройки сброшены');
        }
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [togglePromo, reset]);
}
