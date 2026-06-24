import { useEffect, useState } from 'react';
import { concreteSamplingsService } from '@/services/concreteSamplings.service';
import { fetchAuthenticatedBlob } from '@/services/http';
import type { SlumpPhoto } from '@/shared/types/concreteSampling';

interface SlumpPhotoGalleryProps {
  samplingId: string;
  photos: SlumpPhoto[];
}

export function SlumpPhotoGallery({ samplingId, photos }: SlumpPhotoGalleryProps) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <section className="rounded-card border border-border bg-surface p-4 shadow-card">
      <h2 className="text-sm font-semibold text-[var(--brand-text)]">
        Fotografías de revenimiento ({photos.length})
      </h2>
      <p className="mt-1 text-xs text-muted">Registradas al momento del colado.</p>

      <div className="mt-4 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo) => (
          <SlumpPhotoItem key={photo.id} samplingId={samplingId} photo={photo} />
        ))}
      </div>
    </section>
  );
}

function SlumpPhotoItem({ samplingId, photo }: { samplingId: string; photo: SlumpPhoto }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    fetchAuthenticatedBlob(concreteSamplingsService.getSlumpPhotoUrl(samplingId, photo.id))
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id, samplingId]);

  return (
    <figure className="min-w-0 overflow-hidden rounded-card border border-border bg-[var(--brand-bg)]">
      {imageUrl ? (
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <img
            src={imageUrl}
            alt={photo.originalName}
            className="aspect-square w-full object-cover"
          />
        </a>
      ) : (
        <div className="flex aspect-square items-center justify-center px-3 text-center text-xs text-muted">
          {hasError ? 'No se pudo cargar' : 'Cargando…'}
        </div>
      )}
      <figcaption className="truncate px-2 py-1.5 text-xs text-muted" title={photo.originalName}>
        {photo.originalName}
      </figcaption>
    </figure>
  );
}
