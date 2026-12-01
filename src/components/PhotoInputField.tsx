import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X, Link2 } from 'lucide-react';

interface PhotoInputFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  required?: boolean;
  placeholder?: string;
  maxDimension?: number;
  helperText?: string;
  aspectPreview?: 'landscape' | 'portrait' | 'square';
}

const MAX_DATA_URL_LENGTH = 230000; // Safely under 250,000 char Firestore rule cap

async function compressImageToDataUrl(file: File, maxDimension: number): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
      el.src = objectUrl;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error('Dimensi gambar tidak valid.');
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung kompresi gambar.');
    }

    let currentWidth = width;
    let currentHeight = height;

    for (let attempt = 0; attempt < 4; attempt++) {
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, currentWidth, currentHeight);
      ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

      for (const quality of [0.82, 0.72, 0.6, 0.48]) {
        const webp = canvas.toDataURL('image/webp', quality);
        if (webp.startsWith('data:image/webp') && webp.length <= MAX_DATA_URL_LENGTH) {
          return webp;
        }
        const jpeg = canvas.toDataURL('image/jpeg', quality);
        if (jpeg.length <= MAX_DATA_URL_LENGTH) {
          return jpeg;
        }
      }

      currentWidth = Math.max(240, Math.round(currentWidth * 0.75));
      currentHeight = Math.max(240, Math.round(currentHeight * 0.75));
    }

    throw new Error('Ukuran gambar terlalu besar untuk dikompresi. Gunakan foto beresolusi lebih kecil.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const PhotoInputField: React.FC<PhotoInputFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  placeholder = 'https://... atau unggah foto dari perangkat',
  maxDimension = 960,
  helperText = 'Unggah JPG/PNG/WebP dari perangkat (otomatis dikompresi) atau tempel URL gambar publik.',
  aspectPreview = 'landscape',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDataUrl = value.startsWith('data:image/');
  const approxKb = isDataUrl ? Math.round((value.length * 3) / 4 / 1024) : null;

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Mohon pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Ukuran file maksimal 15 MB sebelum kompresi.');
      return;
    }
    setProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file, maxDimension);
      onChange(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const previewSizeClass =
    aspectPreview === 'portrait'
      ? 'w-16 h-20'
      : aspectPreview === 'square'
      ? 'w-20 h-20'
      : 'w-28 h-20';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {isDataUrl && approxKb !== null && (
          <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
            Foto terunggah ({approxKb} KB)
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        {/* Thumbnail Preview */}
        <div
          className={`${previewSizeClass} shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 overflow-hidden flex items-center justify-center relative`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-400" />
          )}
        </div>

        {/* Upload & URL Controls */}
        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleFileSelected(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{processing ? 'Mengompresi...' : 'Unggah Foto dari Perangkat'}</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setError(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Hapus Foto</span>
              </button>
            )}
          </div>

          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required={required && !isDataUrl}
              placeholder={placeholder}
              value={isDataUrl ? '' : value}
              onChange={(e) => {
                setError(null);
                onChange(e.target.value);
              }}
              className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            />
          </div>
          {isDataUrl ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Foto dari perangkat siap disimpan. Tempel URL di kolom atas jika ingin menggantinya dengan tautan gambar.
            </p>
          ) : (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{helperText}</p>
          )}
          {error && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}
        </div>
      </div>
    </div>
  );
};
