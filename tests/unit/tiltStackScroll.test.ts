import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { clamp, pad2, pose, toTransform } from '../../src/components/ui/tiltStackMath';
import { SEED_EXPERIENCES } from '../../src/data/seedPortfolio';

test('clamp constrains values to [a, b]', () => {
  assert.equal(clamp(-5, 0, 1), 0);
  assert.equal(clamp(0.4, 0, 1), 0.4);
  assert.equal(clamp(3.2, 0, 1), 1);
});

test('pad2 formats single-digit indices with a leading zero', () => {
  assert.equal(pad2(1), '01');
  assert.equal(pad2(4), '04');
  assert.equal(pad2(12), '12');
});

test('pose lands card 0 flat at p=0 and positions upcoming card 1 offscreen tilted', () => {
  const first = pose(0, 0, false);
  assert.equal(first.y, 0);
  assert.equal(first.scale, 1);
  assert.equal(first.rx, 0);
  assert.equal(first.rz, 0);
  assert.equal(first.shade, 0);
  assert.equal(first.opacity, 1);

  const second = pose(0, 1, false);
  assert.equal(second.y, 130);
  assert.equal(second.rx, 22);
  assert.equal(second.rz, 5);
  assert.ok(second.scale < 1);
});

test('pose tilts and darkens prior cards as depth increases', () => {
  const behindOne = pose(1, 0, false);
  assert.ok(behindOne.y < 0, 'card behind shifts slightly upward');
  assert.ok(behindOne.scale < 1, 'card behind scales down');
  assert.ok(behindOne.rx < 0, 'card behind pitches back in 3D');
  assert.ok(behindOne.shade > 0, 'card behind darkens via shade overlay');

  const deep = pose(3, 0, false);
  assert.equal(deep.opacity, 0, 'card 3 depths back fades completely out');
});

test('pose respects reduced-motion mode without 3D tilt or translation', () => {
  const mid = pose(0.5, 1, true);
  assert.equal(mid.y, 0);
  assert.equal(mid.scale, 1);
  assert.equal(mid.rx, 0);
  assert.equal(mid.rz, 0);
  assert.equal(mid.opacity, 0.5);
});

test('toTransform serializes CSS 3D transform string deterministically', () => {
  const q = pose(0, 0, false);
  assert.equal(
    toTransform(q),
    'translate3d(0,0.000%,0) perspective(1400px) rotateX(0.000deg) rotateZ(0.000deg) scale(1.0000)'
  );
});

test('SEED_EXPERIENCES provides valid imagery for all 4 roles', () => {
  assert.equal(SEED_EXPERIENCES.length, 4);
  for (const exp of SEED_EXPERIENCES) {
    assert.ok(
      exp.imageUrl && exp.imageUrl.length > 0,
      `Expected imageUrl for ${exp.id}`
    );
    if (exp.imageUrl.startsWith('/assets/')) {
      const diskPath = resolve(process.cwd(), 'public', exp.imageUrl.slice(1));
      assert.equal(
        existsSync(diskPath),
        true,
        `Local asset missing on disk: ${diskPath}`
      );
    }
  }
});
