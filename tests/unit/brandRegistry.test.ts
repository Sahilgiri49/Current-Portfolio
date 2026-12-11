import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractExperienceTechnologies,
  normalizeBrandKey,
  resolveBrandLogo,
} from '../../src/lib/icons/brandRegistry';
import {
  SEED_EXPERIENCES,
  SEED_PROJECTS,
  SEED_SKILLS,
  SEED_SOCIAL_LINKS,
} from '../../src/data/seedPortfolio';

test('normalizeBrandKey handles punctuation, C++, and .js suffixes consistently', () => {
  assert.equal(normalizeBrandKey('C++'), 'cplusplus');
  assert.equal(normalizeBrandKey('React.js'), 'reactjs');
  assert.equal(normalizeBrandKey('Node.js'), 'nodejs');
  assert.equal(normalizeBrandKey('Google Gemini API'), 'google-gemini-api');
  assert.equal(normalizeBrandKey('scikit-image'), 'scikit-image');
});

test('Every skill, project technology, and social platform in the portfolio resolves cleanly', () => {
  for (const skill of SEED_SKILLS) {
    const entry = resolveBrandLogo(skill.name);
    assert.ok(entry.displayName.length > 0, `Missing displayName for ${skill.name}`);
    if (entry.kind === 'svg-path') {
      assert.ok(entry.path && entry.path.length > 10, `Invalid SVG path for ${skill.name}`);
    } else {
      assert.ok(entry.fallbackIcon, `Missing fallback icon for ${skill.name}`);
    }
  }

  for (const project of SEED_PROJECTS) {
    for (const tech of project.techStack) {
      const entry = resolveBrandLogo(tech);
      assert.ok(entry.displayName.length > 0, `Missing displayName for project tech ${tech}`);
    }
  }

  for (const link of SEED_SOCIAL_LINKS) {
    const entry = resolveBrandLogo(link.platform);
    assert.equal(entry.category, 'social');
  }
});

test('Official brand logos resolve as SVG paths and unknown tools fall back honestly', () => {
  const officialBrands = [
    'Python',
    'Java',
    'C',
    'C++',
    'JavaScript',
    'Flask',
    'FastAPI',
    'Node.js',
    'Express.js',
    'HTML',
    'CSS',
    'React.js',
    'MongoDB',
    'Oracle SQL',
    'Firebase',
    'Astra DB',
    'Google Gemini API',
    'PyTorch',
    'NumPy',
    'Pandas',
    'Streamlit',
    'Git',
    'GitHub',
    'Linux',
    'Docker',
    'IPFS',
    'Polygon Amoy',
    'Web3',
    'LinkedIn',
    'Instagram',
    'X',
  ];

  for (const brand of officialBrands) {
    const resolved = resolveBrandLogo(brand);
    assert.equal(resolved.kind, 'svg-path', `Expected official SVG path for ${brand}`);
    assert.ok(resolved.path && resolved.path.length > 10);
  }

  const unknown = resolveBrandLogo('Custom Internal Framework');
  assert.equal(unknown.kind, 'fallback');
  assert.equal(unknown.fallbackIcon, 'code');
  assert.equal(unknown.displayName, 'Custom Internal Framework');
});

test('extractExperienceTechnologies surfaces only explicitly mentioned technologies', () => {
  const gdg = SEED_EXPERIENCES.find((e) => e.id === 'gdg-pune-backend');
  assert.ok(gdg);
  assert.deepEqual(extractExperienceTechnologies(gdg), ['Python', 'Flask', 'FastAPI', 'REST APIs']);

  const intern = SEED_EXPERIENCES.find((e) => e.id === 'it-networkz-intern');
  assert.ok(intern);
  assert.deepEqual(extractExperienceTechnologies(intern), ['Python', 'AI']);

  const ambassador = SEED_EXPERIENCES.find((e) => e.id === 'launched-global-ambassador');
  assert.ok(ambassador);
  assert.deepEqual(extractExperienceTechnologies(ambassador), []);
});
