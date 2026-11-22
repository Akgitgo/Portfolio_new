/**
 * ARYA KULKARNI — 2026 PORTFOLIO MASTER TYPESCRIPT DATASET
 * 
 * Master typed dataset with strict interfaces for all portfolio sections.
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
  architectureDiagram?: string;
  problem: string;
  solution: string;
  challenges?: string[];
  keyFeatures?: string[];
  github: string;
  liveDemo: string | null;
}

export interface LabProject {
  id: string;
  title: string;
  category: 'All' | 'AI & Agents' | 'Full-Stack' | 'Hardware/Systems';
  rawCategory: string;
  status: 'Deployed' | 'Prototype' | 'Completed' | 'Research' | 'Archived';
  technologies: string[];
  description: string;
  architectureDetails?: string;
  keyOutcomes?: string;
  github?: string;
  liveDemo?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
  skills: string[];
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
  iconName: string;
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
  status: 'Engineering Active Systems (2026)',
  resumePath: '/Arya_Kulkarni_Resume_14.pdf'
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
    architectureDiagram: `┌─────────────────────────────────────────────────────────────┐
│                   WEBCAM / MICROPHONE                       │
└──────────────┬──────────────────────────────┬───────────────┘
               │ 60 FPS Video Feed            │ Audio Stream
               ▼                              ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│ MediaPipe 21-pt Hand Mesh    │ │ Whisper Speech-to-Text     │
│ (WASM Client-side Tracking)  │ │ (Local / API Wake-word)    │
└──────────────┬───────────────┘ └────────────┬───────────────┘
               │ JSON Vector Stream           │ Transcribed Text
               ▼                              ▼
┌─────────────────────────────────────────────────────────────┐
│         FASTAPI ORCHESTRATION GATEWAY (Socket.IO)            │
│         - Gesture classifier (Pinch, Wave, Fist Lock)       │
│         - GPT-4o intent parser & subtask decomposition      │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              REDIS PUB/SUB STATE SYNCHRONIZATION            │
└──────┬────────────┬────────────┬─────────────┬──────────────┘
       ▼            ▼            ▼             ▼
  ┌────────┐   ┌─────────┐   ┌─────────┐  ┌──────────┐
  │  CEO   │   │Engineer │   │Research │  │ QA/Exec  │
  │ Agent  │   │  Agent  │   │  Agent  │  │  Agents  │
  └────┬───┘   └────┬────┘   └────┬────┘  └────┬─────┘
       └────────────┼─────────────┼────────────┘
                    ▼
┌─────────────────────────────────────────────────────────────┐
│          IPC DESKTOP BRIDGE & OBSIDIAN GRAPH VIEW           │
│   (Automated window docking, note linking, system tasks)    │
└─────────────────────────────────────────────────────────────┘`,
    problem: 'Modern desktop knowledge work requires juggling dozens of disparate windows, repetitive mouse navigation, and fragmented context switching across tools.',
    solution: 'Built a zero-friction multimodal workspace where contactless spatial hand gestures trigger rapid workspace navigation, while voice commands dispatch parallelized subtasks across 6 specialized LLM agents coordinated via Redis.',
    challenges: [
      'Maintaining 60 FPS MediaPipe landmark extraction without starving UI render threads (solved using WebAssembly workers).',
      'Minimizing latency between hand gesture recognition and desktop IPC actuation to under 25ms.',
      'Preventing race conditions across 6 autonomous sub-agents mutating shared workspace state via Redis lock tokens.'
    ],
    keyFeatures: [
      'Zero-latency hand gesture tracking: pinch-to-zoom, pan graph, and fist workspace locking.',
      'Wake-word triggered multimodal voice control with GPT-4o subtask planner.',
      '6 autonomous agent roles: CEO, Engineer, Voice Commander, Executor, Researcher, QA.',
      'Bidirectional live sync with Obsidian markdown knowledge vaults.'
    ],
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
    architectureDiagram: `┌─────────────────────────────────────────────────────────────┐
│       500+ PAGE UNSTRUCTURED MEDICAL RECORDS (PDF)          │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          PyMuPDF & TESSERACT OCR INGESTION PIPELINE         │
│          - Page coordinate extraction & layout analysis     │
│          - Handwriting detection & noise suppression        │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          HIERARCHICAL CHUNKING & EMBEDDING INDEX            │
│          - Clinical encounter segmentation                  │
│          - Strict page number metadata tagging              │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│           CLAUDE 3.5 SONNET CLINICAL SYNTHESIS ENGINE       │
│          - Medical chronology extraction                    │
│          - ICD-10 diagnosis standardizing                   │
│          - Deterministic page provenance mapping            │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          REACT CHRONOLOGICAL BRIEFING WORKSPACE             │
│   (Click any clinical finding to highlight exact PDF page)  │
└─────────────────────────────────────────────────────────────┘`,
    problem: 'Attorneys and clinical review teams spend 30-40 hours manually reading dense medical binders to assemble verified timeline exhibits for litigation.',
    solution: 'Engineered a deterministic RAG and LLM pipeline that extracts clinical incidents, standardizes medical terminology, and builds verifiable chronological briefs with instant bidirectional provenance.',
    challenges: [
      'Handling low-resolution faxed scans and doctor handwritten notes with high OCR confidence.',
      'Ensuring 100% citation anchor accuracy: every clinical claim must strictly reference an exact page and line offset.',
      'HIPAA-compliant document handling with client-side redaction and ephemeral cloud compute.'
    ],
    keyFeatures: [
      'Chronological timeline generator with automated encounter classification.',
      '100% verified citation anchors: click any event to jump directly to page & bounding box.',
      'Medical entity standardization: drugs, dosages, pre-existing conditions, treatments.',
      'Exportable legal-grade exhibit briefs ready for trial submission.'
    ],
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
    architectureDiagram: `┌─────────────────────────────────────────────────────────────┐
│    MULTI-CHANNEL INBOUND LEADS (Web, Ads, Dealership SMS)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                     FLASK REST API GATEWAY                  │
│       - JWT Authentication & Role-Based Access Control      │
│       - Inbound webhook validation & rate limiting          │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│   POSTGRESQL RELATIONAL DB   │ │   CELERY ASYNC WORKERS     │
│   - Partitioned lead schemas │ │   (Redis Message Broker)   │
│   - Geographic pincode maps  │ │   - Tesseract OCR parsing  │
│   - Financial audit logs     │ │   - Webhook & SMS dispatch │
└──────────────────────────────┘ └────────────────────────────┘
               │                              │
               └──────────────┬───────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│          REACT EXECUTIVE ANALYTICS & PIPELINE VIEW          │
│        (Sub-second search, KYC review, revenue metrics)     │
└─────────────────────────────────────────────────────────────┘`,
    problem: 'High-volume regional dealerships were losing 20-30% of warm customer leads due to fragmented spreadsheet silos, delayed phone follow-ups, and manual KYC document verification.',
    solution: 'Developed a centralized CRM with automated OCR KYC document parsing, sub-second lead assignment, real-time conversion dashboards, and multi-touch marketing attribution.',
    challenges: [
      'High-concurrency webhook bursts during regional automotive advertising campaigns.',
      'Automating driver license and Aadhaar KYC extraction with noisy mobile uploads.',
      'Enforcing strict multi-tenant isolation across competing dealership territories.'
    ],
    keyFeatures: [
      'Automated OCR KYC verification and data extraction in under 3 seconds.',
      'Algorithmic lead distribution based on sales consultant capacity and geolocation.',
      'Real-time conversion pipeline with revenue attribution analytics.',
      'Automated SMS & WhatsApp follow-up triggers based on lead engagement.'
    ],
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
    architectureDiagram: `┌─────────────────────────────────────────────────────────────┐
│                 HD WEBCAM VIDEO STREAM                      │
└──────────────────────────────┬──────────────────────────────┘
                               │ 60 FPS Raw Video Stream
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              MEDIAPIPE WEB-ASSEMBLY PIPELINE                │
│              - 21 3D hand landmarks coordinate stream       │
│              - Real-time Euclidean distance calculations    │
└──────────────────────────────┬──────────────────────────────┘
                               │ Pinch / Pan / Fist Vectors
                               ▼
┌─────────────────────────────────────────────────────────────┐
│            NATIVE WEBSOCKET IPC (ws://localhost:8765)       │
│            - Bi-directional sub-20ms packet transmission    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│          OBSIDIAN KNOWLEDGE GRAPH CONTROLLER (HUD)          │
│   (Spatial pinch-to-zoom, node selection, canvas gliding)   │
└─────────────────────────────────────────────────────────────┘`,
    problem: 'Standard physical mice and trackpads limit spatial exploration when navigating vast, multi-dimensional knowledge bases like Obsidian 3D graph views.',
    solution: 'Built a low-latency spatial HUD that transforms natural hand gestures (pinch to zoom, planar glide, fist lock) into real-time canvas transformations.',
    challenges: [
      'Filtering out micro-jitters in 3D landmark coordinates using exponential moving average smoothing.',
      'Achieving sub-20ms round-trip latency over local WebSockets.',
      'Designing intuitive spatial gestures that avoid arm fatigue during extended knowledge research.'
    ],
    keyFeatures: [
      'Sub-20ms gesture classification with real-time HUD telemetry overlay.',
      'Natural spatial interactions: pinch to zoom, planar glide to pan, fist lock to focus.',
      'Zero external hardware required: operates on any standard HD laptop webcam.',
      'Bi-directional synchronization with Obsidian Canvas and Graph view.'
    ],
    github: 'https://github.com/Akgitgo',
    liveDemo: null
  }
];

export const LAB_PROJECTS: LabProject[] = [
  {
    id: 'mccia-finance',
    title: 'TDS & Tally Reconciliation Engine',
    category: 'Full-Stack',
    rawCategory: 'Automation / Enterprise',
    status: 'Deployed',
    technologies: ['Python', 'FastAPI', 'Pandas', 'Tally XML', 'React'],
    description: 'Automated financial reconciliation platform cross-referencing multi-thousand row Tally ERP ledgers against government 26AS TDS tax records.',
    architectureDetails: 'XML export parser for Tally Prime ledgers, normalized with Pandas and matched against Form 26AS TDS tax deductions using PAN and invoice matching algorithms.',
    keyOutcomes: 'Eliminated manual human audit cycles across MSME accounts; reduced month-end reconciliation time from 3 days to under 4 minutes.'
  },
  {
    id: 'nlc-case-manager',
    title: 'NLC Case Manager',
    category: 'Full-Stack',
    rawCategory: 'Full-Stack / LegalTech',
    status: 'Deployed',
    technologies: ['React', 'TypeScript', 'Firebase', 'REST APIs'],
    description: 'Secure multi-tenant case-tracking portal for Neurology Law Consulting supporting document uploads, client timelines, and case status tracking.',
    architectureDetails: 'React + TypeScript SPA authenticated with Firebase Auth and backed by Firestore real-time listener collections with granular RBAC permissions.',
    keyOutcomes: 'Deployed to production across US-based neurology legal consulting teams, centralizing active case chronologies.'
  },
  {
    id: 'ev-selector',
    title: 'EV Selector & Fleet Modeling',
    category: 'Full-Stack',
    rawCategory: 'Full-Stack / Mobility',
    status: 'Prototype',
    technologies: ['Flutter', 'Supabase', 'PostgreSQL', 'Dart'],
    description: 'Interactive electric vehicle exploration engine calculating real-world battery range degradation, charging velocity, and total cost of ownership.',
    architectureDetails: 'Cross-platform Flutter application backed by Supabase PostgreSQL, incorporating mathematical battery discharge curve models.',
    keyOutcomes: 'Provides empirical TCO comparisons between internal combustion and EV options tailored for Indian driving profiles.'
  },
  {
    id: 'dealership-gis',
    title: 'Hyderabad Dealership GIS Mapping',
    category: 'AI & Agents',
    rawCategory: 'Geospatial Data / Python',
    status: 'Completed',
    technologies: ['Python', 'Flask', 'GeoPandas', 'Folium', 'GIS'],
    description: 'Geospatial analytics pipeline mapping and deduplicating 679 dealership pincodes to identify territorial sales cannibalization and coverage gaps.',
    architectureDetails: 'Spatial geometry joins using GeoPandas, polygon Voronoi tessellation to compute service boundaries, and interactive Folium web tiles.',
    keyOutcomes: 'Identified 3 major territorial cannibalization zones across Hyderabad luxury dealership networks.'
  },
  {
    id: 'parivahan-scraper',
    title: 'Parivahan Vehicle Registry Extractor',
    category: 'AI & Agents',
    rawCategory: 'Python Automation',
    status: 'Completed',
    technologies: ['Python', 'Playwright', 'Selenium', 'Pandas'],
    description: 'High-resilience browser automation pipeline extracting verified vehicle registration records with dynamic session token rotation and rate-limiting.',
    architectureDetails: 'Headless Playwright runner with automated session cookie harvesting, exponential backoff, and Pandas parquet streaming.',
    keyOutcomes: 'Achieved 99.2% extraction success rate across large vehicle batches with automated anti-bot mitigation.'
  },
  {
    id: 'compressor-optimization',
    title: 'Air Compressor Energy Optimization',
    category: 'Hardware/Systems',
    rawCategory: 'Engineering Analysis',
    status: 'Completed',
    technologies: ['Python', 'MATLAB', 'Thermodynamics'],
    description: 'Thermodynamic energy audit and mathematical simulation identifying pressure drop inefficiencies in multi-stage industrial air compressors.',
    architectureDetails: 'Numerical integration of polytropic compression cycles, intercooler stage losses, and variable-speed drive energy curves.',
    keyOutcomes: 'Identified 14.5% projected electrical power savings in industrial pneumatic plant configurations.'
  },
  {
    id: 'vsg-simulation',
    title: 'MATLAB Virtual Synchronous Generator (VSG)',
    category: 'Hardware/Systems',
    rawCategory: 'Electrical Simulation',
    status: 'Completed',
    technologies: ['MATLAB', 'Simulink', 'Control Systems'],
    description: 'Control systems simulation modeling virtual inertia and frequency damping algorithms in inverter-based renewable microgrids.',
    architectureDetails: 'Mathematical modeling of swing equations, phase-locked loop (PLL) tracking, and droop control loops in MATLAB Simulink.',
    keyOutcomes: 'Demonstrated frequency nadir reduction during sudden load steps in 100% renewable islanded microgrids.'
  },
  {
    id: 'stm8-multimeter',
    title: 'STM8 Precision Voltmeter & Ammeter',
    category: 'Hardware/Systems',
    rawCategory: 'Embedded Systems',
    status: 'Completed',
    technologies: ['STM8 Microcontroller', 'C', 'Analog Circuitry'],
    description: 'Hardware instrument featuring dedicated operational amplifier signal conditioning, continuous ADC sampling, and dual 7-segment digital readouts.',
    architectureDetails: 'Embedded C firmware running on STM8S, precision shunt resistor sensing, rail-to-rail op-amp gain stages, and interrupt-driven display multiplexing.',
    keyOutcomes: 'Achieved +/-0.8% reading accuracy across 0-30V and 0-5A ranges with low component bill-of-materials.'
  },
  {
    id: 'dispatch-predictor',
    title: 'Logistics Dispatch Time Predictor',
    category: 'AI & Agents',
    rawCategory: 'Machine Learning',
    status: 'Completed',
    technologies: ['Python', 'TensorFlow', 'Keras', 'Scikit-Learn'],
    description: 'Feedforward neural network predicting delivery dispatch windows based on weather conditions, traffic telemetry, and order volume profiles.',
    architectureDetails: 'Deep MLP architecture with batch normalization and dropout, trained on historical logistics telemetry with cross-validation.',
    keyOutcomes: 'Achieved mean absolute error of 11.4 minutes on delivery dispatch predictions.'
  },
  {
    id: 'car-sales-analytics',
    title: 'Automotive Retail Intelligence Dashboard',
    category: 'Full-Stack',
    rawCategory: 'Data Analytics',
    status: 'Completed',
    technologies: ['IBM Cognos Analytics', 'SQL', 'Excel'],
    description: 'Multi-dimensional business intelligence suite analyzing sales margins, financing attachment rates, and inventory velocity.',
    architectureDetails: 'Star-schema data mart in SQL, automated ETL extract transforms, and interactive executive reporting in Cognos.',
    keyOutcomes: 'Visualized dealership profitability drivers, spotlighting high-margin accessories and insurance attachments.'
  },
  {
    id: 'binance-quant',
    title: 'Binance WebSocket Tick Ingestion Engine',
    category: 'Hardware/Systems',
    rawCategory: 'Streaming Systems',
    status: 'Completed',
    technologies: ['Python', 'WebSockets', 'asyncio', 'SQLite'],
    description: 'High-throughput financial pipeline consuming sub-millisecond crypto orderbook tick feeds and computing rolling VWAP metrics.',
    architectureDetails: 'Asyncio event loop processing WebSocket stream packets, calculating volume-weighted average price (VWAP) in sliding 60-second windows.',
    keyOutcomes: 'Benchmarked at 15,000+ ticks/sec ingestion throughput with zero packet drops.'
  },
  {
    id: 'coroutines-research',
    title: 'Kotlin Coroutines Energy Profiling',
    category: 'Hardware/Systems',
    rawCategory: 'Systems Research',
    status: 'Completed',
    technologies: ['Kotlin', 'Android Profiler', 'Async Benchmarks'],
    description: 'Empirical systems benchmark analyzing CPU wake-lock overhead and battery consumption disparities between OS threads and coroutines.',
    architectureDetails: 'Controlled test harness executing 100,000 concurrent I/O-bound tasks using JVM threads vs Kotlin lightweight coroutines.',
    keyOutcomes: 'Documented 42% lower CPU energy footprint and 85% reduced memory allocation in coroutine-based scheduling.'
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
    ],
    skills: ['Python', 'FastAPI', 'RAG / LangChain', 'Tally ERP', 'Pandas', 'React']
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
    ],
    skills: ['Claude 3.5 API', 'OCR / PyMuPDF', 'React', 'TypeScript', 'Firebase', 'FastAPI']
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
    ],
    skills: ['Flask', 'Python', 'React', 'PostgreSQL', 'Lead Attribution', 'REST APIs']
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
    ],
    skills: ['Web Development', 'Geospatial GIS', 'CRM APIs', 'Marketing Analytics', 'Python']
  }
];

export const EDUCATION_DATA = {
  institution: 'Vishwakarma Institute of Information Technology (VIIT)',
  location: 'Pune, India',
  degree: 'B.Tech in Electronics and Telecommunication Engineering',
  period: '11/2022 – 06/2026',
  metrics: 'CGPA: 8.4 / 10.0 • Sem 7 SGPA: 10.0',
  highlights: 'Focus on Embedded Systems, Signal Processing, Computer Networks, and Machine Learning. Active leadership in EDC VIIT (Entrepreneurship Development Cell) and TEDxVIIT organization.'
};

export const CERTIFICATIONS: Certification[] = [
  { name: 'Claude Code in Action', issuer: 'Anthropic', date: 'March 2026' },
  { name: 'Data Analyst Professional Specialization', issuer: 'IBM', date: 'April 2025' },
  { name: 'Fundamentals of Deep Learning', issuer: 'NVIDIA', date: 'August 2024' },
  { name: 'AI / ML Prime Specialization', issuer: 'Apna College', date: '2024' }
];

export const SKILLS_DATA = {
  languages: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'C++', 'Dart', 'HTML/CSS'],
  aiAndAgents: ['Multi-Agent Orchestration', 'RAG Pipelines', 'Claude 3.5 API', 'GPT-4o API', 'LangChain', 'LangGraph', 'MediaPipe Vision', 'OCR / PyMuPDF', 'Prompt Engineering'],
  backendAndWeb: ['FastAPI', 'Flask', 'React', 'Next.js', 'Vite', 'Node.js', 'REST APIs', 'WebSockets / Socket.IO'],
  databasesAndCloud: ['PostgreSQL', 'Firebase / Firestore', 'Supabase', 'Redis', 'Docker', 'Vercel', 'Render', 'AWS / GCP'],
  dataAndTools: ['Pandas', 'NumPy', 'Postman', 'Git / GitHub', 'Playwright', 'Selenium', 'Power BI', 'IBM Cognos'],
  hardwareAndEmbedded: ['STM8 / STM32', 'ESP32', 'Arduino', 'MATLAB / Simulink', 'Signal Processing']
};

export const ENGINEERING_PRINCIPLES: EngineeringPrinciple[] = [
  {
    title: 'Ship Working Systems',
    desc: 'No demo-ware that fails in production. Code is only valuable when deployed, tested, and reliably processing real data.',
    iconName: 'Cpu'
  },
  {
    title: 'Measure Real Impact',
    desc: 'Every engineering decision must correlate with human or business outcomes: hours saved, latency shaved, errors cut.',
    iconName: 'Activity'
  },
  {
    title: 'Multimodal & Agentic',
    desc: 'Next-generation software blends voice, vision, spatial gestures, and autonomous reasoning into seamless interfaces.',
    iconName: 'Bot'
  },
  {
    title: 'Maintain System Integrity',
    desc: 'Clean architecture, typed contracts, defensive error handling, and zero bloated dependencies.',
    iconName: 'ShieldCheck'
  }
];
