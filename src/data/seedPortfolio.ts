import type {
  AchievementItem,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SiteSettingsItem,
  SkillCategoryItem,
  SkillItem,
  SocialLinkItem,
} from '../types/portfolio';

export const SEED_PROFILE: ProfileData = {
  id: 'main',
  name: 'Sahil Giri',
  headline: 'Software Developer · Backend Engineering · AI & Cloud',
  roleSubtitle: 'Computer Engineering Student & Python Backend Developer',
  location: 'Pune, Maharashtra, India',
  brandTagline: 'Engineer. Developer. Builder.',
  heroIntro:
    'I build backend systems, explore intelligent technologies and develop software that solves meaningful problems.',
  aboutLead:
    'I enjoy solving complex problems and turning ideas into reliable software.',
  aboutStory:
    'My path in software engineering began with a Diploma in Artificial Intelligence and Machine Learning at Government Polytechnic, Nagpur (92.25%), where I built foundational intuition for Python, machine learning workflows, and data modeling. Today, as a Computer Engineering undergraduate at JSPM’s Jayawantrao Sawant College of Engineering in Pune, I focus on backend API design, FastAPI and Flask architectures, cloud platforms, and applied AI pipelines. Alongside academic engineering, I contribute to backend development activities with Google Developer Groups (GDG) Pune, represent Launched Global as a Campus Ambassador, and previously completed an AI & Python internship at IT Networkz.',
  email: 'sahilgiri59902@gmail.com',
  avatarUrl: '/assets/aistudio/sg_e7672ff5.png',
  resumeUrl: '/assets/aistudio/Sahil_Giri_2027_974e43c3.pdf',
  published: true,
};

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'thermofusion',
    slug: 'thermofusion',
    title: 'ThermoFusion',
    subtitle: 'AI-Based Thermal Image Super-Resolution',
    shortDescription:
      'Physics-informed thermal super-resolution workflow pairing a PyTorch PhysicsAwareUNet model with a FastAPI inference pipeline and quantitative quality evaluation.',
    detailedDescription:
      'ThermoFusion addresses the resolution bottleneck of thermal infrared imaging by fusing lower-resolution thermal inputs with higher-resolution optical guidance through a PhysicsAwareUNet architecture. A FastAPI and Uvicorn backend loads the trained PyTorch weights, handles multi-band geospatial raster preprocessing with Rasterio and NumPy, runs inference, and outputs enhanced thermal reconstructions alongside quantitative diagnostic metrics.',
    problemStatement:
      'Thermal infrared sensors typically capture imagery at significantly lower spatial resolution than paired optical sensors, limiting fine-grained structural analysis in environmental and industrial monitoring.',
    solution:
      'Integrated a PhysicsAwareUNet super-resolution model behind a structured FastAPI inference endpoint that automates raster normalization, model execution, confidence estimation, and visual output rendering.',
    contribution:
      'Worked on the thermal super-resolution pipeline using PhysicsAwareUNet, implemented and integrated the FastAPI inference endpoint with model loading and raster preprocessing, and built evaluation reporting for PSNR, SSIM, and RMSE with visualization outputs.',
    technicalArchitecture:
      'Optical + Low-Res Thermal Rasters -> Rasterio & NumPy Preprocessing -> PyTorch PhysicsAwareUNet Inference -> FastAPI / Uvicorn Endpoint -> Evaluation (PSNR, SSIM, RMSE) + Confidence & Matplotlib Visualization.',
    techStack: [
      'Python',
      'PyTorch',
      'FastAPI',
      'Uvicorn',
      'NumPy',
      'Rasterio',
      'Matplotlib',
      'scikit-image',
    ],
    features: [
      'PhysicsAwareUNet architecture combining optical detail with thermal measurements',
      'FastAPI & Uvicorn REST inference endpoint with structured model loading',
      'Automated geospatial raster preprocessing via Rasterio and NumPy',
      'Quantitative evaluation suite computing PSNR, SSIM, and RMSE alongside confidence visualizations',
    ],
    challenges: [
      'Aligning spatial resolution scales between optical guidance channels and coarse thermal raster bands',
      'Maintaining clean separation between heavy PyTorch inference routines and responsive FastAPI request handling',
      'Generating interpretable confidence maps and side-by-side visualizations for evaluation review',
    ],
    outcomes: [
      'Delivered an end-to-end local inference workflow covering raster ingestion, super-resolution prediction, and metric reporting (PSNR, SSIM, RMSE).',
    ],
    screenshots: [],
    visualizerType: 'thermofusion',
    githubUrl: 'https://github.com/enkryptia2k26/ThermoFusion',
    liveDemoUrl: 'https://thermofusionsih25.vercel.app/',
    status: 'Completed',
    year: '2025',
    published: true,
    featured: true,
    sortOrder: 0,
  },
  {
    id: 'securevault',
    slug: 'securevault',
    title: 'SecureVault',
    subtitle: 'Blockchain-Based Secure Data Storage',
    shortDescription:
      'Decentralized storage architecture concept combining client-side file encryption, IPFS pinning via Pinata, and content identification on Polygon Amoy.',
    detailedDescription:
      'SecureVault explores how sensitive user files can be stored without relying on a single centralized storage provider. Files are encrypted client-side before upload, distributed across IPFS via Pinata for content-addressed retrieval, and indexed using verifiable content identifiers (CIDs) anchored on the Polygon Amoy test network through Web3.',
    problemStatement:
      'Centralized cloud storage introduces single points of failure and requires users to place unconditional trust in third-party custodians for file integrity and availability.',
    solution:
      'Designed a decentralized storage concept pairing browser-side encryption with IPFS content addressing and Polygon Amoy testnet reference records so stored payloads remain opaque to storage nodes.',
    contribution:
      'Developed the decentralized storage concept uniting client-side encryption, IPFS/Pinata pinning workflows, and Polygon Amoy Web3 content identification, while studying secure file-handling trade-offs.',
    technicalArchitecture:
      'User Document -> Client-Side Encryption -> Pinata / IPFS Distributed Pinning (CID) -> Web3 Provider -> Polygon Amoy Testnet Content Registry.',
    techStack: ['JavaScript', 'Polygon Amoy', 'IPFS', 'Pinata', 'Web3'],
    features: [
      'Client-side encryption prior to distributed network upload',
      'Content-addressed file persistence using IPFS and Pinata',
      'Blockchain-backed CID indexing on the Polygon Amoy testnet',
      'Exploration of decentralized architecture and secure file-handling patterns',
    ],
    challenges: [
      'Coordinating asynchronous IPFS pinning responses with testnet transaction confirmations',
      'Designing safe key-handling concepts without exposing unencrypted payloads to gateways',
      'Balancing metadata minimalism on-chain with practical file retrieval ergonomics',
    ],
    outcomes: [
      'Validated an experimental Web3 and IPFS storage architecture prototype on the Polygon Amoy test network.',
    ],
    screenshots: [],
    visualizerType: 'securevault',
    githubUrl: 'https://github.com/Sahilgiri49/securevalt',
    liveDemoUrl: 'https://securevalt.vercel.app/',
    status: 'Prototype',
    year: '2025',
    published: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'floatchat',
    slug: 'floatchat',
    title: 'FloatChat',
    subtitle: 'AI-Powered ARGO Ocean Data Assistant',
    shortDescription:
      'Conversational oceanographic discovery interface using Gemini API, Argopy, Pandas, and Streamlit to translate plain-language questions into filtered ARGO float visualizations.',
    detailedDescription:
      'FloatChat simplifies exploration of global ARGO profiling float datasets by bridging natural-language prompts with scientific data tooling. Using the Google Gemini API for parameter extraction, Argopy for ocean profile retrieval, Pandas for structured filtering, and Streamlit for interactive plotting, users can inspect temperature and salinity depth profiles without writing boilerplate query scripts.',
    problemStatement:
      'Oceanographic archives such as ARGO float profiles contain rich multidimensional measurements that require domain-specific syntax and filtering scripts before researchers or students can visualize trends.',
    solution:
      'Built a conversational assistant concept that parses user prompts into structured geographic, temporal, and depth parameters, fetches and filters matching ARGO records via Argopy and Pandas, and renders immediate plots in Streamlit.',
    contribution:
      'Developed the conversational discovery interface concept, implemented prompt-to-parameter extraction workflows with the Google Gemini API, and built Pandas data filtering and Streamlit visualization pipelines.',
    technicalArchitecture:
      'Natural-Language Prompt -> Google Gemini API Parameter Extraction -> Argopy Float Fetcher -> Pandas Filtering & Aggregation -> Streamlit Interactive Depth Visualization.',
    techStack: ['Python', 'Streamlit', 'Google Gemini API', 'Argopy', 'Pandas'],
    features: [
      'Natural-language prompt interface for ARGO oceanographic data discovery',
      'Structured parameter extraction (region, depth band, variable) powered by Gemini API',
      'Data retrieval and tabular filtering using Argopy and Pandas',
      'Interactive scientific visualization rendered in Streamlit',
    ],
    challenges: [
      'Mapping ambiguous natural-language geographic and depth queries onto strict Argopy parameter schemas',
      'Handling sparse or delayed ocean float measurements gracefully in tabular pipelines',
      'Keeping interactive Streamlit visualizations responsive during dataset filtering',
    ],
    outcomes: [
      'Demonstrated a working conversational workflow connecting LLM parameter extraction to scientific ARGO datasets.',
    ],
    screenshots: [],
    visualizerType: 'floatchat',
    githubUrl: 'https://github.com/enkryptia2k26/FloatChat-SIH',
    liveDemoUrl: 'https://floatchatsih.onrender.com/',
    status: 'Prototype',
    year: '2025',
    published: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'sar-vision',
    slug: 'sar-vision',
    title: 'SAR-Vision',
    subtitle: 'AI-Based SAR Image Colorization',
    shortDescription:
      'AI-driven image processing workflow exploring Synthetic Aperture Radar (SAR) colorization to make grayscale radar backscatter terrain easier to interpret visually.',
    detailedDescription:
      'Synthetic Aperture Radar penetrates cloud cover and captures Earth surfaces day or night, yet its monochrome speckled imagery is notoriously difficult for non-specialists to interpret. SAR-Vision explores an AI-based colorization workflow in Python that maps radar backscatter structure into visually intuitive colorized representations.',
    problemStatement:
      'Raw grayscale Synthetic Aperture Radar imagery exhibits speckle noise and non-intuitive intensity gradients that hinder quick visual inspection of terrain, water bodies, and urban boundaries.',
    solution:
      'Explored an AI-assisted image processing and colorization pipeline in Python designed to enhance visual clarity and assist human interpretation of SAR scenes.',
    contribution:
      'Researched and experimented with an AI-based SAR image colorization workflow in Python, focusing on preprocessing and side-by-side visual interpretability.',
    technicalArchitecture:
      'Grayscale SAR Input -> Speckle & Intensity Preprocessing -> AI Colorization Workflow (Python) -> Side-by-Side Visual Interpretation Output.',
    techStack: ['Python', 'AI', 'Image Processing'],
    features: [
      'Monochrome-to-color radar terrain interpretation workflow',
      'Structured visual comparison between raw radar backscatter and colorized output',
      'Python-based image preprocessing and inference pipeline exploration',
    ],
    challenges: [
      'Preserving crisp structural terrain boundaries despite inherent radar speckle',
      'Preventing misleading false-color artifacts during visual enhancement',
    ],
    outcomes: [
      'Built an exploratory SAR colorization workflow improving qualitative visual inspection of radar imagery.',
    ],
    screenshots: [],
    visualizerType: 'sar-vision',
    githubUrl: 'https://github.com/Sahilgiri49/SAR-vision',
    liveDemoUrl: 'https://sahilgiri49.github.io/SAR-vision/',
    status: 'Research',
    year: '2025',
    published: true,
    featured: true,
    sortOrder: 3,
  },
];

export const SEED_SKILL_CATEGORIES: SkillCategoryItem[] = [
  {
    id: 'programming-languages',
    name: 'Programming Languages',
    description: 'Core languages used across backend engineering, algorithms, and data pipelines.',
    published: true,
    sortOrder: 0,
  },
  {
    id: 'backend-development',
    name: 'Backend Development',
    description: 'API frameworks, HTTP service architecture, and server-side runtime ecosystems.',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'web-development',
    name: 'Web Development',
    description: 'Frontend foundations and full-stack JavaScript application building blocks.',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'databases',
    name: 'Databases',
    description: 'Relational, document, and cloud-managed data stores.',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'ai-and-data',
    name: 'AI & Data',
    description: 'Machine learning foundations, generative AI tooling, and scientific Python libraries.',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'tools-and-platforms',
    name: 'Tools & Platforms',
    description: 'Version control, operating environments, container fundamentals, and ASGI servers.',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'other-technologies',
    name: 'Other Technologies',
    description: 'Decentralized storage and Web3 protocol fundamentals explored in academic projects.',
    published: true,
    sortOrder: 6,
  },
];

export const SEED_SKILLS: SkillItem[] = [
  // Programming Languages
  { id: 'skill-python', categoryId: 'programming-languages', name: 'Python', proficiencyNote: 'Primary', published: true, sortOrder: 0 },
  { id: 'skill-java', categoryId: 'programming-languages', name: 'Java', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-c', categoryId: 'programming-languages', name: 'C', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-cpp', categoryId: 'programming-languages', name: 'C++', proficiencyNote: '', published: true, sortOrder: 3 },
  { id: 'skill-javascript', categoryId: 'programming-languages', name: 'JavaScript', proficiencyNote: '', published: true, sortOrder: 4 },
  { id: 'skill-sql', categoryId: 'programming-languages', name: 'SQL', proficiencyNote: '', published: true, sortOrder: 5 },

  // Backend Development
  { id: 'skill-flask', categoryId: 'backend-development', name: 'Flask', proficiencyNote: '', published: true, sortOrder: 0 },
  { id: 'skill-fastapi', categoryId: 'backend-development', name: 'FastAPI', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-rest-apis', categoryId: 'backend-development', name: 'REST APIs', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-nodejs', categoryId: 'backend-development', name: 'Node.js', proficiencyNote: '', published: true, sortOrder: 3 },
  { id: 'skill-expressjs', categoryId: 'backend-development', name: 'Express.js', proficiencyNote: '', published: true, sortOrder: 4 },

  // Web Development
  { id: 'skill-html', categoryId: 'web-development', name: 'HTML', proficiencyNote: '', published: true, sortOrder: 0 },
  { id: 'skill-css', categoryId: 'web-development', name: 'CSS', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-reactjs', categoryId: 'web-development', name: 'React.js', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-mern', categoryId: 'web-development', name: 'MERN Stack', proficiencyNote: 'Fundamentals', published: true, sortOrder: 3 },

  // Databases
  { id: 'skill-mongodb', categoryId: 'databases', name: 'MongoDB', proficiencyNote: '', published: true, sortOrder: 0 },
  { id: 'skill-oracle-sql', categoryId: 'databases', name: 'Oracle SQL', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-firebase', categoryId: 'databases', name: 'Firebase', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-astra-db', categoryId: 'databases', name: 'Astra DB', proficiencyNote: '', published: true, sortOrder: 3 },

  // AI & Data
  { id: 'skill-ml', categoryId: 'ai-and-data', name: 'Machine Learning', proficiencyNote: 'Fundamentals', published: true, sortOrder: 0 },
  { id: 'skill-genai', categoryId: 'ai-and-data', name: 'Generative AI', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-gemini-api', categoryId: 'ai-and-data', name: 'Google Gemini API', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-pytorch', categoryId: 'ai-and-data', name: 'PyTorch', proficiencyNote: '', published: true, sortOrder: 3 },
  { id: 'skill-numpy', categoryId: 'ai-and-data', name: 'NumPy', proficiencyNote: '', published: true, sortOrder: 4 },
  { id: 'skill-pandas', categoryId: 'ai-and-data', name: 'Pandas', proficiencyNote: '', published: true, sortOrder: 5 },
  { id: 'skill-matplotlib', categoryId: 'ai-and-data', name: 'Matplotlib', proficiencyNote: '', published: true, sortOrder: 6 },
  { id: 'skill-streamlit', categoryId: 'ai-and-data', name: 'Streamlit', proficiencyNote: '', published: true, sortOrder: 7 },

  // Tools & Platforms
  { id: 'skill-git', categoryId: 'tools-and-platforms', name: 'Git', proficiencyNote: '', published: true, sortOrder: 0 },
  { id: 'skill-github', categoryId: 'tools-and-platforms', name: 'GitHub', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-linux', categoryId: 'tools-and-platforms', name: 'Linux', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-docker', categoryId: 'tools-and-platforms', name: 'Docker', proficiencyNote: 'Fundamentals', published: true, sortOrder: 3 },
  { id: 'skill-uvicorn', categoryId: 'tools-and-platforms', name: 'Uvicorn', proficiencyNote: '', published: true, sortOrder: 4 },

  // Other Technologies
  { id: 'skill-ipfs', categoryId: 'other-technologies', name: 'IPFS', proficiencyNote: '', published: true, sortOrder: 0 },
  { id: 'skill-pinata', categoryId: 'other-technologies', name: 'Pinata', proficiencyNote: '', published: true, sortOrder: 1 },
  { id: 'skill-polygon-amoy', categoryId: 'other-technologies', name: 'Polygon Amoy', proficiencyNote: '', published: true, sortOrder: 2 },
  { id: 'skill-smart-contracts', categoryId: 'other-technologies', name: 'Smart Contracts', proficiencyNote: 'Fundamentals', published: true, sortOrder: 3 },
];

export const SEED_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'gdg-pune-backend',
    role: 'Backend Developer',
    organization: 'Google Developer Groups (GDG), Pune',
    track: 'Technical Experience',
    period: 'Current',
    statusLabel: 'Community Engineering',
    location: 'Pune, Maharashtra',
    responsibilities: [
      'Contribute to backend development activities and collaborative technical work within the GDG Pune community.',
      'Build practical familiarity with Python backend frameworks including Flask and FastAPI alongside REST API design concepts.',
      'Collaborate with peers on technical learning, implementation discussions, and software engineering practices.',
    ],
    imageUrl: 'https://devfest.gdgpune.in/_astro/group-image-2024.pas9ScgU_ZMigQ6.webp',
    imagePosition: 'center 35%',
    referenceUrl: 'https://devfest.gdgpune.in/',
    referenceLabel: 'GDG DevFest Pune',
    published: true,
    featured: true,
    sortOrder: 0,
  },
  {
    id: 'it-networkz-intern',
    role: 'AI and Python Intern',
    organization: 'IT Networkz',
    track: 'Technical Experience',
    period: 'March 2025 – May 2025',
    statusLabel: 'Internship',
    location: 'Nagpur / India',
    responsibilities: [
      'Worked on Python programming and AI-related development tasks throughout the internship.',
      'Applied programming, debugging, and problem-solving skills to technical tasks and structured learning projects.',
      'Gained practical exposure to AI development workflows and disciplined software development practices.',
    ],
    imageUrl: 'https://itnetworkz.com/Assert/images/slider/%5B1%5D.jpg',
    imagePosition: 'center center',
    referenceUrl:
      'https://www.justdial.com/Nagpur/It-networkz-Opposite-Ladies-Police-Training-Ground-Laxmi-Nagar-Nagpur/0712P7158-7158-111112170531-Y6Z4_BZDET',
    referenceLabel: 'IT Networkz Nagpur',
    published: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'launched-global-ambassador',
    role: 'Campus Ambassador',
    organization: 'Launched Global',
    track: 'Community & Leadership',
    period: 'Current',
    statusLabel: 'Campus Leadership',
    location: 'JSPM JSCOE, Pune',
    responsibilities: [
      'Represent Launched Global within the campus community and promote relevant programs and initiatives to students.',
      'Support student awareness and engagement through structured campus outreach and communication.',
      'Strengthen presentation, networking, and communication skills through ongoing ambassador activities.',
    ],
    imageUrl: 'https://jspmjscoe.edu.in/storage/About/Institute.jpg',
    imagePosition: 'center 40%',
    referenceUrl: 'https://jspmjscoe.edu.in/about/institute-at-glance',
    referenceLabel: 'JSPM JSCOE Campus',
    published: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'excriptia-tech-head',
    role: 'Technical Head & Organizer',
    organization: 'Excriptia',
    track: 'Community & Leadership',
    period: 'Event Leadership',
    statusLabel: 'Event Organization',
    location: 'Government Polytechnic, Nagpur',
    responsibilities: [
      'Contributed to the successful organization of Excriptia, coordinating technical events, a Model United Nations (MUN), and a hackathon.',
      'Supported event planning and logistics coordination to help deliver activities for participating students.',
      'Worked closely with the organizing team to support smooth execution and strong participant engagement.',
    ],
    imageUrl: '/assets/aistudio/excriptia-enkryptia-team.jpg',
    imagePosition: 'center 28%',
    referenceUrl: '',
    referenceLabel: '',
    published: true,
    featured: true,
    sortOrder: 3,
  },
];

export const SEED_EDUCATION: EducationItem[] = [
  {
    id: 'btech-computer-engineering',
    institution: "JSPM's Jayawantrao Sawant College of Engineering",
    degree: 'B.Tech in Computer Engineering',
    specialization: 'Computer Engineering · Systems, Backend & Cloud',
    location: 'Hadapsar, Pune, Maharashtra',
    startDate: '2025',
    endDate: 'Expected 2029',
    grade: 'Pursuing',
    description:
      'Undergraduate computer engineering studies focused on software engineering fundamentals, computer systems, backend development, databases, and collaborative technical communities in Pune.',
    logoUrl: '',
    backgroundImageUrl: 'https://jspmjscoe.edu.in/storage/About/Institute.jpg',
    imagePosition: 'center 42%',
    published: true,
    sortOrder: 0,
  },
  {
    id: 'diploma-ai-ml',
    institution: 'Government Polytechnic, Nagpur',
    degree: 'Diploma in Artificial Intelligence and Machine Learning',
    specialization: 'Artificial Intelligence & Machine Learning',
    location: 'Nagpur, Maharashtra',
    startDate: '2022',
    endDate: '2025',
    grade: '92.25%',
    description:
      'Completed technical diploma with distinction (92.25%), building core foundations in Python programming, machine learning fundamentals, data pipelines, and applied software development.',
    logoUrl: '',
    backgroundImageUrl:
      'https://assets.findmycollege.com/FMC_IMAGES/57287/assets/goverment-polytechnic-nagpur-sadar-bazar-nagpur-computer-training-institutes-gq60dp6tff.jpg',
    imagePosition: 'center 45%',
    published: true,
    sortOrder: 1,
  },
];

export const SEED_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'gcloud-arcade-legend',
    title: 'Google Cloud Arcade Legend',
    issuer: 'Google Cloud Skills Boost',
    category: 'Cloud Milestone',
    date: '85 Points',
    description:
      'Achieved Google Cloud Arcade Legend recognition at 85 points through hands-on cloud engineering labs, infrastructure tasks, and skill badge completions.',
    imageUrl:
      'https://media.licdn.com/dms/image/v2/D5622AQFxx4qAjRYVXg/feedshare-shrink_480/B56aCGlXLmHEAg-/0/1788964336668?e=1798675200&v=beta&t=HPCYBKGvOemqjixROEEdoeW_orXqt8QioKOrHPtfpKc',
    pdfUrl: '',
    credentialId: '',
    verificationUrl: '',
    published: true,
    featured: true,
    sortOrder: 0,
  },
  {
    id: 'hackathons-technical-events',
    title: 'Hackathon & Collaborative Technical Events',
    issuer: 'Inter-Collegiate & Developer Communities',
    category: 'Engineering Practice',
    date: 'Ongoing',
    description:
      'Participated in multiple hackathons and collaborative technical events, building applied prototypes across thermal imaging, decentralized storage, and AI data tooling under time-constrained team environments.',
    imageUrl:
      'https://media.licdn.com/dms/image/v2/D4D22AQH1CdPRc2YrMw/feedshare-shrink_800/B4DZUpcgFgHAAg-/0/1740157097180?e=1798675200&v=beta&t=rNiysY5cZqW5-kFerFMRqr-lw21izTrI0i8Q7NJYZHc',
    pdfUrl: '',
    credentialId: '',
    verificationUrl: '',
    published: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'technical-sessions-engagement',
    title: 'Technical Sessions & Interactive Recognition',
    issuer: 'Developer Meetups & Workshops',
    category: 'Technical Engagement',
    date: 'Verified Activity',
    description:
      'Actively attended technical sessions on backend development, AI workflows, and cloud systems, earning session recognition and rewards for answering technical architecture questions.',
    imageUrl: '/assets/aistudio/2026_02_17_11_50_34_IMG_0824_7d1616e4.jpg',
    pdfUrl: '',
    credentialId: '',
    verificationUrl: '',
    published: true,
    featured: false,
    sortOrder: 2,
  },
  {
    id: 'excriptia-campus-leadership',
    title: 'Excriptia Technical Leadership & Launched Global',
    issuer: 'Excriptia & Launched Global',
    category: 'Campus Leadership',
    date: '2025 – Present',
    description:
      'Coordinated technical events, a Model United Nations (MUN), and a hackathon as Technical Head & Organizer for Excriptia, alongside active campus outreach as Campus Ambassador for Launched Global.',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0000_23c2c6c9.jpg',
    pdfUrl: '',
    credentialId: '',
    verificationUrl: '',
    published: true,
    featured: false,
    sortOrder: 3,
  },
];

export const SEED_CERTIFICATES: CertificateItem[] = [];

export const SEED_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    label: 'linkedin.com/in/sahil-g-773989279',
    url: 'https://www.linkedin.com/in/sahil-g-773989279/',
    published: true,
    sortOrder: 0,
  },
  {
    id: 'github',
    platform: 'GitHub',
    label: 'github.com/Sahilgiri49',
    url: 'https://github.com/Sahilgiri49',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'email',
    platform: 'Email',
    label: 'sahilgiri59902@gmail.com',
    url: 'mailto:sahilgiri59902@gmail.com',
    published: true,
    sortOrder: 2,
  },
];

export const SEED_SITE_SETTINGS: SiteSettingsItem = {
  id: 'public',
  siteTitle: 'Sahil Giri',
  metaDescription:
    'Portfolio of Sahil Giri — Computer Engineering student and Software Developer building Python backend systems, AI workflows, and cloud software in Pune, India.',
  canonicalUrl: 'https://sahil-giri.vercel.app',
  contactEnabled: true,
};

export const INITIAL_PORTFOLIO_BUNDLE: PortfolioBundle = {
  profile: SEED_PROFILE,
  projects: SEED_PROJECTS,
  skillCategories: SEED_SKILL_CATEGORIES,
  skills: SEED_SKILLS,
  experiences: SEED_EXPERIENCES,
  education: SEED_EDUCATION,
  achievements: SEED_ACHIEVEMENTS,
  certificates: SEED_CERTIFICATES,
  socialLinks: SEED_SOCIAL_LINKS,
  siteSettings: SEED_SITE_SETTINGS,
  source: 'seed',
};
