'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useQRStore } from '@/lib/qr-store';
import { encodeQRData, validateQRData } from '@/lib/qr-encoders';
import { renderQRToCanvas, getPrintPresetConfig } from '@/lib/qr-renderer';
import { renderPromoToCanvas as renderPromo, buildInnerColors } from '@/lib/qr-promo-renderer';
import { checkQRColorContrast } from '@/lib/qr-contrast';
import { Button } from '@/components/ui/button';
import { ScanLine, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ScanResult = { ok: boolean; message: string } | null;

export function QRPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    dataType,
    formData,
    colors,
    dotShape,
    eyeFrame,
    eyeBall,
    errorCorrection,
    resolution,
    printPreset,
    logo,
    logoSize,
    logoShape,
    margin,
    promo,
  } = useQRStore();

  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult>(null);
  // Track canvas buffer dimensions so the <canvas> element can display the
  // correct aspect ratio (square for single QR, 4:5 for multi-QR posters).
  const [canvasSize, setCanvasSize] = useState({ w: 300, h: 300 });

  const render = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setRendering(true);
    setError(null);
    try {
      const data = encodeQRData(dataType, formData);
      const presetConfig = getPrintPresetConfig(printPreset);
      const effectiveEC =
        printPreset !== 'none' ? presetConfig.errorCorrection : errorCorrection;
      const size = Math.min(resolution, 600);

      const validationError = validateQRData(data, effectiveEC);
      if (validationError) {
        setError(validationError);
        return;
      }

      if (promo.enabled) {
        // Render the branded poster
        await renderPromo(canvas, {
          data,
          size,
          promo,
          colors,
          dotShape,
          eyeFrame,
          eyeBall,
          errorCorrection: effectiveEC,
          marginPct: margin,
          logo: logo.dataUrl,
          logoSize,
          logoShape,
        });
      } else {
        await renderQRToCanvas(canvas, {
          data,
          size,
          colors,
          dotShape,
          eyeFrame,
          eyeBall,
          errorCorrection: effectiveEC,
          logo: logo.dataUrl,
          logoSize,
          logoShape,
          margin: size * (margin / 100),
        });
      }
      // Update the displayed aspect ratio to match the drawing buffer
      setCanvasSize({ w: canvas.width, h: canvas.height });
    } catch (e) {
      // Include the underlying error message so failures are diagnosable
      // from the UI (e.g. invalid multi-QR entry data).
      const detail = e instanceof Error ? e.message : String(e);
      setError(
        detail && detail !== 'null' && detail !== 'undefined'
          ? `Не удалось сгенерировать QR-код: ${detail}`
          : 'Не удалось сгенерировать QR-код. Проверьте введённые данные.'
      );
    } finally {
      setRendering(false);
    }
  }, [dataType, formData, colors, dotShape, eyeFrame, eyeBall, errorCorrection, resolution, printPreset, logo, logoSize, logoShape, margin, promo]);

  useEffect(() => {
    // Skip rendering during SSR
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      render();
    }, 50);
    return () => clearTimeout(timer);
  }, [render]);

  const verifyScan = useCallback(async () => {
    // In multi-QR mode each entry is encoded separately — validating the
    // single-poster payload would be misleading. Check every entry instead.
    if (promo.enabled && promo.multiQr) {
      setScanning(true);
      setScanResult(null);
      try {
        const entries = promo.multiQrEntries.filter((e) => e.data && e.data.length >= 2);
        if (entries.length === 0) {
          setScanResult({ ok: false, message: 'Добавьте хотя бы один QR-код с данными' });
          return;
        }
        const ec = printPreset !== 'none' ? getPrintPresetConfig(printPreset).errorCorrection : errorCorrection;
        const failures: string[] = [];
        for (const e of entries) {
          const err = validateQRData(e.data, ec);
          if (err) failures.push(`«${e.label || e.brand}»: ${err}`);
        }
        if (failures.length > 0) {
          setScanResult({ ok: false, message: `Ошибка в данных: ${failures.join('; ')}` });
        } else {
          setScanResult({
            ok: true,
            message: `Все ${entries.length} QR-кодов помещают свои данные`,
          });
        }
      } finally {
        setScanning(false);
      }
      return;
    }

    const data = encodeQRData(dataType, formData);
    if (!data || data.length < 2) {
      setScanResult({ ok: false, message: 'Введите данные для проверки' });
      return;
    }

    setScanning(true);
    setScanResult(null);
    try {
      // Render the inner QR (without poster decorations) at a fixed high
      // resolution so the decoder can work reliably. Promo posters would
      // obscure the QR with overlays and make jsQR fail.
      const canvas = document.createElement('canvas');
      const presetConfig = getPrintPresetConfig(printPreset);
      // In promo mode the visible colors come from the brand preset — use them
      // so the scannability test reflects what users actually see.
      const scanColors = promo.enabled ? buildInnerColors(promo) : colors;
      await renderQRToCanvas(canvas, {
        data,
        size: 1024,
        colors: scanColors,
        dotShape,
        eyeFrame,
        eyeBall,
        errorCorrection: printPreset !== 'none' ? presetConfig.errorCorrection : errorCorrection,
        logo: logo.dataUrl,
        logoSize,
        logoShape,
        margin: 1024 * (margin / 100),
      });

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no ctx');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const jsQR = (await import('jsqr')).default;
      const result = jsQR(imageData.data, imageData.width, imageData.height);

      if (result && result.data) {
        const matches = result.data === data;
        setScanResult({
          ok: true,
          message: matches
            ? 'QR-код сканируется корректно, содержимое совпадает'
            : 'QR-код сканируется, но содержимое отличается от ожидаемого',
        });
      } else {
        // Diagnose the likely cause instead of generic advice: light module
        // colors are the most common reason (decoders binarize by luminance),
        // then an oversized logo, then data density.
        const contrast = checkQRColorContrast(scanColors);
        if (!contrast.ok && contrast.worst) {
          setScanResult({
            ok: false,
            message: `Код не распознан: цвет «${contrast.worst}» сливается с фоном (${contrast.min.toFixed(1)}:1). Выберите более тёмный цвет QR-кода во вкладке «Цвета».`,
          });
        } else if (logo.dataUrl && logoSize > 25) {
          setScanResult({
            ok: false,
            message: 'Код не распознан: логотип слишком крупный. Уменьшите логотип во вкладке «Логотип».',
          });
        } else {
          setScanResult({
            ok: false,
            message: 'Код не распознан. Попробуйте увеличить коррекцию ошибок (H) или уменьшить логотип.',
          });
        }
      }
    } catch {
      setScanResult({ ok: false, message: 'Не удалось выполнить проверку' });
    } finally {
      setScanning(false);
    }
  }, [dataType, formData, colors, dotShape, eyeFrame, eyeBall, errorCorrection, printPreset, logo, logoSize, logoShape, margin, promo]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={
          'relative rounded-2xl border-2 border-border p-4 bg-white transition-all duration-300'
        }
      >
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="max-w-full h-auto"
          style={{
            opacity: rendering ? 0.5 : 1,
            transition: 'opacity 0.2s',
            // Aspect ratio follows the drawing buffer (square for single QR,
            // 4:5 for multi-QR posters). Without this, the canvas element
            // keeps the initial 300x300 box and stretches the portrait poster.
            aspectRatio: `${canvasSize.w} / ${canvasSize.h}`,
          }}
        />
        {rendering && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/90 rounded-xl">
            <p className="text-xs text-destructive text-center px-4">{error}</p>
          </div>
        )}
      </div>

      <Button
        onClick={verifyScan}
        disabled={scanning || rendering}
        variant="outline"
        size="sm"
        className="text-xs"
      >
        {scanning ? (
          <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
        ) : (
          <ScanLine className="h-3.5 w-3.5 mr-1.5" />
        )}
        Проверить сканируемость
      </Button>

      {scanResult && (
        <p
          className={cn(
            'text-xs flex items-center gap-1.5 rounded-lg px-3 py-1.5',
            scanResult.ok
              ? 'bg-green-500/10 text-green-600'
              : 'bg-red-500/10 text-red-600'
          )}
        >
          {scanResult.ok ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <XCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          {scanResult.message}
        </p>
      )}
    </div>
  );
}