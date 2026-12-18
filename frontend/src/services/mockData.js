export const INITIAL_CONTENT_ITEMS = [
  {
    id: 'cnt-101',
    title: 'Architecting Scalable Microservices with Node.js & Kubernetes',
    status: 'published',
    createdAt: '2026-11-20T10:30:00Z',
    updatedAt: '2026-11-21T14:15:00Z',
    author: {
      name: 'Alex Vance',
      role: 'Staff Solutions Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    },
    platforms: ['linkedin', 'website_newsletter'],
    media: [
      {
        id: 'med-1',
        name: 'k8s-architecture-diagram.png',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
        size: '1.4 MB'
      }
    ],
    platformData: {
      linkedin: {
        caption: 'Scaling distributed enterprise workloads requires deep insight into container orchestration and resilient service meshes. At PostKaro, our engineering team migrated high-throughput ingestion pipelines to Kubernetes, achieving 42% cost reduction and 99.99% service availability.',
        hashtags: '#PostKaro #Kubernetes #Microservices #CloudEngineering #DevOps',
      },
      website_newsletter: {
        subject: 'Deep Dive: Microservices Architecture Patterns for Enterprise Systems',
        description: 'Modern enterprise systems demand architectures capable of scaling on demand while isolating fault domains. In this comprehensive technical breakdown, we examine service discovery, circuit breaking, and event-driven communication protocols implemented for Tier-1 clients.',
        hashtags: '#CloudNative #PostKaro #SoftwareEngineering',
      }
    },
    metrics: { views: 4820, likes: 312, shares: 89, comments: 24 }
  },
  {
    id: 'cnt-102',
    title: 'Autonomous AI Agents: Transforming Enterprise Workflow Automation',
    status: 'pending_review',
    createdAt: '2026-11-22T08:45:00Z',
    updatedAt: '2026-11-22T08:45:00Z',
    author: {
      name: 'Priya Sharma',
      role: 'Lead AI Engineer',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face',
    },
    platforms: ['linkedin', 'youtube', 'email_newsletter'],
    media: [
      {
        id: 'med-2',
        name: 'agentic-ai-flowchart.jpg',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        size: '2.1 MB'
      }
    ],
    platformData: {
      linkedin: {
        caption: 'Can autonomous AI agents genuinely handle complex multi-step workflows without human drift? Here is how PostKaro combines guardrailed LLMs with real-time tool orchestration to deliver measurable business intelligence.',
        hashtags: '#ArtificialIntelligence #AgenticAI #PostKaro #Automation #EnterpriseTech',
      },
      youtube: {
        caption: 'Building Production-Ready AI Agents with Strict Guardrails [Tech Walkthrough]',
        description: '0:00 - Introduction\n01:45 - Architecture Overview\n04:20 - Tool Calling & Sandboxing\n09:10 - Human-in-the-Loop Safeguards\n14:00 - Live Enterprise Demo',
        hashtags: '#AIEngineering #PostKaro #AgentWorkflows #TechDeepDive',
      },
      email_newsletter: {
        subject: 'PostKaro Monthly Digest: Next-Gen AI Agents in Production',
        description: 'Dear Enterprise Tech Leaders,\n\nAutonomous workflows are moving from prototype to mission-critical infrastructure. Read our latest findings on orchestrating resilient, secure agent fleets.',
        hashtags: '',
      }
    }
  },
  {
    id: 'cnt-103',
    title: 'Zero-Trust Security Framework in Cloud Native Infrastructure',
    status: 'approved',
    createdAt: '2026-11-21T16:20:00Z',
    updatedAt: '2026-11-22T11:00:00Z',
    author: {
      name: 'Marcus Chen',
      role: 'Cybersecurity Specialist',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    },
    platforms: ['linkedin', 'facebook'],
    media: [
      {
        id: 'med-3',
        name: 'zero-trust-infra.png',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
        size: '1.8 MB'
      }
    ],
    platformData: {
      linkedin: {
        caption: 'Never trust, always verify. As perimeter-based security dissolves in hybrid cloud environments, implementing continuous mutual TLS, strict identity token validation, and least-privilege RBAC is paramount. Explore PostKaro’s hardening playbook.',
        hashtags: '#ZeroTrust #Cybersecurity #PostKaro #CloudSecurity #InfoSec',
      },
      facebook: {
        caption: 'How secure is your enterprise cloud? Discover the 5 non-negotiable principles of Zero-Trust architecture that protect against data breaches and unauthorized lateral movement.',
        hashtags: '#EnterpriseSecurity #PostKaro #TechInsights',
      }
    }
  },
  {
    id: 'cnt-104',
    title: 'Behind the Scenes: Inside PostKaro Innovation Labs 2026',
    status: 'draft',
    createdAt: '2026-11-23T09:10:00Z',
    updatedAt: '2026-11-23T10:05:00Z',
    author: {
      name: 'Elena Rostova',
      role: 'Developer Relations Manager',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    },
    platforms: ['instagram', 'linkedin'],
    media: [
      {
        id: 'med-4',
        name: 'lab-hackathon.jpg',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
        size: '3.2 MB'
      }
    ],
    platformData: {
      instagram: {
        caption: 'Behind every breakthrough algorithm is an incredible team of engineers pushing boundaries. 🚀 A sneak peek into our quarterly Hackathon at PostKaro Innovation Labs! What tech stack are you experimenting with this week?',
        hashtags: '#PostKaro #TechTeam #Hackathon #Engineers #InnovationLab #OfficeCulture',
      },
      linkedin: {
        caption: 'Fostering continuous innovation requires dedicated experimentation spaces. Our internal hackathon produced 14 novel AI-accelerated developer tooling prototypes this week.',
        hashtags: '#Innovation #EngineeringCulture #PostKaro #TechTalent',
      }
    }
  },
  {
    id: 'cnt-105',
    title: 'Top 7 Web Performance Optimizations for Core Web Vitals',
    status: 'rejected',
    createdAt: '2026-11-19T11:20:00Z',
    updatedAt: '2026-11-20T09:40:00Z',
    rejectionReason: 'The article lacks specific benchmarks from our production case studies. Please add quantitative metrics before and after applying code-splitting and asset preloading. Also refine the LinkedIn hashtags.',
    rejectedAt: '2026-11-20T09:40:00Z',
    reviewedBy: 'Chief Technology Officer',
    author: {
      name: 'Alex Vance',
      role: 'Staff Solutions Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    },
    platforms: ['linkedin', 'website_newsletter'],
    media: [],
    platformData: {
      linkedin: {
        caption: 'Page speed directly influences user retention and enterprise conversion rates. Here are 7 actionable ways to optimize your React frontend for sub-second Largest Contentful Paint (LCP).',
        hashtags: '#WebPerf #Frontend #ReactJS #Performance #PostKaro',
      },
      website_newsletter: {
        subject: 'Actionable Strategies to Improve Core Web Vitals in 2026',
        description: 'Slow applications cost enterprise clients real revenue. In this article we outline our proprietary bundle optimization strategies, server-driven UI caching, and image compression pipelines.',
        hashtags: '#FrontendEngineering #WebDevelopment',
      }
    }
  }
];

export const MOCK_TRENDS = [
  {
    id: 'tr-1',
    topic: 'Agentic Workflows in Enterprise SaaS',
    industry: 'Artificial Intelligence',
    growth: '+148%',
    relevance: 'High Priority',
    relevanceScore: 96,
    summary: 'Enterprises are transitioning from simple prompt chat widgets to autonomous agent swarms executing multi-step ERP and CRM workflows with human verification gates.',
    source: 'Gartner Tech Trends 2026',
    sourceUrl: 'https://www.gartner.com',
    keyTags: ['AgenticAI', 'WorkflowAutomation', 'LLMOrchestration', 'Enterprise'],
    suggestedIdeas: [
      'How PostKaro implements human-in-the-loop guardrails for agentic systems',
      'The death of manual data entry: Autonomous CRM sync architecture',
      'Benchmark study: Agentic vs Traditional API integrations in Fintech'
    ]
  },
  {
    id: 'tr-2',
    topic: 'Post-Quantum Cryptography & Zero-Trust Migration',
    industry: 'Cybersecurity',
    growth: '+94%',
    relevance: 'High Priority',
    relevanceScore: 92,
    summary: 'NIST standardized post-quantum algorithms are compelling enterprise CISOs to upgrade TLS cipher suites and key exchange architectures before quantum advantage.',
    source: 'National Institute of Standards & Technology',
    sourceUrl: 'https://csrc.nist.gov',
    keyTags: ['Cybersecurity', 'PostQuantum', 'ZeroTrust', 'Encryption'],
    suggestedIdeas: [
      'Preparing your enterprise cloud for NIST Post-Quantum standards',
      'Zero-Trust checklist for modern DevOps pipelines',
      'Why quantum-safe key exchange matters today for long-lived data'
    ]
  },
  {
    id: 'tr-3',
    topic: 'Green Cloud Computing & Carbon-Aware Software Design',
    industry: 'Cloud & Infrastructure',
    growth: '+76%',
    relevance: 'Medium Priority',
    relevanceScore: 84,
    summary: 'EU regulations and ESG mandates are requiring Fortune 500 tech teams to measure compute carbon intensity and route heavy batch compute workloads to renewable energy grids.',
    source: 'Green Software Foundation',
    sourceUrl: 'https://greensoftware.foundation',
    keyTags: ['GreenTech', 'CloudOptimization', 'FinOps', 'SustainableEngineering'],
    suggestedIdeas: [
      'How to architect carbon-aware Kubernetes workload schedulers',
      'Cutting cloud expenses and emissions simultaneously with FinOps',
      'PostKaro case study: 35% server load efficiency with Rust microservices'
    ]
  },
  {
    id: 'tr-4',
    topic: 'WebAssembly (Wasm) in Edge Microservices',
    industry: 'Software Engineering',
    growth: '+82%',
    relevance: 'Medium Priority',
    relevanceScore: 81,
    summary: 'Wasm runtimes in edge workers provide near-native execution speed, instant cold starts, and isolated sandboxing, challenging traditional heavy Docker microservices.',
    source: 'Bytecode Alliance',
    sourceUrl: 'https://bytecodealliance.org',
    keyTags: ['WebAssembly', 'EdgeComputing', 'Microservices', 'HighPerformance'],
    suggestedIdeas: [
      'Docker vs Wasm: Which runtime fits your edge computing strategy?',
      'Building ultra-fast API gateways with WebAssembly modules',
      'Why PostKaro chooses Wasm for client-side document processing'
    ]
  },
  {
    id: 'tr-5',
    topic: 'Vector Databases & Hybrid Search in Enterprise RAG',
    industry: 'Data & Analytics',
    growth: '+112%',
    relevance: 'High Priority',
    relevanceScore: 89,
    summary: 'Hybrid search combining dense semantic vectors with sparse BM25 keyword rankings is dramatically reducing hallucinations in complex technical document retrieval.',
    source: 'MIT Technology Review',
    sourceUrl: 'https://technologyreview.com',
    keyTags: ['RAG', 'VectorDB', 'SemanticSearch', 'InformationRetrieval'],
    suggestedIdeas: [
      'Eliminating LLM hallucinations with hybrid vector search',
      'Structuring technical knowledge bases for enterprise RAG agents',
      'Comparative evaluation of modern vector indexing algorithms'
    ]
  }
];

export const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    user: 'Alex Vance',
    action: 'published',
    target: 'Architecting Scalable Microservices with Node.js & Kubernetes',
    timestamp: '2 hours ago',
    type: 'success',
  },
  {
    id: 'act-2',
    user: 'Priya Sharma',
    action: 'submitted for review',
    target: 'Autonomous AI Agents: Transforming Enterprise Workflow Automation',
    timestamp: '5 hours ago',
    type: 'info',
  },
  {
    id: 'act-3',
    user: 'Admin (CTO)',
    action: 'approved',
    target: 'Zero-Trust Security Framework in Cloud Native Infrastructure',
    timestamp: 'Yesterday at 4:30 PM',
    type: 'success',
  },
  {
    id: 'act-4',
    user: 'Elena Rostova',
    action: 'saved draft',
    target: 'Behind the Scenes: Inside PostKaro Innovation Labs 2026',
    timestamp: 'Yesterday at 2:15 PM',
    type: 'neutral',
  },
  {
    id: 'act-5',
    user: 'Admin (CTO)',
    action: 'requested changes on',
    target: 'Top 7 Web Performance Optimizations for Core Web Vitals',
    timestamp: '2 days ago',
    type: 'warning',
  }
];
