import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { SafeImage } from './SafeImage';

interface QrCodeDisplayProps {
  barcodeImageUrl?: string;
  qrPayload?: string;
  label: string;
  size?: number;
}

export function QrCodeDisplay({
  barcodeImageUrl,
  qrPayload,
  label,
  size = 240,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    if (barcodeImageUrl) {
      setDataUrl('');
      return;
    }
    const text = qrPayload?.trim();
    if (!text) {
      setDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(text, {
      width: size * 2,
      margin: 2,
      color: { dark: '#202820', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [barcodeImageUrl, qrPayload, size]);

  if (barcodeImageUrl) {
    return (
      <div
        className="inline-flex items-center justify-center bg-white rounded-xl border border-[#E2DDD0] p-3"
        style={{ width: size + 24, maxWidth: '100%' }}
      >
        <SafeImage
          src={barcodeImageUrl}
          alt={label}
          className="w-full h-auto max-h-[280px] object-contain rounded-lg"
        />
      </div>
    );
  }

  if (dataUrl) {
    return (
      <div className="inline-flex flex-col items-center bg-white rounded-xl border border-[#E2DDD0] p-3">
        <img
          src={dataUrl}
          alt={`Kode QR ${label}`}
          width={size}
          height={size}
          className="w-full max-w-[240px] h-auto rounded-lg"
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[240px] aspect-square rounded-xl border border-dashed border-[#E2DDD0] bg-[#F7F3EA] flex items-center justify-center text-xs text-[#525E52] p-4 text-center">
      Barcode QR belum dikonfigurasi
    </div>
  );
}
