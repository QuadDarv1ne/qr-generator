'use client';

import { QRPreview } from '@/components/qr/qr-preview';
import { QRDataPreview } from '@/components/qr/qr-data-preview';
import { ExportPanel } from '@/components/qr/export-panel';
import { Download, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Single preview + export column.
 * The page places it once so only one canvas is mounted.
 */
export function PreviewColumn() {
  return (
    <div className="space-y-4 lg:sticky lg:top-20 lg:space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="surface rounded-2xl p-4 lg:p-6"
      >
        <h2 className="font-semibold text-center mb-3 lg:mb-4 flex items-center justify-center gap-2 text-sm lg:text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Предпросмотр
        </h2>
        <QRPreview />
        <div className="mt-4">
          <QRDataPreview />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="surface rounded-2xl p-4 lg:p-5"
      >
        <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm lg:text-base">
          <Download className="h-4 w-4 text-primary" />
          Экспорт
        </h2>
        <ExportPanel />
      </motion.div>
    </div>
  );
}
