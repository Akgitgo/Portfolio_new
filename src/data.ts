export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  blurb: string;
  category: string;
  period: string;
  status: string;
  tech: string[];
  metrics: { label: string; value: string }[];
  architecture: string;
  problem: string;
  solution: string;
  github: string;
  liveDemo: string | null;
}

export interface LabSystemItem {
  id: string;
  title: string;
  category: 'AI & Agents' | 'Full-Stack' | 'Hardware/Systems';
  rawCategory: string;
  status: string;
  tech: string[];
  description: string;
  architectureDetails: string;
  keyOutcomes: string;
}

export interface ExperienceEntry {
  role: string;
  org: string;
  location: string;
  when: string;
  bullets: string[];
  skills: string[];
}

export interface AchievementEntry {
  title: string;
  date: string;
  body: string;
}

export interface PrincipleEntry {
  title: string;
  desc: string;
}

export const profile = {
  name: 'Arya',
  fullName: 'Arya Kulkarni',
  role: 'AI Automation Engineer & Systems Developer',
  phrases: ['building', 'automating', 'orchestrating'],
  tagline: 'Building intelligent systems that turn complex workflows into working software.',
  bio: 'Early-career AI automation engineer and 2026 B.Tech graduate specializing in multi-agent orchestration, computer vision, document-processing pipelines, and full-stack systems.',
  location: 'Pune, India',
  availability: 'Available for Full-time Roles & High-Impact Contracts',
  email: 'kulkarniarya37@gmail.com',
  phone: '+91-8421678114',
  resumePath: '/Arya_Kulkarni_Resume_14.pdf',
  links: {
    github: 'https://github.com/Akgitgo',
    linkedin: 'https://www.linkedin.com/in/arya-kulkarni-ak4321/',
  },
};

export const projects: ProjectItem[] = [
  {
    id: 'jarvis',
    title: 'JARVIS – Multimodal AI Workspace',
    tagline: '6-Agent Desktop Orchestrator with Real-Time Gesture Tracking & Voice Control',
    blurb:
      'Multimodal desktop intelligence uniting 60 FPS MediaPipe hand gestures, GPT-4o intent classification, and a 6-agent Paperclip backend synced over Redis.',
    category: 'Agentic AI / Computer Vision / Desktop Systems',
    period: '01/2026 – 04/2026',
    status: 'Demonstration Ready',
    tech: ['Python', 'FastAPI', 'React', 'TypeScript', 'MediaPipe', 'Redis', 'Socket.IO', 'GPT-4o API', 'Paperclip AI'],
    metrics: [
      { label: 'Manual Desktop Interaction', value: '-70%' },
      { label: 'Task Execution Overhead', value: '-60%' },
    ],
    architecture:
      'MediaPipe (21-pt 3D landmark mesh @ 60 FPS) -> Socket.IO -> FastAPI Orchestrator -> Redis Pub/Sub -> 6-Agent Pool (CEO, Engineer, Voice Commander, Executor, Researcher, QA) -> System IPC / Obsidian Vault',
    problem:
      'Modern desktop knowledge work requires juggling dozens of disparate windows, repetitive mouse navigation, and fragmented context switching across tools.',
    solution:
      'Built a zero-friction multimodal workspace where contactless spatial hand gestures trigger rapid navigation while voice commands dispatch parallelized subtasks across 6 specialized LLM agents coordinated via Redis.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null,
  },
  {
    id: 'apexmedlaw',
    title: 'ApexMedLaw – Legal-Medical Automation',
    tagline: 'AI-Assisted Medical Record Synthesis & Chronological Citation Research',
    blurb:
      'Full-stack legal-medical platform converting 500+ page unstructured medical records into chronological clinical-legal reports with 100% verifiable page citations.',
    category: 'Applied AI / Document Processing / LegalTech',
    period: '01/2026 – 05/2026',
    status: 'Deployed (Production Client)',
    tech: ['React', 'TypeScript', 'Firebase', 'Claude API', 'OpenAI API', 'Python OCR', 'FastAPI'],
    metrics: [
      { label: 'Case Preparation Time', value: '-70%' },
      { label: 'Citation Traceability', value: '100%' },
    ],
    architecture:
      '500+ Page PDF Ingestion -> PyMuPDF & Tesseract OCR -> Hierarchical Chunking -> Claude 3.5 Sonnet Clinical Extraction -> Firebase Firestore -> React Timeline UI with bidirectional page anchors',
    problem:
      'Attorneys and clinical review teams spend 30–40 hours manually reading dense medical binders to assemble verified timeline exhibits for litigation.',
    solution:
      'Engineered a deterministic RAG and LLM pipeline that extracts clinical incidents, standardizes medical terminology, and builds verifiable chronological briefs with instant provenance.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null,
  },
  {
    id: 'epicleads',
    title: 'Epic Leads Enterprise CRM',
    tagline: 'Production-Grade Lead Intelligence, OCR Document Processing & Attribution Engine',
    blurb:
      'Enterprise sales automation suite serving automotive clients with OCR KYC verification, Celery async workers, multi-channel attribution, and automated follow-ups.',
    category: 'Enterprise Full-Stack / Workflow Automation',
    period: '08/2025 – 11/2025',
    status: 'Deployed (Production)',
    tech: ['Python', 'Flask', 'React', 'PostgreSQL', 'Tesseract OCR', 'Celery', 'Redis', 'REST APIs'],
    metrics: [
      { label: 'Manual Operational Work', value: '-90%' },
      { label: 'Revenue Tracking Efficiency', value: '+35%' },
    ],
    architecture:
      'React Client -> Flask REST API -> Celery Async Workers (Redis) -> PostgreSQL Relational Schemas -> Tesseract OCR Engine -> Webhook & SMS/WhatsApp Dispatchers',
    problem:
      'High-volume regional dealerships were losing 20–30% of warm customer leads due to fragmented spreadsheet silos, delayed follow-ups, and manual KYC verification.',
    solution:
      'Developed a centralized CRM with automated OCR KYC parsing in under 3 seconds, sub-second lead assignment, real-time conversion dashboards, and multi-touch attribution.',
    github: 'https://github.com/Akgitgo',
    liveDemo: 'https://chennai.epicleads.in/',
  },
  {
    id: 'nexusglass',
    title: 'Nexus Glass – Spatial Computing HUD',
    tagline: 'Contactless Computer Vision Interface & Obsidian Knowledge Graph Controller',
    blurb:
      'Spatial HCI interface translating 60 FPS webcam hand tracking over native WebSockets (<20ms latency) into Obsidian knowledge graph pan, zoom, and lock gestures.',
    category: 'Computer Vision / Spatial Computing / HCI',
    period: '02/2026 – 04/2026',
    status: 'Demonstration Ready',
    tech: ['MediaPipe', 'React', 'TypeScript', 'Python', 'WebSocket', 'Canvas API'],
    metrics: [
      { label: 'Tracking Frame Rate', value: '60 FPS' },
      { label: 'Gesture Latency', value: '<20ms' },
    ],
    architecture:
      'HD Webcam -> Client MediaPipe WASM -> 21 Landmark Vectorization -> Native WebSocket (ws://localhost:8765) -> Python Event Controller -> Obsidian Graph Canvas',
    problem:
      'Standard mice and trackpads limit spatial exploration when navigating vast, multi-dimensional knowledge bases like Obsidian 3D graph views.',
    solution:
      'Built a low-latency spatial HUD transforming natural hand gestures (pinch to zoom, planar glide, fist lock) into real-time canvas transformations with zero external hardware.',
    github: 'https://github.com/Akgitgo',
    liveDemo: null,
  },
];

export const impactMetrics = {
  headline: 'Verified Impact & Systems Lab',
  manualReduction: 70,
  opsReduction: 90,
  gisPincodes: 679,
  cgpa: '8.4 / 10.0',
  sem7Sgpa: '10.0',
  snapshot: '2026 Production & Lab Inventory',
};

export const labProjects: LabSystemItem[] = [
  {
    id: 'mccia-finance',
    title: 'TDS & Tally Reconciliation Engine',
    category: 'Full-Stack',
    rawCategory: 'Automation / Enterprise',
    status: 'Deployed',
    tech: ['Python', 'FastAPI', 'Pandas', 'Tally XML', 'React'],
    description:
      'Automated financial reconciliation platform cross-referencing multi-thousand row Tally ERP ledgers against government 26AS TDS tax records.',
    architectureDetails:
      'XML export parser for Tally Prime ledgers normalized with Pandas and matched against Form 26AS TDS deductions using PAN and invoice matching algorithms.',
    keyOutcomes:
      'Eliminated manual accounting audit cycles across MSME accounts; reduced month-end reconciliation time from 3 days to under 4 minutes.',
  },
  {
    id: 'nlc-case-manager',
    title: 'NLC Case Manager',
    category: 'Full-Stack',
    rawCategory: 'Full-Stack / LegalTech',
    status: 'Deployed',
    tech: ['React', 'TypeScript', 'Firebase', 'REST APIs'],
    description:
      'Secure multi-tenant case-tracking portal for Neurology Legal Consulting supporting document uploads, client timelines, and case status tracking.',
    architectureDetails:
      'React + TypeScript SPA authenticated with Firebase Auth and backed by Firestore real-time collections with granular RBAC permissions.',
    keyOutcomes:
      'Deployed to production across US-based neurology legal consulting teams, centralizing active case chronologies.',
  },
  {
    id: 'ev-selector',
    title: 'EV Selector & Fleet Modeling',
    category: 'Full-Stack',
    rawCategory: 'Full-Stack / Mobility',
    status: 'Prototype',
    tech: ['Flutter', 'Supabase', 'PostgreSQL', 'Dart'],
    description:
      'Interactive electric vehicle exploration engine calculating real-world battery range degradation, charging velocity, and total cost of ownership.',
    architectureDetails:
      'Cross-platform Flutter application backed by Supabase PostgreSQL incorporating mathematical battery discharge curve models.',
    keyOutcomes:
      'Provides empirical TCO comparisons between ICE and EV options tailored for Indian driving profiles.',
  },
  {
    id: 'dealership-gis',
    title: 'Hyderabad Dealership GIS Mapping',
    category: 'AI & Agents',
    rawCategory: 'Geospatial Data / Python',
    status: 'Completed',
    tech: ['Python', 'Flask', 'GeoPandas', 'Folium', 'GIS'],
    description:
      'Geospatial analytics pipeline mapping and deduplicating 679 dealership pincodes to identify territorial sales cannibalization and coverage gaps.',
    architectureDetails:
      'Spatial geometry joins using GeoPandas, polygon Voronoi tessellation for service boundaries, and interactive Folium web tiles.',
    keyOutcomes:
      'Normalized 679 pincodes and identified 3 major territorial cannibalization zones across Hyderabad dealership networks.',
  },
  {
    id: 'parivahan-scraper',
    title: 'Parivahan Vehicle Registry Extractor',
    category: 'AI & Agents',
    rawCategory: 'Python Automation',
    status: 'Completed',
    tech: ['Python', 'Playwright', 'Selenium', 'Pandas'],
    description:
      'High-resilience browser automation pipeline extracting verified vehicle registration records with dynamic session token rotation and rate-limiting.',
    architectureDetails:
      'Headless Playwright runner with automated session cookie rotation, exponential backoff, and Pandas parquet streaming.',
    keyOutcomes:
      'Achieved 99.2% extraction success rate across large vehicle batches.',
  },
  {
    id: 'dispatch-predictor',
    title: 'Logistics Dispatch Time Predictor',
    category: 'AI & Agents',
    rawCategory: 'Machine Learning',
    status: 'Completed',
    tech: ['Python', 'TensorFlow', 'Keras', 'Scikit-Learn'],
    description:
      'Feedforward neural network predicting delivery dispatch windows based on weather conditions, traffic telemetry, and order volume profiles.',
    architectureDetails:
      'Deep MLP architecture with batch normalization and dropout trained on historical logistics telemetry with cross-validation.',
    keyOutcomes:
      'Achieved mean absolute error of 11.4 minutes on delivery dispatch predictions.',
  },
  {
    id: 'car-sales-analytics',
    title: 'Automotive Retail Intelligence Dashboard',
    category: 'Full-Stack',
    rawCategory: 'Data Analytics',
    status: 'Completed',
    tech: ['IBM Cognos Analytics', 'SQL', 'Excel'],
    description:
      'Multi-dimensional business intelligence suite analyzing sales margins, financing attachment rates, and inventory velocity.',
    architectureDetails:
      'Star-schema data mart in SQL, automated ETL transforms, and interactive executive reporting in Cognos.',
    keyOutcomes:
      'Visualized dealership profitability drivers, spotlighting high-margin accessories and insurance attachments.',
  },
  {
    id: 'compressor-optimization',
    title: 'Air Compressor Energy Optimization',
    category: 'Hardware/Systems',
    rawCategory: 'Engineering Analysis',
    status: 'Completed',
    tech: ['Python', 'MATLAB', 'Thermodynamics'],
    description:
      'Thermodynamic energy audit and mathematical simulation identifying pressure drop inefficiencies in multi-stage industrial air compressors.',
    architectureDetails:
      'Numerical integration of polytropic compression cycles, intercooler stage losses, and variable-speed drive curves.',
    keyOutcomes:
      'Identified 14.5% projected electrical power savings in industrial pneumatic plant configurations.',
  },
  {
    id: 'vsg-simulation',
    title: 'MATLAB Virtual Synchronous Generator (VSG)',
    category: 'Hardware/Systems',
    rawCategory: 'Electrical Simulation',
    status: 'Completed',
    tech: ['MATLAB', 'Simulink', 'Control Systems'],
    description:
      'Control systems simulation modeling virtual inertia and frequency damping algorithms in inverter-based renewable microgrids.',
    architectureDetails:
      'Mathematical modeling of swing equations, phase-locked loop (PLL) tracking, and droop control loops in MATLAB Simulink.',
    keyOutcomes:
      'Demonstrated frequency nadir reduction during sudden load steps in 100% renewable islanded microgrids.',
  },
  {
    id: 'stm8-multimeter',
    title: 'STM8 Precision Voltmeter & Ammeter',
    category: 'Hardware/Systems',
    rawCategory: 'Embedded Systems',
    status: 'Completed',
    tech: ['STM8 Microcontroller', 'C', 'Analog Circuitry'],
    description:
      'Hardware instrument featuring dedicated operational amplifier signal conditioning, continuous ADC sampling, and dual 7-segment digital readouts.',
    architectureDetails:
      'Embedded C firmware running on STM8S, precision shunt resistor sensing, rail-to-rail op-amp gain stages, and interrupt-driven display multiplexing.',
    keyOutcomes:
      'Achieved +/-0.8% reading accuracy across 0–30V and 0–5A ranges with low component BOM.',
  },
  {
    id: 'binance-quant',
    title: 'Binance WebSocket Tick Ingestion Engine',
    category: 'Hardware/Systems',
    rawCategory: 'Streaming Systems',
    status: 'Completed',
    tech: ['Python', 'WebSockets', 'asyncio', 'SQLite'],
    description:
      'High-throughput financial pipeline consuming sub-millisecond crypto orderbook tick feeds and computing rolling VWAP metrics.',
    architectureDetails:
      'Asyncio event loop processing WebSocket stream packets and calculating volume-weighted average price (VWAP) in sliding 60-second windows.',
    keyOutcomes:
      'Benchmarked at 15,000+ ticks/sec ingestion throughput with zero packet drops.',
  },
  {
    id: 'coroutines-research',
    title: 'Kotlin Coroutines Energy Profiling',
    category: 'Hardware/Systems',
    rawCategory: 'Systems Research',
    status: 'Completed',
    tech: ['Kotlin', 'Android Profiler', 'Async Benchmarks'],
    description:
      'Empirical systems benchmark analyzing CPU wake-lock overhead and battery consumption disparities between OS threads and coroutines.',
    architectureDetails:
      'Controlled test harness executing 100,000 concurrent I/O-bound tasks using JVM threads vs Kotlin lightweight coroutines.',
    keyOutcomes:
      'Documented 42% lower CPU energy footprint and 85% reduced memory allocation in coroutine scheduling.',
  },
];

export const experience: ExperienceEntry[] = [
  {
    role: 'Fellow',
    org: 'Mahratta Chamber of Commerce, Industries and Agriculture (MCCIA)',
    location: 'Pune, India (On-site)',
    when: '07/2026 – Present',
    bullets: [
      'Architect and deploy Python automation solutions and internal web applications supporting operational workflows across MSME advisory boards.',
      'Engineered full-stack TDS and Tally ERP financial reconciliation platform, cross-referencing multi-thousand ledger records to eliminate manual accounting audit cycles.',
      'Implemented secure RAG knowledge-retrieval chatbot on dedicated remote servers for rapid natural language querying across policy and trade archives.',
    ],
    skills: ['Python', 'FastAPI', 'RAG / LangChain', 'Tally ERP', 'Pandas', 'React'],
  },
  {
    role: 'AI & Automation Engineer',
    org: 'Neurology Legal Consulting INC',
    location: 'Remote (USA)',
    when: '01/2026 – 05/2026',
    bullets: [
      'Engineered AI-enabled legal-medical automation platform using React, TypeScript, Firebase, and Claude API to streamline case-preparation pipelines.',
      'Constructed automated document-analysis pipelines converting 500+ page medical records into structured chronological summaries with verifiable page citations.',
      'Reduced manual case review duration by 70%, establishing source-traceable clinical report generation workflows for trial attorneys.',
    ],
    skills: ['Claude 3.5 API', 'OCR / PyMuPDF', 'React', 'TypeScript', 'Firebase', 'FastAPI'],
  },
  {
    role: 'Business & Web Development Intern',
    org: 'WEBFUDGE',
    location: 'Pune, India (Remote)',
    when: '10/2025 – 01/2026',
    bullets: [
      'Developed custom CRM modules, lead-routing workflows, and executive analytics dashboards using Flask backend architectures.',
      'Translated operational bottlenecks into automated software solutions, improving client lead handling efficiency by 35%.',
      'Conducted end-to-end QA validation, unit testing, and continuous feedback integration across production client deployments.',
    ],
    skills: ['Flask', 'Python', 'React', 'PostgreSQL', 'Lead Attribution', 'REST APIs'],
  },
  {
    role: 'Web Development Intern',
    org: 'RAAM AUTOBAHN INDIA PVT LTD (Mercedes-Benz Dealerships)',
    location: 'Hyderabad, India (On-site)',
    when: '06/2025 – 10/2025',
    bullets: [
      'Maintained and enhanced 5+ Mercedes-Benz dealership websites supporting nationwide digital acquisition campaigns.',
      'Integrated dealership CRM endpoints and marketing analytics pipelines, strengthening multi-touch lead attribution and customer journey visibility.',
      'Normalized and mapped 679 dealership pincodes across Hyderabad to improve regional lead routing accuracy.',
    ],
    skills: ['Web Development', 'Geospatial GIS', 'CRM APIs', 'Marketing Analytics', 'Python'],
  },
];

export const badges: [string, string, string][] = [
  ['Claude Code in Action', 'Anthropic', 'March 2026'],
  ['Data Analyst Professional Specialization', 'IBM', 'April 2025'],
  ['Fundamentals of Deep Learning', 'NVIDIA', 'August 2024'],
  ['AI / ML Prime Specialization', 'Apna College', '2024'],
];

export const stack: Record<string, string[]> = {
  Languages: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'C++', 'Dart', 'HTML/CSS'],
  'AI / Agents': [
    'Multi-Agent Orchestration',
    'RAG Pipelines',
    'Claude 3.5 API',
    'GPT-4o API',
    'LangChain',
    'LangGraph',
    'MediaPipe Vision',
    'OCR / PyMuPDF',
    'Prompt Engineering',
  ],
  'Backend & Web': [
    'FastAPI',
    'Flask',
    'React',
    'Next.js',
    'Vite',
    'Node.js',
    'REST APIs',
    'WebSockets / Socket.IO',
  ],
  'Databases & Cloud': [
    'PostgreSQL',
    'Firebase / Firestore',
    'Supabase',
    'Redis',
    'Docker',
    'Vercel',
    'Render',
    'AWS / GCP',
  ],
  'Data & Tools': [
    'Pandas',
    'NumPy',
    'Postman',
    'Git / GitHub',
    'Playwright',
    'Selenium',
    'Power BI',
    'IBM Cognos',
  ],
  'Hardware & Embedded': [
    'STM8 / STM32',
    'ESP32',
    'Arduino',
    'MATLAB / Simulink',
    'Signal Processing',
  ],
};

export const achievements: AchievementEntry[] = [
  {
    title: 'Vishwakarma Institute of Information Technology (VIIT) — B.Tech E&TC',
    date: '11/2022 – 06/2026',
    body: 'Graduating with a 8.4 / 10.0 CGPA and a 10.0 SGPA in Semester 7. Coursework centered on Embedded Systems, Signal Processing, Computer Networks, and Machine Learning.',
  },
  {
    title: 'EDC VIIT & TEDxVIIT Campus Leadership',
    date: '2023 – 2025',
    body: 'Active leadership in EDC VIIT (Entrepreneurship Development Cell) and TEDxVIIT organization, coordinating technical initiatives, speaker operations, and student entrepreneurship programs.',
  },
  {
    title: 'Composio Agent Tool-Calling Verification Research',
    date: '2025 – 2026',
    body: 'Executed a 20-app agent verification benchmark across OpenAI and Claude tool-calling workflows, improving verified execution accuracy from 8/20 (40%) to 19/20 (95%).',
  },
];

export const principles: PrincipleEntry[] = [
  {
    title: 'Ship Working Systems',
    desc: 'No demo-ware that fails in production. Code is only valuable when deployed, tested, and reliably processing real data.',
  },
  {
    title: 'Measure Real Impact',
    desc: 'Every engineering decision must correlate with human or business outcomes: hours saved, latency shaved, errors cut.',
  },
  {
    title: 'Multimodal & Agentic',
    desc: 'Next-generation software blends voice, vision, spatial gestures, and autonomous reasoning into seamless interfaces.',
  },
  {
    title: 'Maintain System Integrity',
    desc: 'Clean architecture, typed contracts, defensive error handling, and zero bloated dependencies.',
  },
];

export const education = {
  institution: 'Vishwakarma Institute of Information Technology (VIIT)',
  location: 'Pune, India',
  degree: 'B.Tech in Electronics and Telecommunication Engineering',
  period: '11/2022 – 06/2026',
  cgpa: '8.4 / 10.0',
  sem7Sgpa: '10.0',
};
