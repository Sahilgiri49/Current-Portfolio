import test from 'node:test';
import assert from 'node:assert/strict';
import {
  measureRelativeBox,
  computeSharedMediaFrame,
  type AnchorBox,
} from '../../src/lib/motion/sharedMediaGeometry.ts';

test('measureRelativeBox is invariant to viewport scroll offsets', () => {
  const parentAtTop = { left: 0, top: 0 };
  const heroAtTop = { left: 720, top: 180, width: 600, height: 450 };

  // After scrolling down 650px, both viewport rects shift by -650px
  const parentScrolled = { left: 0, top: -650 };
  const heroScrolled = { left: 720, top: -470, width: 600, height: 450 };

  const a = measureRelativeBox(heroAtTop, parentAtTop);
  const b = measureRelativeBox(heroScrolled, parentScrolled);

  assert.deepEqual(a, b);
  assert.deepEqual(a, { left: 720, top: 180, width: 600, height: 450 });
});

test('computeSharedMediaFrame settles pixel-accurately at progress 0 and progress 1', () => {
  const heroBox: AnchorBox = { left: 704, top: 210, width: 616, height: 462 };
  const aboutBox: AnchorBox = { left: 32, top: 1240, width: 504, height: 378 };

  const startFrame = computeSharedMediaFrame(heroBox, aboutBox, 0, { curvedTrajectory: true });
  assert.equal(startFrame.x, heroBox.left);
  assert.equal(startFrame.y, heroBox.top);
  assert.equal(startFrame.scale, 1);
  assert.equal(startFrame.width, heroBox.width);
  assert.equal(startFrame.height, heroBox.height);

  const endFrame = computeSharedMediaFrame(heroBox, aboutBox, 1, { curvedTrajectory: true });
  assert.ok(Math.abs(endFrame.x - aboutBox.left) < 1e-6);
  assert.ok(Math.abs(endFrame.y - aboutBox.top) < 1e-6);
  assert.ok(Math.abs(endFrame.scale - aboutBox.width / heroBox.width) < 1e-6);
  assert.ok(Math.abs(endFrame.width * endFrame.scale - aboutBox.width) < 1e-6);
  assert.ok(Math.abs(endFrame.height * endFrame.scale - aboutBox.height) < 1e-6);
});

test('computeSharedMediaFrame travels smoothly along curved trajectory and clamps out-of-range progress', () => {
  const heroBox: AnchorBox = { left: 700, top: 200, width: 600, height: 450 };
  const aboutBox: AnchorBox = { left: 40, top: 1200, width: 480, height: 360 };

  const mid = computeSharedMediaFrame(heroBox, aboutBox, 0.5, {
    curvedTrajectory: true,
    arcLiftPx: 24,
    midScaleDip: 0.03,
  });

  // Midpoint horizontally between Hero (right) and About (left)
  assert.ok(mid.x > aboutBox.left && mid.x < heroBox.left);
  // Subtle upward buoyancy arc at midpoint relative to straight linear midpoint (700)
  assert.ok(mid.y < 700);
  // Uniform scale remains positive and reasonable
  assert.ok(mid.scale > 0.7 && mid.scale < 1);

  // Clamping behavior below 0 and above 1
  const below = computeSharedMediaFrame(heroBox, aboutBox, -0.4);
  const above = computeSharedMediaFrame(heroBox, aboutBox, 1.7);
  assert.equal(below.x, heroBox.left);
  assert.equal(below.scale, 1);
  assert.ok(Math.abs(above.x - aboutBox.left) < 1e-6);
  assert.ok(Math.abs(above.y - aboutBox.top) < 1e-6);
});
