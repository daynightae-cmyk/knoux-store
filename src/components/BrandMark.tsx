import type { BrandIcon as BrandIconData } from '@/lib/brand-icons';

/**
 * A row of official vendor marks resolved server-side by
 * `src/lib/brand-icons.ts`. The marks are decorative (the `label` names them
 * for assistive tech); the light chip keeps dark marks legible without
 * changing the vendor colours.
 */
export function BrandRow({ icons, label }: { icons: readonly BrandIconData[]; label: string }) {
  if (!icons.length) return null;
  return (
    <span className="kx-brands" role="img" aria-label={label}>
      {icons.map((icon) => (
        <span key={icon.name} className="kx-brand__chip">
          <svg
            viewBox={`0 0 ${icon.width} ${icon.height}`}
            aria-hidden="true"
            focusable="false"
            className="kx-brand__glyph"
            dangerouslySetInnerHTML={{ __html: icon.body }}
          />
        </span>
      ))}
    </span>
  );
}
