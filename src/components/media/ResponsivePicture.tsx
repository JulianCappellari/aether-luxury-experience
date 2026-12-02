import { avifSrcSet, objectPosition, srcSet, largest, type PhotoAsset } from '@/content/assets';

/** Portrait viewports (phones, portrait tablets) receive dedicated portrait art. */
export const PORTRAIT_QUERY = '(max-aspect-ratio: 3/4)';

interface Props {
  asset: PhotoAsset;
  /** Art-directed portrait alternative (H02, C02). One branch is fetched, never both. */
  portrait?: PhotoAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  alt?: string;
  /** Override the manifest focal point (e.g. hero crop tested at 57% 50%). */
  position?: string;
  portraitPosition?: string;
  decorative?: boolean;
}

export function ResponsivePicture({
  asset, portrait, sizes, priority = false, className, imgClassName, alt, position, portraitPosition, decorative = false,
}: Props) {
  const fallback = asset.jpeg ?? largest(asset);
  const style = { objectPosition: position ?? objectPosition(asset) } as React.CSSProperties;
  if (portrait) {
    (style as Record<string, string>)['--portrait-position'] = portraitPosition ?? objectPosition(portrait);
  }
  return (
    <picture className={className}>
      {portrait && !priority && <source media={PORTRAIT_QUERY} type="image/avif" srcSet={avifSrcSet(portrait)} sizes="100vw" />}
      {portrait && <source media={PORTRAIT_QUERY} type="image/webp" srcSet={srcSet(portrait)} sizes="100vw" />}
      {portrait?.jpeg && <source media={PORTRAIT_QUERY} srcSet={portrait.jpeg.src} />}
      {/* The LCP hero keeps WebP: AVIF decode costs more main-thread time on slow phones. */}
      {!priority && <source type="image/avif" srcSet={avifSrcSet(asset)} sizes={sizes} />}
      <source type="image/webp" srcSet={srcSet(asset)} sizes={sizes} />
      <img
        className={imgClassName}
        src={fallback.src}
        width={asset.width}
        height={asset.height}
        alt={decorative ? '' : (alt ?? asset.alt)}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={style}
        data-portrait={portrait ? '' : undefined}
      />
    </picture>
  );
}
