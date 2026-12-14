export const profile = {
  name: "Pushpak",
  role: "Builder exploring AI, computer vision, data, and intelligent systems.",
  email: "kumarpushpak1309@gmail.com",
  availability: "Open to internships, collaborations, and ambitious problems.",
  statement: "I use experiments to turn curiosity into useful systems. I care about clear questions, careful data, and work that earns its conclusions.",
  focus: ["Artificial intelligence", "Computer vision", "Machine learning", "Data systems"],
};

export const socialLinks = {
  github: "https://github.com/Pushpak-Cyrus",
  linkedin: "https://www.linkedin.com/in/pushpak-kumar-cyrus/",
  orcid: "https://orcid.org/0009-0004-3637-6760",
  zenodo: "https://doi.org/10.5281/zenodo.24982382",
};

export const archiveGroups = [
  {
    title: "FOUNDATIONAL PAPERS",
    items: [
      { title: "On the Measure of Intelligence", detail: "François Chollet · 2019", href: "https://arxiv.org/abs/1911.01547", why: "A framing for evaluating skill acquisition and generalization." },
      { title: "ARC-AGI-3 Benchmark", detail: "ARC Prize", href: "https://arcprize.org/arc-agi/3", why: "The benchmark context for CYRUS’s interactive exploration study." },
    ],
  },
  {
    title: "METHODS & PROVENANCE",
    items: [
      { title: "CYRUS Graph Explorer", detail: "Source code and run ledger", href: "https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer", why: "Makes the agent implementation and experiment records inspectable." },
      { title: "CYRUS Evidence Archive", detail: "Zenodo · DOI 10.5281/zenodo.24982382", href: "https://doi.org/10.5281/zenodo.24982382", why: "Preserves the evaluation artifacts with a citable identifier." },
    ],
  },
  {
    title: "INSTRUMENTS & STACK",
    items: [
      { title: "Python", detail: "Language documentation", href: "https://docs.python.org/3/", why: "The implementation language used in the graph-exploration experiments." },
      { title: "NetworkX", detail: "Graph analysis library", href: "https://networkx.org/documentation/stable/", why: "A reference for graph concepts and analysis patterns; not listed as a CYRUS dependency." },
      { title: "PyTorch", detail: "Machine learning framework", href: "https://pytorch.org/docs/stable/", why: "A reference for learned model workflows; not listed as a CYRUS dependency." },
    ],
  },
];

export type ResearchDomain = {
  id: "AI" | "VISION" | "DATA" | "SYSTEMS" | "CREATE";
  title: string;
  label: string;
  description: string;
  details: string[];
  status?: string;
  activeResearch?: string;
  connection?: string;
  actionLabel?: string;
  condition: string;
  mode: string;
};

export const researchDomains: ResearchDomain[] = [
  {
    id: "AI",
    title: "AI",
    label: "INTELLIGENCE / LEARNING SYSTEMS",
    description:
      "Exploring how machines can learn patterns, make predictions, and assist human reasoning.",
    details: ["MACHINE LEARNING", "EXPERIMENTATION", "MODEL THINKING", "EVALUATION"],
    status: "EXPLORING",
    condition: "EXPLORING",
    mode: "MODEL THINKING",
  },
  {
    id: "VISION",
    title: "VISION",
    label: "COMPUTER VISION / VISUAL UNDERSTANDING",
    description:
      "Investigating how visual systems extract meaning from images, and where human judgment remains necessary.",
    details: ["IMAGE DATA", "CLASSIFICATION", "DATA QUALITY", "HUMAN JUDGMENT"],
    activeResearch: "VIRIDITAS",
    actionLabel: "OPEN VIRIDITAS →",
    condition: "INVESTIGATING",
    mode: "VISUAL ANALYSIS",
  },
  {
    id: "DATA",
    title: "DATA",
    label: "EVIDENCE / DATA QUALITY",
    description:
      "Treating data preparation as part of the research itself, not merely a step before modeling.",
    details: ["DATASETS", "PREPROCESSING", "LABEL NORMALIZATION", "DUPLICATE LEAKAGE"],
    connection: "VIRIDITAS",
    actionLabel: "EXPLORE VIRIDITAS →",
    condition: "QUESTIONING",
    mode: "DATA AUDIT",
  },
  {
    id: "SYSTEMS",
    title: "SYSTEMS",
    label: "STRUCTURE / ENGINEERING",
    description:
      "Building technical structures that keep experiments, interfaces, and ideas understandable.",
    details: ["WEB APPLICATIONS", "DATA PIPELINES", "INTERACTIVE SYSTEMS", "SOFTWARE STRUCTURE"],
    status: "BUILDING",
    condition: "BUILDING",
    mode: "SYSTEM DESIGN",
  },
  {
    id: "CREATE",
    title: "CREATE",
    label: "INTERACTION / COMMUNICATION",
    description:
      "Turning complex ideas into interfaces, visual systems, and experiences that people can actually understand.",
    details: ["INTERACTION", "VISUAL DESIGN", "EXPERIMENTAL INTERFACES", "COMMUNICATION"],
    status: "MAKING",
    condition: "MAKING",
    mode: "EXPERIMENTAL FORM",
  },
];

export const observationSteps = [
  {
    step: "OBSERVATION",
    description: "Start with what is actually visible.",
    trace: "In CYRUS, the reset behavior at action count zero changed how a run had to be interpreted.",
  },
  {
    step: "QUESTION",
    description: "Turn curiosity into something testable.",
    trace: "CYRUS asked how far graph exploration could go in instruction-free ARC-AGI-3 games.",
  },
  {
    step: "EVIDENCE",
    description: "Use data, references, and results to constrain the answer.",
    trace: "The CYRUS run ledger ties evaluation results to run IDs, source tags, and commits.",
  },
  {
    step: "EXPERIMENT",
    description: "Build something that can challenge the assumption.",
    trace: "A breadth-first oracle provided a diagnostic path-length comparison for three games.",
  },
  {
    step: "INTERPRETATION",
    description: "Ask what the result actually means.",
    trace: "The search-order change completed the same number of games but had a lower mean scorecard.",
  },
  {
    step: "FORM",
    description: "Turn the useful insight into a system, interface, or artifact.",
    trace: "The CYRUS repository and evidence archive preserve code, runs, and documented limits.",
  },
];

export const experiments = [
  { id: "viriditas", code: "EXP_001", title: "VIRIDITAS", type: "Computer vision / research", summary: "A study in seeing the living world more clearly.", tags: ["Vision", "Data", "Ecology"], status: "ACTIVE" },
  { id: "arc-agi-3-graph-explorer", code: "EXP_002", title: "ARC-AGI-3 GRAPH EXPLORER", type: "Agent research / state-space search", summary: "I tested how far graph exploration could go on puzzle games without instructions—and documented where it broke.", tags: ["Python", "Search", "Graph exploration", "Evaluation"], status: "RESEARCH COMPLETE", href: "https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer", visible: true },
  { id: "future-03", code: "EXP_003", title: "FIELD NOTES", type: "Future experiment", summary: "DRAFT / DORMANT", tags: ["Creative tech"], status: "DRAFT", visible: false },
];

export const notebookEntries = [
  { id: "observation-before-optimization", date: "FIELD NOTE / 001", title: "Observation before optimization", excerpt: "The full note is being prepared.", visible: false, published: false, type: "OBSERVATION", status: "DOCUMENTING" },
  { id: "what-failure-teaches", date: "FIELD NOTE / 002", title: "What failure teaches", excerpt: "The full note is being prepared.", visible: true, published: false, type: "FAILURE", status: "UNRESOLVED" },
  { id: "signal-noise", date: "FIELD NOTE / 003", title: "Signal / noise", excerpt: "The full note is being prepared.", visible: false, published: false, type: "REFLECTION", status: "ACTIVE" },
];

export const discoveryNodes = [
  { id: "ai", kind: "domain", label: "AI", summary: "Exploring learning systems, pattern discovery, and machine reasoning.", x: 15, y: 30, links: ["vision", "ml", "viriditas", "arc-explorer"] },
  { id: "vision", kind: "domain", label: "COMPUTER VISION", summary: "Studying visual patterns while keeping data quality and human judgment in view.", x: 39, y: 18, links: ["ai", "data", "viriditas"] },
  { id: "ml", kind: "domain", label: "MACHINE LEARNING", summary: "Connecting model behavior to evaluation, representation, and the evidence behind a result.", x: 55, y: 43, links: ["ai", "data", "systems", "viriditas", "arc-explorer"] },
  { id: "data", kind: "domain", label: "DATA", summary: "Treating collection, labels, preprocessing, and leakage checks as research decisions.", x: 72, y: 25, links: ["vision", "ml", "viriditas", "systems"] },
  { id: "systems", kind: "domain", label: "SYSTEMS", summary: "Building technical structures that keep experiments and their provenance understandable.", x: 79, y: 67, links: ["ml", "creative", "data", "arc-explorer"] },
  { id: "creative", kind: "domain", label: "CREATIVE TECH", summary: "Using interfaces and visual communication to make complex work easier to explore.", x: 35, y: 74, links: ["systems", "viriditas"] },
  { id: "viriditas", kind: "project", label: "VIRIDITAS", summary: "A computer-vision study of ecological imagery; several methods remain undocumented.", x: 54, y: 62, links: ["ai", "vision", "data", "creative", "ml"] },
  { id: "arc-explorer", kind: "project", label: "ARC GRAPH EXPLORER", summary: "A local study of graph search on instruction-free ARC-AGI-3 games.", x: 20, y: 56, links: ["ai", "ml", "systems"] },
];

export const discoveryNotebookLinks: Record<string, string[]> = {
  ai: ["what-failure-teaches"],
  ml: ["what-failure-teaches"],
  systems: ["what-failure-teaches"],
};
