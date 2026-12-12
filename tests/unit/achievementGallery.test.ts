import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { getBentoContainerClass, getBentoTileLayout } from '../../src/components/ui/galleryLayout';
import { SEED_ACHIEVEMENTS, SEED_EDUCATION } from '../../src/data/seedPortfolio';
import { sanitizeUrl } from '../../src/lib/validation/schemas';

test('getBentoTileLayout fills 8/8 desktop grid cells with zero gaps for 4 items', () => {
  const layouts = [0, 1, 2, 3].map((i) => getBentoTileLayout(i, 4));
  assert.equal(layouts[0].isFeatured, true);
  assert.match(layouts[0].gridClass, /lg:col-span-2/);
  assert.match(layouts[0].gridClass, /lg:row-span-2/);

  assert.equal(layouts[1].isWide, true);
  assert.match(layouts[1].gridClass, /lg:col-span-2/);
  assert.match(layouts[1].gridClass, /lg:row-span-1/);

  assert.match(layouts[2].gridClass, /lg:col-span-1/);
  assert.match(layouts[3].gridClass, /lg:col-span-1/);
});

test('getBentoTileLayout preserves original gallery-4 5-item layout (1 featured + 4 single tiles)', () => {
  const layouts = [0, 1, 2, 3, 4].map((i) => getBentoTileLayout(i, 5));
  assert.match(layouts[0].gridClass, /lg:col-span-2/);
  assert.match(layouts[0].gridClass, /lg:row-span-2/);
  for (let i = 1; i <= 4; i += 1) {
    assert.match(layouts[i].gridClass, /lg:col-span-1/);
    assert.match(layouts[i].gridClass, /lg:row-span-1/);
  }
  assert.match(getBentoContainerClass(5), /lg:grid-cols-4/);
});

test('all 4 SEED_ACHIEVEMENTS provide valid photo URLs, headings, and hover bios', () => {
  assert.equal(SEED_ACHIEVEMENTS.length, 4);
  for (const item of SEED_ACHIEVEMENTS) {
    assert.ok(item.title.trim().length > 0, `Missing heading for ${item.id}`);
    assert.ok(item.description.trim().length > 20, `Missing hover bio for ${item.id}`);
    const safeUrl = sanitizeUrl(item.imageUrl);
    assert.ok(
      safeUrl.startsWith('https://') || safeUrl.startsWith('/assets/'),
      `Expected valid HTTPS or local asset URL for ${item.id}, got "${safeUrl}"`
    );
    if (safeUrl.startsWith('/assets/')) {
      const diskPath = resolve(process.cwd(), 'public', safeUrl.slice(1));
      assert.equal(existsSync(diskPath), true, `Local asset missing on disk: ${diskPath}`);
    }
  }
});

test('all SEED_EDUCATION entries provide valid campus background images', () => {
  assert.equal(SEED_EDUCATION.length, 2);
  for (const edu of SEED_EDUCATION) {
    const safeUrl = sanitizeUrl(edu.backgroundImageUrl ?? '');
    assert.ok(
      safeUrl.startsWith('https://') || safeUrl.startsWith('/assets/'),
      `Expected valid backgroundImageUrl for ${edu.id}, got "${safeUrl}"`
    );
  }
});
