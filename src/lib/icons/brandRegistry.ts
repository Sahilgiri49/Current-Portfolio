import {
  siApachecassandra,
  siC,
  siCplusplus,
  siCss,
  siDatastax,
  siDevdotto,
  siDocker,
  siEthereum,
  siExpress,
  siFastapi,
  siFirebase,
  siFlask,
  siGit,
  siGithub,
  siGmail,
  siGooglecloud,
  siGooglegemini,
  siHtml5,
  siInstagram,
  siIpfs,
  siJavascript,
  siJupyter,
  siKaggle,
  siLeetcode,
  siLinux,
  siMedium,
  siMongodb,
  siMysql,
  siNodedotjs,
  siNumpy,
  siOpenjdk,
  siPandas,
  siPolygon,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siScikitlearn,
  siSolidity,
  siStreamlit,
  siTensorflow,
  siTypescript,
  siWeb3dotjs,
  siX,
  siYoutube,
} from 'simple-icons';

export type BrandCategory =
  | 'language'
  | 'framework'
  | 'database'
  | 'ai'
  | 'tool'
  | 'web3'
  | 'social'
  | 'concept';

export type FallbackIconName =
  | 'database'
  | 'api'
  | 'layers'
  | 'ml'
  | 'ai'
  | 'chart'
  | 'server'
  | 'pin'
  | 'contract'
  | 'raster'
  | 'vision'
  | 'ocean'
  | 'image'
  | 'mail'
  | 'globe'
  | 'code';

export interface BrandLogoEntry {
  key: string;
  displayName: string;
  category: BrandCategory;
  kind: 'svg-path' | 'fallback';
  path?: string;
  viewBox?: string;
  fallbackIcon?: FallbackIconName;
}

// Official monochrome brand SVG paths for brands removed from simple-icons due to trademark policy
const LINKEDIN_OFFICIAL_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

const ORACLE_OFFICIAL_PATH =
  'M7.45 6.2h9.1a5.8 5.8 0 0 1 0 11.6h-9.1a5.8 5.8 0 0 1 0-11.6zm0 2.55a3.25 3.25 0 0 0 0 6.5h9.1a3.25 3.25 0 0 0 0-6.5h-9.1z';

export function normalizeBrandKey(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/\+\+/g, 'plusplus')
    .replace(/#/g, 'sharp')
    .replace(/\.js\b/g, 'js')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function makeSimpleIconEntry(
  key: string,
  displayName: string,
  category: BrandCategory,
  path: string
): BrandLogoEntry {
  return {
    key,
    displayName,
    category,
    kind: 'svg-path',
    path,
    viewBox: '0 0 24 24',
  };
}

function makeFallbackEntry(
  key: string,
  displayName: string,
  category: BrandCategory,
  fallbackIcon: FallbackIconName
): BrandLogoEntry {
  return {
    key,
    displayName,
    category,
    kind: 'fallback',
    fallbackIcon,
  };
}

export const BRAND_REGISTRY: Record<string, BrandLogoEntry> = {
  // Programming Languages
  python: makeSimpleIconEntry('python', 'Python', 'language', siPython.path),
  java: makeSimpleIconEntry('java', 'Java', 'language', siOpenjdk.path),
  c: makeSimpleIconEntry('c', 'C', 'language', siC.path),
  cplusplus: makeSimpleIconEntry('cplusplus', 'C++', 'language', siCplusplus.path),
  javascript: makeSimpleIconEntry('javascript', 'JavaScript', 'language', siJavascript.path),
  typescript: makeSimpleIconEntry('typescript', 'TypeScript', 'language', siTypescript.path),
  sql: makeFallbackEntry('sql', 'SQL', 'language', 'database'),

  // Backend Development
  flask: makeSimpleIconEntry('flask', 'Flask', 'framework', siFlask.path),
  fastapi: makeSimpleIconEntry('fastapi', 'FastAPI', 'framework', siFastapi.path),
  'rest-apis': makeFallbackEntry('rest-apis', 'REST APIs', 'concept', 'api'),
  nodejs: makeSimpleIconEntry('nodejs', 'Node.js', 'framework', siNodedotjs.path),
  expressjs: makeSimpleIconEntry('expressjs', 'Express.js', 'framework', siExpress.path),

  // Web Development
  html: makeSimpleIconEntry('html', 'HTML5', 'framework', siHtml5.path),
  css: makeSimpleIconEntry('css', 'CSS3', 'framework', siCss.path),
  reactjs: makeSimpleIconEntry('reactjs', 'React.js', 'framework', siReact.path),
  'mern-stack': makeFallbackEntry('mern-stack', 'MERN Stack', 'concept', 'layers'),

  // Databases
  mongodb: makeSimpleIconEntry('mongodb', 'MongoDB', 'database', siMongodb.path),
  'oracle-sql': makeSimpleIconEntry('oracle-sql', 'Oracle SQL', 'database', ORACLE_OFFICIAL_PATH),
  firebase: makeSimpleIconEntry('firebase', 'Firebase', 'database', siFirebase.path),
  'astra-db': makeSimpleIconEntry('astra-db', 'Astra DB', 'database', siDatastax.path),
  cassandra: makeSimpleIconEntry('cassandra', 'Apache Cassandra', 'database', siApachecassandra.path),
  mysql: makeSimpleIconEntry('mysql', 'MySQL', 'database', siMysql.path),
  postgresql: makeSimpleIconEntry('postgresql', 'PostgreSQL', 'database', siPostgresql.path),

  // AI & Data
  'machine-learning': makeFallbackEntry('machine-learning', 'Machine Learning', 'ai', 'ml'),
  'generative-ai': makeFallbackEntry('generative-ai', 'Generative AI', 'ai', 'ai'),
  ai: makeFallbackEntry('ai', 'Artificial Intelligence', 'ai', 'ai'),
  'google-gemini-api': makeSimpleIconEntry(
    'google-gemini-api',
    'Google Gemini API',
    'ai',
    siGooglegemini.path
  ),
  pytorch: makeSimpleIconEntry('pytorch', 'PyTorch', 'ai', siPytorch.path),
  tensorflow: makeSimpleIconEntry('tensorflow', 'TensorFlow', 'ai', siTensorflow.path),
  'scikit-learn': makeSimpleIconEntry('scikit-learn', 'scikit-learn', 'ai', siScikitlearn.path),
  numpy: makeSimpleIconEntry('numpy', 'NumPy', 'ai', siNumpy.path),
  pandas: makeSimpleIconEntry('pandas', 'Pandas', 'ai', siPandas.path),
  matplotlib: makeFallbackEntry('matplotlib', 'Matplotlib', 'ai', 'chart'),
  streamlit: makeSimpleIconEntry('streamlit', 'Streamlit', 'ai', siStreamlit.path),
  jupyter: makeSimpleIconEntry('jupyter', 'Jupyter', 'ai', siJupyter.path),
  rasterio: makeFallbackEntry('rasterio', 'Rasterio', 'ai', 'raster'),
  'scikit-image': makeFallbackEntry('scikit-image', 'scikit-image', 'ai', 'vision'),
  argopy: makeFallbackEntry('argopy', 'Argopy', 'ai', 'ocean'),
  'image-processing': makeFallbackEntry('image-processing', 'Image Processing', 'ai', 'image'),

  // Tools & Cloud Platforms
  git: makeSimpleIconEntry('git', 'Git', 'tool', siGit.path),
  github: makeSimpleIconEntry('github', 'GitHub', 'social', siGithub.path),
  linux: makeSimpleIconEntry('linux', 'Linux', 'tool', siLinux.path),
  docker: makeSimpleIconEntry('docker', 'Docker', 'tool', siDocker.path),
  uvicorn: makeFallbackEntry('uvicorn', 'Uvicorn', 'tool', 'server'),
  'google-cloud': makeSimpleIconEntry('google-cloud', 'Google Cloud', 'tool', siGooglecloud.path),

  // Other / Web3 Technologies
  ipfs: makeSimpleIconEntry('ipfs', 'IPFS', 'web3', siIpfs.path),
  pinata: makeFallbackEntry('pinata', 'Pinata', 'web3', 'pin'),
  'polygon-amoy': makeSimpleIconEntry('polygon-amoy', 'Polygon Amoy', 'web3', siPolygon.path),
  web3: makeSimpleIconEntry('web3', 'Web3', 'web3', siWeb3dotjs.path),
  ethereum: makeSimpleIconEntry('ethereum', 'Ethereum', 'web3', siEthereum.path),
  solidity: makeSimpleIconEntry('solidity', 'Solidity', 'web3', siSolidity.path),
  'smart-contracts': makeFallbackEntry('smart-contracts', 'Smart Contracts', 'web3', 'contract'),

  // Social Platforms
  linkedin: makeSimpleIconEntry('linkedin', 'LinkedIn', 'social', LINKEDIN_OFFICIAL_PATH),
  email: makeFallbackEntry('email', 'Email', 'social', 'mail'),
  gmail: makeSimpleIconEntry('gmail', 'Gmail', 'social', siGmail.path),
  instagram: makeSimpleIconEntry('instagram', 'Instagram', 'social', siInstagram.path),
  x: makeSimpleIconEntry('x', 'X', 'social', siX.path),
  youtube: makeSimpleIconEntry('youtube', 'YouTube', 'social', siYoutube.path),
  medium: makeSimpleIconEntry('medium', 'Medium', 'social', siMedium.path),
  devto: makeSimpleIconEntry('devto', 'Dev.to', 'social', siDevdotto.path),
  leetcode: makeSimpleIconEntry('leetcode', 'LeetCode', 'social', siLeetcode.path),
  kaggle: makeSimpleIconEntry('kaggle', 'Kaggle', 'social', siKaggle.path),
  portfolio: makeFallbackEntry('portfolio', 'Portfolio', 'social', 'globe'),
};

const BRAND_ALIASES: Record<string, string> = {
  py: 'python',
  cpp: 'cplusplus',
  'c-plus-plus': 'cplusplus',
  js: 'javascript',
  ts: 'typescript',
  node: 'nodejs',
  'node-js': 'nodejs',
  express: 'expressjs',
  'express-js': 'expressjs',
  react: 'reactjs',
  'react-js': 'reactjs',
  html5: 'html',
  css3: 'css',
  rest: 'rest-apis',
  'rest-api': 'rest-apis',
  mern: 'mern-stack',
  'mern-stack-fundamentals': 'mern-stack',
  oracle: 'oracle-sql',
  'oracle-db': 'oracle-sql',
  datastax: 'astra-db',
  astra: 'astra-db',
  'astra-database': 'astra-db',
  postgres: 'postgresql',
  ml: 'machine-learning',
  'machine-learning-fundamentals': 'machine-learning',
  genai: 'generative-ai',
  'artificial-intelligence': 'ai',
  gemini: 'google-gemini-api',
  'gemini-api': 'google-gemini-api',
  'google-gemini': 'google-gemini-api',
  gcp: 'google-cloud',
  'google-cloud-platform': 'google-cloud',
  polygon: 'polygon-amoy',
  'web3-js': 'web3',
  web3js: 'web3',
  'smart-contract': 'smart-contracts',
  'smart-contract-fundamentals': 'smart-contracts',
  twitter: 'x',
  'x-twitter': 'x',
  mail: 'email',
  'dev-to': 'devto',
  website: 'portfolio',
  openjdk: 'java',
};

export function resolveBrandLogo(name: string): BrandLogoEntry {
  const normalized = normalizeBrandKey(name);
  const canonicalKey = BRAND_ALIASES[normalized] ?? normalized;
  const match = BRAND_REGISTRY[canonicalKey];
  if (match) {
    return match;
  }

  return makeFallbackEntry(
    normalized || 'technology',
    name.trim() || 'Technology',
    'concept',
    'code'
  );
}

interface ExperienceTechPattern {
  label: string;
  pattern: RegExp;
}

const EXPERIENCE_TECH_PATTERNS: ExperienceTechPattern[] = [
  { label: 'Python', pattern: /\bpython\b/i },
  { label: 'Flask', pattern: /\bflask\b/i },
  { label: 'FastAPI', pattern: /\bfastapi\b/i },
  { label: 'REST APIs', pattern: /\brest\s+apis?\b/i },
  { label: 'Node.js', pattern: /\bnode\.?js\b/i },
  { label: 'Express.js', pattern: /\bexpress\.?js\b/i },
  { label: 'React.js', pattern: /\breact(?:\.?js)?\b/i },
  { label: 'Firebase', pattern: /\bfirebase\b/i },
  { label: 'MongoDB', pattern: /\bmongodb\b/i },
  { label: 'Docker', pattern: /\bdocker\b/i },
  { label: 'PyTorch', pattern: /\bpytorch\b/i },
  { label: 'Google Gemini API', pattern: /\bgemini\b/i },
  { label: 'Google Cloud', pattern: /\bgoogle\s+cloud\b/i },
  { label: 'AI', pattern: /\b(?:ai|artificial intelligence)\b/i },
];

/**
 * Extracts only technologies explicitly referenced in an existing experience entry's text.
 * Never invents or appends unrelated technologies.
 */
export function extractExperienceTechnologies(experience: {
  role: string;
  organization: string;
  responsibilities: string[];
}): string[] {
  const haystack = [experience.role, experience.organization, ...experience.responsibilities].join(
    ' '
  );
  const detected: string[] = [];
  for (const candidate of EXPERIENCE_TECH_PATTERNS) {
    if (candidate.pattern.test(haystack)) {
      detected.push(candidate.label);
    }
  }
  return detected;
}
