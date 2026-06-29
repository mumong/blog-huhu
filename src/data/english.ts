export type EnglishPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  tags: string[];
  audience: string;
  summary: string;
  takeaways: string[];
  implementationFocus: string[];
  useCases: string[];
  whyItMatters: string;
  originalPath: string;
  featured?: boolean;
};

export const englishTagLabels: Record<string, string> = {
  "ai-agent": "AI Agents",
  aiops: "AIOps",
  "cloud-native": "Cloud Native",
  observability: "Observability",
  notes: "Notes",
  llm: "LLM",
  infra: "Infrastructure",
  kubeflow: "Kubeflow",
  vllm: "vLLM",
  ray: "Ray",
  blog: "Blog",
  hermes: "Hermes",
  ppt: "PPT",
  skill: "Skill",
  workflow: "Workflow",
  "vibe-coding": "Vibe Coding",
};

export const englishPosts: EnglishPost[] = [
  {
    slug: "hermes-ppt-workflow",
    title: "Creating a High-Quality PPT Video with Hermes and PPT Skill",
    description:
      "A real workflow note on using Hermes AI Agent, profiles, skills, and orchestration to produce a PPT-based video, with the full recording available on Bilibili.",
    publishedAt: "2026-06-16T23:30:00+08:00",
    tags: ["ai-agent", "hermes", "ppt", "skill", "workflow", "vibe-coding"],
    audience:
      "Creators and engineers interested in AI Agents, presentation automation, and reusable content production workflows.",
    summary:
      "This post explains a practical Hermes workflow for producing a PPT video. Instead of asking a model to generate slides in one shot, the process separates planning, research, slide production, visual polish, and review into clearer Agent-driven steps. The Chinese article links to the recorded Bilibili video.",
    takeaways: [
      "Hermes is used as an orchestration layer for profiles, skills, and task flow.",
      "The PPT Skill turns presentation work into a repeatable production process.",
      "Separating roles and steps makes the output easier to inspect and improve.",
      "The workflow is useful for AI content creation, not only software coding.",
    ],
    implementationFocus: [
      "Model the presentation as a pipeline with explicit roles instead of one long prompt.",
      "Use skills to preserve reusable production knowledge across future runs.",
      "Keep review and iteration visible so the deck can improve over multiple passes.",
    ],
    useCases: [
      "Building an AI-assisted PPT production workflow.",
      "Recording a tutorial or product video from an Agent-generated presentation.",
      "Demonstrating how Agent skills can become durable creative workflows.",
    ],
    whyItMatters:
      "The post shows how Agent workflows can move beyond coding tasks into structured content production, where quality depends on repeatable process design.",
    originalPath: "/posts/hermes-ppt-workflow/",
    featured: true,
  },
  {
    slug: "aiops-agent-architecture",
    title: "AIOps Agent Architecture Design",
    description:
      "A structured overview of an AIOps Agent, covering requirements, system architecture, streaming output, context management, automated remediation, and observability.",
    publishedAt: "2026-06-05T15:00:00+08:00",
    tags: ["ai-agent", "aiops", "cloud-native", "observability", "notes"],
    audience:
      "Engineers or technical managers who want to understand how an operations Agent can be designed for real Kubernetes environments.",
    summary:
      "This article explains the overall design of an intelligent operations assistant. It breaks the system into requirement layers, core control modules, perception and data collection, analysis and decision making, execution, and observability. The emphasis is on turning an LLM Agent from a demo into a controllable operations workflow.",
    takeaways: [
      "The Agent is treated as a workflow system, not only as a chat interface.",
      "Operational diagnosis is separated into control, perception, analysis, execution, and observability responsibilities.",
      "Streaming output and traceability are important because operations tasks can take time and must stay explainable.",
      "Context management and fallback logic are first-class architecture concerns for local or smaller LLMs.",
    ],
    implementationFocus: [
      "Define the Agent boundary around observable operations tasks: investigation, evidence collection, diagnosis, execution proposal, and review.",
      "Keep each diagnosis stage explicit so failures can be replayed, inspected, and improved instead of hidden inside one long model response.",
      "Design fallback paths for missing metrics, noisy logs, uncertain root causes, and tool failures.",
    ],
    useCases: [
      "Designing an AIOps Copilot for Kubernetes incident diagnosis.",
      "Explaining an Agent architecture to platform, SRE, or product stakeholders.",
      "Turning a chat-style demo into a governed operations workflow.",
    ],
    whyItMatters:
      "Foreign readers can quickly see that this blog is not only about prompting. It focuses on engineering LLM Agents into practical cloud-native operations systems.",
    originalPath: "/posts/aiops-agent-architecture/",
    featured: true,
  },
  {
    slug: "aiops-agent-langgraph-mcp",
    title: "LangGraph and MCP Orchestration for an AIOps Agent",
    description:
      "A deep dive into API design, configuration, LangGraph state machines, federated multi-cluster Agents, scheduling, and MCP tool decoupling.",
    publishedAt: "2026-06-05T15:05:00+08:00",
    tags: ["ai-agent", "aiops", "cloud-native", "observability", "notes"],
    audience:
      "Agent engineers interested in state-machine design, tool orchestration, and multi-cluster operations workflows.",
    summary:
      "This article focuses on the orchestration layer of the AIOps Agent. It explains how APIs, configuration, LangGraph nodes, federated cluster routing, and MCP tools work together. The main idea is to keep the Agent modular so tools, data sources, and workflows can evolve independently.",
    takeaways: [
      "LangGraph is used to make the diagnosis process explicit and controllable.",
      "MCP decouples the Agent from Kubernetes, Prometheus, Helm, and logging tools.",
      "Federated cluster queries need intent routing before forwarding requests to the correct cluster.",
      "Structured handoff between nodes reduces context drift and improves debuggability.",
    ],
    implementationFocus: [
      "Represent diagnosis as a state graph instead of a single opaque prompt-response loop.",
      "Use MCP as a stable tool layer so Kubernetes, observability, and deployment tools can evolve without rewriting the Agent core.",
      "Persist intermediate handoff artifacts between nodes to reduce context loss and make debugging measurable.",
    ],
    useCases: [
      "Building a multi-step Agent with LangGraph nodes and clear state transitions.",
      "Separating business reasoning from tool execution in an operations assistant.",
      "Routing a user request across multiple clusters or tool backends.",
    ],
    whyItMatters:
      "This is the strongest signal for readers who care about Agent architecture beyond a single prompt or one-off automation script.",
    originalPath: "/posts/aiops-agent-langgraph-mcp/",
  },
  {
    slug: "aiops-agent-evaluation-operations",
    title: "Deploying and Evaluating an AIOps Agent",
    description:
      "Deployment notes, usage flow, feature validation, MTTR, root-cause accuracy, evidence completeness, and small-model testing for an AIOps Agent.",
    publishedAt: "2026-06-05T15:10:00+08:00",
    tags: ["ai-agent", "aiops", "cloud-native", "observability", "notes"],
    audience:
      "People who want to know how an AIOps Agent can be deployed, tested, and measured in a Kubernetes environment.",
    summary:
      "This article moves from architecture to operations. It documents deployment patterns, configuration, testing flows, and evaluation dimensions such as MTTR, root-cause hit rate, evidence completeness, and behavior under smaller local models.",
    takeaways: [
      "A production-minded Agent needs deployment and evaluation plans, not only design diagrams.",
      "Root-cause accuracy and evidence completeness are more meaningful than generic chat quality.",
      "Small-model tests expose context and structured-output problems early.",
      "The operational loop should connect deployment, testing, badcase review, and iteration.",
    ],
    implementationFocus: [
      "Evaluate the Agent with operational metrics such as MTTR, evidence completeness, and root-cause hit rate.",
      "Create badcase review loops so failed diagnoses become new prompts, rules, or tool improvements.",
      "Test smaller models deliberately because their failures expose context management and structured-output weaknesses.",
    ],
    useCases: [
      "Preparing a practical evaluation plan for an internal AIOps Agent.",
      "Comparing model behavior across large hosted models and smaller local models.",
      "Explaining Agent reliability through evidence instead of subjective demos.",
    ],
    whyItMatters:
      "This page helps overseas readers understand that the blog values measurable engineering outcomes, not only conceptual Agent discussion.",
    originalPath: "/posts/aiops-agent-evaluation-operations/",
  },
  {
    slug: "local-llm-inference-optimization",
    title: "Local LLM Deployment and Inference Optimization: From Ollama to vLLM",
    description:
      "An overview of local LLM inference bottlenecks, quantization formats, Ollama's role and limits, and vLLM optimizations such as PagedAttention and continuous batching.",
    publishedAt: "2026-06-05T15:15:00+08:00",
    tags: ["llm", "infra", "cloud-native", "notes", "vllm"],
    audience:
      "Engineers moving from local LLM experiments to higher-throughput inference systems.",
    summary:
      "This article explains the path from simple local LLM experiments to more serious inference optimization. It compares the role of Ollama with the performance goals of vLLM, and explains why memory layout, batching, quantization, and GPU utilization become important once traffic and latency matter.",
    takeaways: [
      "Ollama is useful for quick local experimentation but has limits under heavier concurrency.",
      "vLLM improves serving efficiency through PagedAttention and continuous batching.",
      "Quantization choices affect memory footprint, speed, compatibility, and quality.",
      "Inference optimization is a system problem involving model format, scheduler behavior, and hardware constraints.",
    ],
    implementationFocus: [
      "Start with local experimentation, then identify the bottleneck: model loading, batching, KV cache, GPU memory, or request scheduling.",
      "Choose quantization formats by balancing quality, memory budget, serving framework support, and latency goals.",
      "Move from single-user local tools to serving engines when concurrency, throughput, and predictable latency matter.",
    ],
    useCases: [
      "Deciding when Ollama is enough and when vLLM is a better serving layer.",
      "Planning local model serving for AI tools, demos, or internal productivity agents.",
      "Explaining inference performance tradeoffs to engineers new to LLM infrastructure.",
    ],
    whyItMatters:
      "This gives international readers a practical view of how the author thinks about LLM infrastructure, not just application-layer Agents.",
    originalPath: "/posts/local-llm-inference-optimization/",
  },
  {
    slug: "local-llm-production-deployment",
    title: "Production Deployment for Local LLMs: vLLM, Ray, Kubernetes, and VRAM Strategy",
    description:
      "A production-focused guide to distributed vLLM deployment with Ray, Kubernetes orchestration, tensor and pipeline parallelism, VRAM planning, and operations practices.",
    publishedAt: "2026-06-05T15:20:00+08:00",
    tags: ["llm", "infra", "cloud-native", "notes", "ray", "vllm"],
    audience:
      "Platform engineers planning distributed LLM serving on heterogeneous GPU infrastructure.",
    summary:
      "This article focuses on production deployment of LLM inference services. It discusses how Kubernetes and Ray solve different layers of the scaling problem, how vLLM can be deployed in distributed settings, and how GPU memory constraints shape architecture decisions.",
    takeaways: [
      "Kubernetes manages service lifecycle, availability, scheduling, and networking.",
      "Ray and Ray Serve help scale model serving logic across machines.",
      "Tensor parallelism and pipeline parallelism have different hardware assumptions and tradeoffs.",
      "VRAM planning is central when deploying large models on mixed GPU nodes.",
    ],
    implementationFocus: [
      "Separate cluster-level orchestration from model-serving-level scheduling and scaling.",
      "Plan GPU memory first: model weights, KV cache, batch size, parallelism, and headroom all affect stability.",
      "Use Kubernetes for lifecycle and isolation while letting Ray or the serving stack coordinate distributed inference logic.",
    ],
    useCases: [
      "Designing a containerized LLM serving platform for internal use.",
      "Planning Ray plus vLLM deployments on heterogeneous GPU nodes.",
      "Explaining why distributed inference is constrained by memory topology, not only raw compute.",
    ],
    whyItMatters:
      "The post shows a practical bridge between LLM serving theory and real deployment constraints such as heterogeneous GPUs and containerized operations.",
    originalPath: "/posts/local-llm-production-deployment/",
  },
  {
    slug: "kubeflow-install-deploy-use",
    title: "Kubeflow Installation, Deployment, and Usage",
    description:
      "Deployment notes for Kubeflow on Kubernetes, including storage preparation, Notebook, Pipeline, AutoML, multi-tenancy, and model serving workflows.",
    publishedAt: "2026-06-05T09:35:00+08:00",
    tags: ["cloud-native", "kubeflow", "infra", "notes"],
    audience:
      "Readers who want a practical deployment walkthrough for Kubeflow in a Kubernetes cluster.",
    summary:
      "This article documents how to deploy and use Kubeflow in a Kubernetes environment. It covers the main platform components and workflows, including notebooks, pipelines, AutoML, multi-user isolation, and model service deployment.",
    takeaways: [
      "Kubeflow provides a platform layer for machine learning workflows on Kubernetes.",
      "Storage, identity, networking, and multi-tenancy need to be planned before serious use.",
      "Notebook and Pipeline workflows are core user-facing entry points.",
      "The deployment notes connect AI platform experiments with cloud-native infrastructure work.",
    ],
    implementationFocus: [
      "Treat Kubeflow as a platform integration task, not only a one-command installation.",
      "Validate storage, ingress, identity, and namespace isolation before onboarding real users.",
      "Map user workflows from notebooks to pipelines and model serving so the platform feels coherent.",
    ],
    useCases: [
      "Building a small internal AI platform on top of Kubernetes.",
      "Learning how notebooks, pipelines, AutoML, and serving fit together.",
      "Evaluating whether Kubeflow is appropriate for an organization's ML workflow maturity.",
    ],
    whyItMatters:
      "It helps overseas readers understand the author's AI platform background and ability to turn open-source components into usable internal platforms.",
    originalPath: "/posts/kubeflow-install-deploy-use/",
  },
  {
    slug: "observability-platform-research",
    title: "Observability Platform Research and Practice",
    description:
      "A cloud-native observability platform study covering metrics, logs, tracing, Langfuse, InfluxDB optimization, and alerting APIs.",
    publishedAt: "2026-06-05T09:40:00+08:00",
    tags: ["cloud-native", "observability", "ai-agent", "notes"],
    audience:
      "Cloud platform and AIOps readers who care about evidence collection, monitoring, tracing, and AI observability.",
    summary:
      "This article organizes the design and implementation ideas behind an integrated observability platform. It covers metrics, logs, tracing, AI observability with Langfuse, InfluxDB optimization, and alerting API work.",
    takeaways: [
      "Modern operations need metrics, logs, and traces together, not isolated dashboards.",
      "AI observability adds token usage, latency, prompt behavior, and model-call visibility.",
      "Observability data becomes the evidence foundation for AIOps Agents.",
      "Storage and query optimization matter when monitoring data grows.",
    ],
    implementationFocus: [
      "Connect logs, metrics, traces, and alert events into evidence artifacts that an Agent can reason over.",
      "Add AI observability for model calls, latency, token usage, prompts, and user-visible behavior.",
      "Keep the collection layer compatible with existing observability systems instead of reinventing every data source.",
    ],
    useCases: [
      "Designing the evidence layer for an AIOps or diagnosis Agent.",
      "Adding Langfuse-style visibility to LLM applications.",
      "Explaining how observability data moves from dashboards into automated diagnosis workflows.",
    ],
    whyItMatters:
      "The post explains why the author's Agent work is grounded in observability data rather than pure language-model reasoning.",
    originalPath: "/posts/observability-platform-research/",
  },
  {
    slug: "vllm-tool-research",
    title: "vLLM Tool Research",
    description:
      "A study of vLLM's core architecture, scheduling mechanism, PagedAttention, and basic CPU-environment installation and usage.",
    publishedAt: "2026-06-05T09:30:00+08:00",
    tags: ["ai-agent", "llm", "infra", "notes"],
    audience:
      "Readers who want a compact technical introduction to vLLM and why it matters for LLM serving.",
    summary:
      "This article introduces vLLM as a high-performance inference and serving engine for large language models. It explains the LLMEngine, scheduler, worker, KV cache management, and the reason PagedAttention improves memory usage.",
    takeaways: [
      "vLLM improves throughput by scheduling requests at iteration level.",
      "PagedAttention borrows ideas from virtual memory to reduce KV-cache waste.",
      "The scheduler and worker separation makes serving behavior easier to reason about.",
      "The article connects inference internals with practical deployment choices.",
    ],
    implementationFocus: [
      "Understand vLLM through its engine, scheduler, worker, and KV-cache management responsibilities.",
      "Study PagedAttention as a memory-management technique, not only as a benchmark result.",
      "Relate low-level serving internals to high-level platform choices such as batching, concurrency, and hardware planning.",
    ],
    useCases: [
      "Preparing to deploy or tune vLLM in a platform environment.",
      "Learning why KV-cache efficiency changes inference throughput.",
      "Comparing vLLM with simpler local inference tools.",
    ],
    whyItMatters:
      "This page is a good entry point for readers who want to see the author's low-level understanding of LLM serving infrastructure.",
    originalPath: "/posts/vllm-tool-research/",
  },
  {
    slug: "getting-started-with-this-blog",
    title: "This Blog Is Getting Serious",
    description:
      "A short starting note explaining why this site is becoming a more real personal homepage and content outlet.",
    publishedAt: "2026-03-26T17:50:00+08:00",
    tags: ["notes", "blog", "ai-agent"],
    audience:
      "First-time visitors who want to understand what this blog is for.",
    summary:
      "This short note marks the shift from a template-like test site to a more personal and useful homepage. The blog will focus on AI Agents, productivity tools, engineering tutorials, deployment notes, and ideas worth keeping.",
    takeaways: [
      "The site is meant to become a real personal homepage, not only an article list.",
      "The content direction is AI Agents, tools, workflows, tutorials, and practical engineering notes.",
      "The goal is to help visitors understand the person behind the work.",
    ],
    implementationFocus: [
      "Make the site useful as a personal knowledge base, portfolio, and technical writing outlet.",
      "Use bilingual entry points so different audiences can understand the same body of work.",
      "Keep the blog grounded in real projects, deployment notes, and workflow experiments.",
    ],
    useCases: [
      "Understanding the direction of this site before reading the technical posts.",
      "Finding the author's main areas of work and future writing themes.",
      "Using the blog as a lightweight portfolio and learning map.",
    ],
    whyItMatters:
      "It gives international visitors the simplest explanation of why this English section exists.",
    originalPath: "/posts/getting-started-with-this-blog/",
    featured: true,
  },
];

export function getEnglishPost(slug: string) {
  return englishPosts.find(post => post.slug === slug);
}

export function getEnglishPostsByTag(tag: string) {
  return englishPosts.filter(post => post.tags.includes(tag));
}

export function getEnglishTags() {
  return Object.entries(
    englishPosts.reduce<Record<string, number>>((tags, post) => {
      post.tags.forEach(tag => {
        tags[tag] = (tags[tag] ?? 0) + 1;
      });
      return tags;
    }, {})
  )
    .map(([tag, count]) => ({
      tag,
      label: englishTagLabels[tag] ?? tag,
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
