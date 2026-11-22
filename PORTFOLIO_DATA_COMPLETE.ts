/**
 * ARYA KULKARNI — 2026 PORTFOLIO MASTER TYPESCRIPT DATASET
 * 
 * Drop this file directly into `src/data/portfolioData.ts` of any
 * Next.js, Vite, or React project. Fully typed with strict interfaces.
 */

export interface Metric {
  label: string;
  value: string;
  detail?: string;
}

export interface FlagshipProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  period: string;
  status: 'Demonstration Ready' | 'Deployed (Production Client)' | 'Deployed (Production)' | 'Prototype' | 'Archived';
  featured: boolean;
  technologies: string[];
  metrics: Metric[];
  architecture: string;
  problem: string;
  solution: string;
  github: string;
  liveDemo: string | null;
}

export interface LabProject {
  id: string;
  title: string;
  category: string;
  status: 'Deployed' | 'Prototype' | 'Completed' | 'Research' | 'Archived';
  technologies: string[];
  description: string;
  github?: string;
  liveDemo?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface EngineeringPrinciple {
  title: string;
  desc: string;
}

export const PERSONAL_INFO = {
  name: 'Arya Kulkarni',
  role: 'AI Automation Engineer & Systems Developer',
  tagline: 'Building intelligent systems that turn complex workflows into working software.',
  subheadline: 'Early-career AI automation engineer and 2026 B.Tech graduate specializing in multi-agent orchestration, computer vision, document-processing pipelines, and full-stack systems.',
  location: 'Pune, India',
  email: 'kulkarniarya37@gmail.com',
  phone: '+91-8421678114',
  github: 'https://github.com/Akgitgo',
  linkedin: 'https://www.linkedin.com/in/arya-kulkarni-ak4321/',
  availability: 'Available for Full-time Roles & High-Impact Contracts',
  status: 'Engineering Active Systems (2026)'
} as const;

export const VERIFIED_METRICS: Metric[] = [
  { label: 'Manual Effort Cut', value: '-70%', detail: 'ApexMedLaw legal-medical timeline extraction' },
  { label: 'Autonomous Agents', value: '6', detail: 'JARVIS multi-agent desktop orchestrator' },
  { label: 'GIS Pincodes Mapped', value: '679', detail: 'Dealership intelligence & spatial normalization' },
  { label: 'Academic Performance', value: '8.4', detail: 'VIIT Pune CGPA (10.0 SGPA Sem 7)' }
];

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'jarvis',
    slug: 'jarvis-ai-workspace',
    title: 'JARVIS – Multimodal AI Workspace',
    tagline: '6-Agent Desktop Orchestrator with Real-Time Gesture Tracking & Voice Control',
    summary: 'Multimodal desktop intelligence platform uniting MediaPipe hand gesture tracking, GPT-4o natural language intent classification, and a 6-agent Paperclip backend with Redis state synchronization.',
    category: 'Agentic AI / Computer Vision / Desktop Systems',
    period: '01/2026 – 04/2026',
    status: 'Demonstration Ready',
    featured: true,
    technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'MediaPipe', 'Redis', 'Socket.IO', 'GPT-4o API', 'Paperclip AI'],
    metrics: [
      { label: 'Manual Desktop Interaction', value: '-70%' },
      { label: 'Task Execution Overhead', value: '-60%' }
    ],
    architecture: 'MediaPipe (21-point 3D landmark mesh @ 60 FPS) -> Socket.IO -> FastAPI Orchestrator -> Redis Pub/Sub -> 6-Agent Pool (CEO, Engineer, Voice Commander, Executor, Researcher, QA) -> System IPC / Obsidian Vault',
    problem: 'Modern desktop knowledge work requires juggling dozens of disparate windows, repetitive mouse navigation, and fragmented context switching.',
    solution: 'Built a zero-friction multimodal workspace where contactless spatial hand gestures trigger rapid workspace navigation, while voice commands dispatch parallelized subtasks across 6 specialized LLM agents.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null
  },
  {
    id: 'apexmedlaw',
    slug: 'apexmedlaw-automation',
    title: 'ApexMedLaw – Legal-Medical Automation',
    tagline: 'AI-Assisted Medical Record Synthesis & Chronological Citation Research',
    summary: 'Full-stack legal-medical analysis platform converting 500+ page unstructured medical records into chronological clinical-legal reports with verifiable page citations.',
    category: 'Applied AI / Document Processing / LegalTech',
    period: '01/2026 – 05/2026',
    status: 'Deployed (Production Client)',
    featured: true,
    technologies: ['React', 'TypeScript', 'Firebase', 'Claude API', 'OpenAI API', 'Python OCR', 'FastAPI'],
    metrics: [
      { label: 'Case Preparation Time', value: '-70%' },
      { label: 'Citation Traceability', value: '100%' }
    ],
    architecture: 'Multi-page PDF Ingestion -> PyMuPDF OCR & LayoutLM chunking -> Claude Sonnet clinical entity extraction -> Firebase Firestore state -> React Legal Timeline UI with bidirectional page-level citation anchors',
    problem: 'Attorneys and clinical reviewers spend 30-40 hours manually reviewing dense medical records to build cross-referenced chronologies for litigation.',
    solution: 'Engineered a deterministic RAG and LLM pipeline that extracts clinical incidents, standardizes medical terminology, and builds verifiable chronological briefs with instant provenance.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null
  },
  {
    id: 'epicleads',
    slug: 'epic-leads-crm',
    title: 'Epic Leads Enterprise CRM',
    tagline: 'Production-Grade Lead Intelligence, OCR Document Processing & Attribution Engine',
    summary: 'Enterprise sales automation suite serving automotive and commercial clients with OCR document verification, multi-channel lead attribution, and automated follow-up dispatching.',
    category: 'Enterprise Full-Stack / Workflow Automation',
    period: '08/2025 – 11/2025',
    status: 'Deployed (Production)',
    featured: true,
    technologies: ['Python', 'Flask', 'React', 'PostgreSQL', 'Tesseract OCR', 'Celery', 'Redis', 'REST APIs'],
    metrics: [
      { label: 'Manual Operational Work', value: '-90%' },
      { label: 'Revenue Tracking Efficiency', value: '+35%' }
    ],
    architecture: 'React Client -> Flask REST API -> Celery Asynchronous Task Workers -> PostgreSQL (Relational Lead Schemas) -> OCR Document Parsing Engine -> Webhook & SMS/Email Dispatchers',
    problem: 'High-volume dealerships were losing 20-30% of warm leads due to disconnected lead entry points and manual spreadsheet tracking.',
    solution: 'Developed a centralized CRM with automated document parsing, sub-second lead assignment, real-time conversion dashboards, and multi-channel marketing attribution.',
    github: 'https://github.com/Akgitgo',
    liveDemo: 'https://chennai.epicleads.in/'
  },
  {
    id: 'nexusglass',
    slug: 'nexus-glass',
    title: 'Nexus Glass – Spatial Computing HUD',
    tagline: 'Contactless Computer Vision Interface & Obsidian Knowledge Graph Controller',
    summary: 'Experimental human-computer interface exploring spatial hand tracking as a primary input controller for digital knowledge graphs and complex desktop applications.',
    category: 'Computer Vision / Spatial Computing / HCI',
    period: '02/2026 – 04/2026',
    status: 'Demonstration Ready',
    featured: true,
    technologies: ['MediaPipe', 'React', 'TypeScript', 'Python', 'WebSocket (ws://localhost:8765)', 'Canvas API'],
    metrics: [
      { label: 'Tracking Frame Rate', value: '60 FPS' },
      { label: 'Gesture Recognition Latency', value: '<20ms' }
    ],
    architecture: 'HD Webcam Stream -> Client MediaPipe WASM -> 21 Landmark Vectorization -> Native WebSocket (8765) -> Python Event Controller -> Obsidian Graph Canvas Pan/Zoom/Select',
    problem: 'Standard mice and trackpads limit spatial exploration when navigating vast, multi-dimensional knowledge bases like Obsidian graph views.',
    solution: 'Built a low-latency spatial HUD that transforms natural hand gestures (pinch to zoom, planar glide, fist lock) into real-time canvas transformations.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null
  }
];

export const LAB_PROJECTS: LabProject[] = [
  {
    id: 'mccia-finance',
    title: 'TDS & Tally Reconciliation Engine',
    category: 'Automation / Enterprise',
    status: 'Deployed',
    technologies: ['Python', 'FastAPI', 'Pandas', 'Tally XML', 'React'],
    description: 'Automated financial reconciliation platform cross-referencing multi-thousand row Tally ERP ledgers against government 26AS TDS tax records.'
  },
  {
    id: 'nlc-case-manager',
    title: 'NLC Case Manager',
    category: 'Full-Stack / LegalTech',
    status: 'Deployed',
    technologies: ['React', 'TypeScript', 'Firebase', 'REST APIs'],
    description: 'Secure multi-tenant case-tracking portal for Neurology Law Consulting supporting document uploads, client timelines, and case status tracking.'
  },
  {
    id: 'ev-selector',
    title: 'EV Selector & Fleet Modeling',
    category: 'Full-Stack / Mobility',
    status: 'Prototype',
    technologies: ['Flutter', 'Supabase', 'PostgreSQL', 'Dart'],
    description: 'Interactive electric vehicle exploration engine calculating real-world battery range degradation, charging velocity, and total cost of ownership.'
  },
  {
    id: 'dealership-gis',
    title: 'Hyderabad Dealership GIS Mapping',
    category: 'Geospatial Data / Python',
    status: 'Completed',
    technologies: ['Python', 'Flask', 'GeoPandas', 'Folium', 'GIS'],
    description: 'Geospatial analytics pipeline mapping and deduplicating 679 dealership pincodes to identify territorial sales cannibalization and coverage gaps.'
  },
  {
    id: 'parivahan-scraper',
    title: 'Parivahan Vehicle Registry Extractor',
    category: 'Python Automation',
    status: 'Completed',
    technologies: ['Python', 'Playwright', 'Selenium', 'Pandas'],
    description: 'High-resilience browser automation pipeline extracting verified vehicle registration records with dynamic session token rotation and rate-limiting.'
  },
  {
    id: 'compressor-optimization',
    title: 'Air Compressor Energy Optimization',
    category: 'Engineering Analysis',
    status: 'Completed',
    technologies: ['Python', 'MATLAB', 'Thermodynamics'],
    description: 'Thermodynamic energy audit and mathematical simulation identifying pressure drop inefficiencies in multi-stage industrial air compressors.'
  },
  {
    id: 'vsg-simulation',
    title: 'MATLAB Virtual Synchronous Generator (VSG)',
    category: 'Electrical Simulation',
    status: 'Completed',
    technologies: ['MATLAB', 'Simulink', 'Control Systems'],
    description: 'Control systems simulation modeling virtual inertia and frequency damping algorithms in inverter-based renewable microgrids.'
  },
  {
    id: 'stm8-multimeter',
    title: 'STM8 Precision Voltmeter & Ammeter',
    category: 'Embedded Systems',
    status: 'Completed',
    technologies: ['STM8 Microcontroller', 'C', 'Analog Circuitry'],
    description: 'Hardware instrument featuring dedicated operational amplifier signal conditioning, continuous ADC sampling, and dual 7-segment digital readouts.'
  },
  {
    id: 'dispatch-predictor',
    title: 'Logistics Dispatch Time Predictor',
    category: 'Machine Learning',
    status: 'Completed',
    technologies: ['Python', 'TensorFlow', 'Keras', 'Scikit-Learn'],
    description: 'Feedforward neural network predicting delivery dispatch windows based on weather conditions, traffic telemetry, and order volume profiles.'
  },
  {
    id: 'car-sales-analytics',
    title: 'Automotive Retail Intelligence Dashboard',
    category: 'Data Analytics',
    status: 'Completed',
    technologies: ['IBM Cognos Analytics', 'SQL', 'Excel'],
    description: 'Multi-dimensional business intelligence suite analyzing sales margins, financing attachment rates, and inventory velocity.'
  },
  {
    id: 'binance-quant',
    title: 'Binance WebSocket Tick Ingestion Engine',
    category: 'Streaming Systems',
    status: 'Completed',
    technologies: ['Python', 'WebSockets', 'asyncio', 'SQLite'],
    description: 'High-throughput financial pipeline consuming sub-millisecond crypto orderbook tick feeds and computing rolling VWAP metrics.'
  },
  {
    id: 'coroutines-research',
    title: 'Kotlin Coroutines Energy Profiling',
    category: 'Systems Research',
    status: 'Completed',
    technologies: ['Kotlin', 'Android Profiler', 'Async Benchmarks'],
    description: 'Empirical systems benchmark analyzing CPU wake-lock overhead and battery consumption disparities between OS threads and coroutines.'
  }
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    role: 'Fellow',
    company: 'Mahratta Chamber of Commerce, Industries and Agriculture (MCCIA)',
    location: 'Pune, India (On-site)',
    period: '07/2026 – Present',
    bullets: [
      'Architect and deploy Python automation solutions and internal web applications supporting operational workflows across MSME advisory boards.',
      'Engineered full-stack TDS and Tally ERP financial reconciliation platform, cross-referencing multi-thousand ledger records to eliminate manual human accounting audit cycles.',
      'Implemented secure RAG knowledge-retrieval chatbot on dedicated remote servers, enabling rapid natural language querying across organizational policy and trade archives.'
    ]
  },
  {
    role: 'AI & Automation Engineer',
    company: 'Neurology Legal Consulting INC',
    location: 'Remote (USA)',
    period: '01/2026 – 05/2026',
    bullets: [
      'Engineered AI-enabled legal-medical automation platform using React, TypeScript, Firebase, and Claude API to streamline case-preparation pipelines.',
      'Constructed automated document-analysis pipelines converting 500+ page medical records into structured chronological summaries with verifiable page citations.',
      'Reduced manual case review duration by 70%, establishing source-traceable clinical report generation workflows for trial attorneys.'
    ]
  },
  {
    role: 'Business & Web Development Intern',
    company: 'WEBFUDGE',
    location: 'Pune, India (Remote)',
    period: '10/2025 – 01/2026',
    bullets: [
      'Developed custom CRM modules, lead-routing workflows, and executive analytics dashboards using Flask backend architectures.',
      'Collaborated with business stakeholders to translate operational bottlenecks into automated software solutions, improving client lead handling efficiency by 35%.',
      'Conducted end-to-end QA validation, unit testing, and continuous feedback integration across production client deployments.'
    ]
  },
  {
    role: 'Web Development Intern',
    company: 'RAAM AUTOBAHN INDIA PVT LTD (Mercedes-Benz Dealerships)',
    location: 'Hyderabad, India (On-site)',
    period: '06/2025 – 10/2025',
    bullets: [
      'Maintained and enhanced 5+ Mercedes-Benz dealership websites supporting nationwide digital acquisition campaigns.',
      'Integrated dealership CRM endpoints and marketing analytics pipelines, strengthening multi-touch lead attribution and customer journey visibility.',
      'Normalized and mapped 679 dealership pincodes across Hyderabad to improve regional lead routing accuracy.'
    ]
  }
];

export const EDUCATION_DATA = {
  institution: 'Vishwakarma Institute of Information Technology (VIIT)',
  location: 'Pune, India',
  degree: 'B.Tech in Electronics and Telecommunication Engineering',
  period: '11/2022 – 06/2026',
  metrics: 'CGPA: 8.4 / 10.0 | Sem 7 SGPA: 10.0',
  highlights: 'Focus on Embedded Systems, Signal Processing, Computer Networks, and Machine Learning. Active leader in EDC VIIT (Entrepreneurship Cell) and TEDxVIIT.'
};

export const CERTIFICATIONS: Certification[] = [
  { name: 'Claude Code in Action', issuer: 'Anthropic', date: 'March 2026' },
  { name: 'Data Analyst Professional Specialization', issuer: 'IBM', date: 'April 2025' },
  { name: 'Fundamentals of Deep Learning', issuer: 'NVIDIA', date: 'August 2024' },
  { name: 'AI / ML Prime Specialization', issuer: 'Apna College', date: '2024' }
];

export const SKILLS_DATA = {
  languages: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'HTML/CSS', 'C++', 'Dart'],
  aiAndAgents: ['Agentic Orchestration', 'RAG Systems', 'Claude API', 'GPT-4o API', 'LangChain', 'LangGraph', 'MediaPipe Vision', 'OCR / PyMuPDF', 'Prompt Engineering'],
  backendAndWeb: ['FastAPI', 'Flask', 'React', 'Next.js', 'Vite', 'Node.js', 'REST APIs', 'WebSockets / Socket.IO'],
  databasesAndCloud: ['PostgreSQL', 'Firebase / Firestore', 'Supabase', 'Redis', 'Vercel', 'Render', 'Docker', 'AWS / GCP'],
  dataAndTools: ['Pandas', 'NumPy', 'Postman', 'Git / GitHub', 'Playwright', 'Selenium', 'Power BI', 'IBM Cognos'],
  hardwareAndEmbedded: ['STM8 / STM32', 'ESP32', 'Arduino', 'MATLAB / Simulink', 'Signal Processing']
};

export const ENGINEERING_PRINCIPLES: EngineeringPrinciple[] = [
  { title: 'Ship Working Systems', desc: 'No demo-ware that fails in production. Code is only valuable when deployed, tested, and handling real data.' },
  { title: 'Measure Real Impact', desc: 'Every engineering decision must correlate with human or business outcomes: hours saved, latency shaved, errors cut.' },
  { title: 'Multimodal & Agentic', desc: 'Next-generation software blends voice, vision, spatial gestures, and autonomous reasoning into seamless interfaces.' },
  { title: 'Maintain System Integrity', desc: 'Clean architecture, typed contracts, defensive error handling, and zero bloated dependencies.' }
];
