import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { photos, blockedAssets, srcSet, largest } from '@/content/assets';

interface ManifestFile { url: string | null; width: number; height: number }
interface ManifestAsset { id: string; status: string; files?: ManifestFile[] }

const root = process.cwd();
const manifest = JSON.parse(readFileSync(join(root, 'docs/production/ASSET_MANIFEST.json'), 'utf-8')) as { assets: ManifestAsset[] };
const byUrl = new Map<string, ManifestFile & { id: string; status: string }>();
for (const a of manifest.assets) for (const f of a.files ?? []) if (f.url) byUrl.set(f.url, { ...f, id: a.id, status: a.status });

describe('asset contract (src/content/assets.ts vs Codex manifest)', () => {
  const all = Object.values(photos).flatMap((p) => [...p.webp, ...(p.jpeg ? [p.jpeg] : [])].map((r) => ({ id: p.id, ...r })));

  it.each(all)('$id $src exists on disk', ({ src }) => {
    expect(existsSync(join(root, 'public', src))).toBe(true);
  });

  it.each(all)('$id $src matches manifest dimensions and FINAL status', ({ src, width, height }) => {
    const m = byUrl.get(src);
    expect(m, `${src} missing from manifest`).toBeDefined();
    expect(m!.width).toBe(width);
    expect(m!.height).toBe(height);
    expect(m!.status).toBe('FINAL');
  });

  it('declares intrinsic size equal to the largest rendition', () => {
    for (const p of Object.values(photos)) {
      const l = largest(p);
      expect([l.width, l.height]).toEqual([p.width, p.height]);
    }
  });

  it('webp renditions are ascending and srcset is well-formed', () => {
    for (const p of Object.values(photos)) {
      const widths = p.webp.map((r) => r.width);
      expect([...widths].sort((a, b) => a - b)).toEqual(widths);
      expect(srcSet(p)).toMatch(/^(\/assets\/aether\/\S+ \d+w)(, \/assets\/aether\/\S+ \d+w)*$/);
    }
  });

  it('every content image has alt text (thumbnails are decorative)', () => {
    for (const p of Object.values(photos)) {
      if (p.id.startsWith('T')) expect(p.alt).toBe('');
      else expect(p.alt.length).toBeGreaterThan(20);
    }
  });

  it('never references BLOCKED video assets', () => {
    const manifestBlocked = manifest.assets.filter((a) => a.status === 'BLOCKED').map((a) => a.id).sort();
    expect([...blockedAssets].sort()).toEqual(manifestBlocked);
    const urls = all.map((r) => r.src).join(' ');
    expect(urls).not.toMatch(/\.(mp4|webm|mov)/);
  });
});
