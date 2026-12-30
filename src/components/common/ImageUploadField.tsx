import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { uploadAdminImage } from '../../services/api';
import { SafeImage } from './SafeImage';
import { useToast } from '../../hooks/useToast';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText = 'Format JPG, PNG, atau WebP (maks. 4 MB) atau tempel URL gambar.',
}: ImageUploadFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      onChange(url);
      showSuccess('Gambar berhasil diunggah ke database.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#202820]">{label}</label>
      <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-4 items-start">
        <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA]">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-[#F7F3EA] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {uploading ? 'Mengunggah...' : 'Upload Gambar'}
            </button>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/api/media/... atau https://..."
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm text-[#202820] focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
          />
          <p className="text-xs text-[#525E52]">{helperText}</p>
        </div>
      </div>
    </div>
  );
}
