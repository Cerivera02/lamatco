import { useEffect, useRef, useState } from 'react';
import { FormLabel } from '@/components/ui';
import { MAX_SLUMP_PHOTOS } from '@/shared/types/concreteSampling';

interface SlumpPhotoPickerProps {
  photos: File[];
  onChange: (photos: File[]) => void;
  disabled?: boolean;
}

interface PhotoPreview {
  id: string;
  file: File;
  url: string;
}

export function SlumpPhotoPicker({ photos, onChange, disabled = false }: SlumpPhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<PhotoPreview[]>([]);

  useEffect(() => {
    const nextPreviews = photos.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [photos]);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (selected.length === 0) {
      return;
    }

    const merged = [...photos, ...selected].slice(0, MAX_SLUMP_PHOTOS);
    onChange(merged);
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <FormLabel htmlFor="slumpPhotos" required>
        Fotografías de revenimiento
      </FormLabel>
      <p className="text-xs text-muted">
        Toma una o varias fotos al momento del colado. Máximo {MAX_SLUMP_PHOTOS} imágenes (JPG, PNG o
        WebP, hasta 5 MB c/u).
      </p>

      <div className="flex flex-wrap gap-3">
        {previews.map((preview, index) => (
          <div
            key={preview.id}
            className="relative h-24 w-24 overflow-hidden rounded-card border border-border bg-[var(--brand-bg)]"
          >
            <img
              src={preview.url}
              alt={preview.file.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white"
              onClick={() => removePhoto(index)}
              disabled={disabled}
              aria-label={`Quitar ${preview.file.name}`}
            >
              ×
            </button>
          </div>
        ))}

        {photos.length < MAX_SLUMP_PHOTOS && (
          <button
            type="button"
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-card border border-dashed border-border bg-[var(--brand-bg)] text-xs text-muted transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
          >
            <CameraIcon />
            <span>Agregar foto</span>
          </button>
        )}
      </div>

      <input
        id="slumpPhotos"
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        multiple
        className="hidden"
        onChange={handleSelect}
        disabled={disabled}
      />
    </div>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true">
      <path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}
