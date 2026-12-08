import { useEffect, useState } from 'react';
import { getOrRenderVicePortrait } from '../engine/previewRenderer';
import { VICE_SPECIES } from '../data/vices';
import type { ViceId } from '../types/game';

interface Props {
  speciesId: ViceId;
  className?: string;
  alt?: string;
}

export function VicePortrait({ speciesId, className = '', alt }: Props) {
  const sp = VICE_SPECIES[speciesId];
  const [src, setSrc] = useState<string | null>(sp.portrait ?? null);

  useEffect(() => {
    if (sp.portrait) {
      setSrc(sp.portrait);
      return;
    }
    const url = getOrRenderVicePortrait(speciesId);
    setSrc(url);
  }, [speciesId, sp.portrait]);

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center font-display font-bold text-2xl ${className}`}
        style={{
          background: `radial-gradient(circle at 35% 30%, ${sp.color}55, #120d1b 78%)`,
          color: sp.accentColor,
        }}
      >
        {sp.name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? sp.name}
      className={`object-cover ${className}`}
      draggable={false}
    />
  );
}
