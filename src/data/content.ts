/**
 * Verified portfolio content.
 *
 * Every figure and claim here was checked against a primary source:
 * CTFtime, the GitHub API, raw repository files, or team-hunter.tech.
 * Nothing is inferred. Where a number moves over time (CTF ratings) the
 * snapshot date is recorded alongside it.
 */

export const IDENTITY = {
  name: "Martin Rozariyo I",
  shortName: "Martin Rozariyo",
  handle: "R0z4r1y0",
  role: "Offensive Security · Security Engineering",
  location: "Coimbatore, India",
  school: "Amrita Vishwa Vidyapeetham",
  degree: "B.Tech, Cybersecurity",
  cohort: "ASE '27",
  email: "rozariyomartin@gmail.com",
  tagline:
    "I break web applications on purpose, then write the tooling to do it faster.",
  summary:
    "Offensive security practitioner working across web application security, " +
    "network and memory forensics, applied cryptography, and CTF challenge " +
    "design. Co-founder of Team Hunter, an academic CTF team from Amrita " +
    "Vishwa Vidyapeetham.",
} as const;

export const LINKS = {
  github: "https://github.com/rozariyomartin",
  linkedin: "https://www.linkedin.com/in/martin-rozariyo-i-b47b6b288/",
  ctftime: "https://ctftime.org/user/221722",
  teamCtftime: "https://ctftime.org/team/375677",
  teamSite: "https://team-hunter.tech/",
  teamLinkedin: "https://www.linkedin.com/company/hunt3r/",
  tryhackme: "https://tryhackme.com/p/rozariyomartin",
  hackthebox:
    "https://profile.hackthebox.com/profile/019c7e52-f598-724e-8156-7c856c19a68b",
  email: "mailto:rozariyomartin@gmail.com",
} as const;

/* ------------------------------------------------------------------ *
 * Offensive security methodology — the spine of the whole site.
 * Ordered the way an engagement actually runs.
 * ------------------------------------------------------------------ */
export const DOCTRINE = [
  {
    id: "enumerate",
    index: "01",
    phase: "Enumeration",
    claim: "Enumerate depth, not just breadth.",
    detail:
      "Endpoint extraction from HTML and JavaScript, parameter discovery, " +
      "API surface mapping, authentication flows, and authorisation " +
      "boundaries. Most web bugs live between two endpoints that were " +
      "assumed to trust each other.",
    outputs: ["endpoint graph", "auth flows", "privilege boundaries"],
    signal: "surface",
  },
  {
    id: "probe",
    index: "02",
    phase: "Analysis",
    claim: "Classify before exploiting.",
    detail:
      "Reflected XSS, open redirect, SSRF sinks, IDOR and broken object " +
      "level authorisation, authentication bypass, and common " +
      "misconfigurations — confirmed against real behaviour, not assumed " +
      "from a scanner signature.",
    outputs: ["reproduction", "impact model", "false-positive removal"],
    signal: "surface",
  },
  {
    id: "exploit",
    index: "03",
    phase: "Exploitation",
    claim: "Prove the chain, then measure the blast radius.",
    detail:
      "Chain primitives instead of collecting them. A reflected XSS and a " +
      "cross-origin state change are two findings on their own — composed, " +
      "they become session theft. Every chain is written up so the " +
      "offender can patch it.",
    outputs: ["exploit chain", "session impact", "patch guidance"],
    signal: "signal",
  },
  {
    id: "pivot",
    index: "04",
    phase: "Post-Exploitation",
    claim: "Credentials are a graph, not a list.",
    detail:
      "Privilege escalation on Linux and Windows, Active Directory paths, " +
      "credential and token harvesting, lateral movement, and persistence " +
      "checks — all constrained to what the engagement actually authorises.",
    outputs: ["escalation paths", "trust graph", "containment advice"],
    signal: "signal",
  },
  {
    id: "report",
    index: "05",
    phase: "Reporting",
    claim: "A finding nobody can reproduce is not a finding.",
    detail:
      "Full reproduction steps, evidence, impact framed in business terms, " +
      "and a concrete remediation. Same discipline applied to CTF challenge " +
      "design: fair, non-guessy, analysis-driven.",
    outputs: ["repro steps", "impact framing", "remediation"],
    signal: "surface",
  },
] as const;

/* ------------------------------------------------------------------ *
 * Case studies — expanded in place on the site.
 * Sourced from the actual repositories.
 * ------------------------------------------------------------------ */
export type Project = {
  id: string;
  index: string;
  name: string;
  kind: string;
  year: string;
  status: string;
  headline: string;
  summary: string;
  repo?: string;
  /** Set when the project is a fork — the original author is credited. */
  upstream?: string;
  stack: string[];
  problem: string;
  approach: string[];
  architecture?: { label: string; detail: string }[];
  outcomes: string[];
  lesson: string;
  diagram: "pipeline" | "chain";
};

export const PROJECTS: Project[] = [
  {
    id: "bbscan",
    index: "01",
    name: "bbscan",
    kind: "Security tooling · Python",
    year: "2026",
    status: "Open source",
    headline: "A recon CLI that keeps its receipts.",
    summary:
      "Most recon tooling either swallows everything into a wall of JSON " +
      "or throws it away between runs. bbscan is deliberately narrow: it " +
      "collects, persists, and lets you re-scan what it already knows.",
    repo: "https://github.com/rozariyomartin/bbscan",
    stack: ["Python", "SQLite", "asyncio", "argparse", "pytest"],
    problem:
      "The bottleneck on a fresh authorised target is never the scan — it " +
      "is context. You spend the first hour collecting subdomains, finding " +
      "out what actually answers, pulling endpoints out of pages and " +
      "JavaScript, and then you lose all of it, so the second pass starts " +
      "from zero.",
    approach: [
      "Four verbs only — recon, scan, full, plus config loading — so the " +
        "workflow is legible without reading the source.",
      "Split recon into passive and active modes, and degrade gracefully " +
        "when subfinder, amass, or nuclei are missing instead of aborting.",
      "Persist every finding into SQLite so a second pass has memory: " +
        "re-scan what was already collected rather than re-collecting it.",
      "Extract endpoints from both HTML and JavaScript, since the " +
        "interesting surface in modern apps is usually in the bundle.",
      "Score and prioritise collected targets instead of dumping them in " +
        "discovery order.",
    ],
    architecture: [
      {
        label: "cli.py",
        detail: "argparse subcommands, config resolution, domain validation",
      },
      { label: "recon/", detail: "subdomains · live_hosts · endpoints" },
      { label: "scanners/", detail: "basic checks · optional nuclei handoff" },
      {
        label: "storage.py",
        detail: "SQLite: subdomains, live_hosts, endpoints, vulnerabilities",
      },
      {
        label: "prioritization.py",
        detail: "ranks what was found by likely value",
      },
      { label: "utils/", detail: "domain validation, logging setup" },
    ],
    outcomes: [
      "Passive and active subdomain enumeration with live host probing",
      "Endpoint extraction from HTML and JavaScript bundles",
      "Checks for reflected XSS, open redirect, SSRF sinks, and common misconfigurations",
      "SSRF verification is sink-identification by default; active out-of-band only with a callback configured",
      "YAML or JSON config, plus a test suite and packaging via pyproject",
    ],
    lesson:
      "A tool that forgets everything between runs makes you slower, not " +
      "faster. Persistence is the feature.",
    diagram: "pipeline",
  },
  {
    id: "redcalibur",
    index: "02",
    name: "RedCalibur",
    kind: "Open-source fork · CI/CD and deployment",
    year: "2025",
    status: "Maintained fork",
    headline: "Someone else's AI recon toolkit. I made it build and deploy.",
    summary:
      "RedCalibur is PraneeshRV's AI-powered OSINT red-teaming toolkit. I " +
      "forked it to fix what stopped it building, wired the backend into a " +
      "real CI pipeline, and put a live deployment behind it. The " +
      "reconnaissance work is theirs; the plumbing is mine.",
    repo: "https://github.com/rozariyomartin/RedCalibur",
    upstream: "https://github.com/PraneeshRV/RedCalibur",
    stack: [
      "Python",
      "FastAPI",
      "GitHub Actions",
      "safety",
      "flake8",
      "Vercel",
    ],
    problem:
      "The upstream project would not build for me. The CI workflow called a " +
      "deprecated safety check, the workflow referenced an API folder path " +
      "that no longer existed, and the API modules had syntax and lint " +
      "errors that stopped the job before any test could run. There was also " +
      "no deployment path at all.",
    approach: [
      "Fix the build first — nothing else matters until CI can go green.",
      "Correct the API folder references the workflow was resolving against.",
      "Replace the deprecated safety check rather than pinning the old one.",
      "Clean up syntax and lint across the API package, and add a .flake8 " +
        "config so the rules are declared instead of remembered.",
      "Add vercel.json and DEPLOYMENT.md so there is a documented path from " +
        "a fork to a running instance.",
    ],
    architecture: [
      {
        label: ".github/workflows/ci.yml",
        detail: "lint, safety scan, API checks",
      },
      {
        label: "api/",
        detail: "app.py · run.py · index.py — the FastAPI surface",
      },
      {
        label: "redcalibur/config.py",
        detail: "runtime configuration resolution",
      },
      { label: "vercel.json", detail: "deployment + rewrite configuration" },
      { label: "DEPLOYMENT.md", detail: "fork-to-live deployment path" },
    ],
    outcomes: [
      "14 commits ahead of the fork point, all build and deployment",
      "CI runs clean: lint, dependency safety scan, API checks",
      "A documented deployment path, and a live Vercel instance",
      "CHANGES.md records what changed relative to upstream",
    ],
    lesson:
      "Committing node_modules — roughly 11,500 of the 12,000 lines in those " +
      "commits are vendored dependencies, not my code. The repository history " +
      "is a fair record of what I did and, more usefully, of what I got " +
      "wrong first.",
    diagram: "chain",
  },
] as const;

/* ------------------------------------------------------------------ *
 * CTF writeups — four, all verified against the repositories themselves.
 * ------------------------------------------------------------------ */
export type Note = {
  id: string;
  title: string;
  event: string;
  year: string;
  category: "Forensics" | "Network" | "Crypto" | "Web" | "Hardware" | "Misc";
  /** Authored or solved — stated, never implied. */
  role: "Author" | "Solve";
  blurb: string;
  /** Deep link to the actual writeup file. */
  repo: string;
  /** Ordered pipeline stages — the actual solve chain. */
  stages: string[];
  /** The single technical insight worth remembering. */
  insight: string;
  artefact: "nmea" | "sig" | "zw" | "wheels";
};

/**
 * The L3m0nCTF entries carry `role: "Author"` because the writeups say so —
 * Martin designed those challenges. The 0xfun and KICTF entries are solves.
 * The rest of the season's writeups are on the team archive; see
 * TEAM.writeups.
 */
export const NOTES: Note[] = [
  {
    id: "cicada-archives",
    title: "The Cicada Archives",
    event: "L3m0nCTF 2025",
    year: "2025",
    category: "Forensics",
    role: "Author",
    blurb:
      "A document that looks untouched carries a payload in the only place " +
      "nobody diffs. Written as a challenge, then solved the long way round.",
    repo: "/writeups/the-cicada-archives",
    stages: [
      "footer.xml carries a run of characters with no width",
      "U+200C and U+200D — both invisible, both legal in the schema",
      "U+200C is 0, U+200D is 1; eight bits make a byte",
      "The bytes spell a password: morseindocx",
      "evidence.zip opens; the rest is network traffic and reassembly",
    ],
    insight:
      "A container that renders identically to the original is not evidence " +
      "of being unmodified. Compare the bytes, not the page.",
    artefact: "zw",
  },
  {
    id: "rotating-shadows",
    title: "Rotating Shadows",
    event: "L3m0nCTF 2025",
    year: "2025",
    category: "Crypto",
    role: "Author",
    blurb:
      "No ciphertext to crack. The cipher is described in plain language, " +
      "hidden behind an acrostic and a paste, and has to be rebuilt first.",
    repo: "/writeups/rotating-shadows",
    stages: [
      "One sentence in the prompt is not ciphertext — it is an instruction",
      "Initials of each word: N L V b a r g u",
      "NLVbargu is not a key; it is a path",
      "The paste holds the missing spec: two wheels and their mutations",
      "Simulate the run — the state depends on every previous step",
    ],
    insight:
      "When brute force does nothing, the puzzle is not the ciphertext. It " +
      "is whatever you have not yet decided to read.",
    artefact: "wheels",
  },
  {
    id: "digital-transition",
    title: "Digital Transition",
    event: "0xfun CTF 2026",
    year: "2026",
    category: "Hardware",
    role: "Solve",
    blurb:
      "A raw HDMI capture, and the realisation that it is not an image at " +
      "all — it is a frame buffer with a header.",
    repo: "/writeups/digital-transition",
    stages: [
      "The capture opens as an image and is not one",
      "216-byte header in front of the pixel data",
      "Blanking intervals are part of the signal, not padding",
      "Strip the header, respect the blanking, reassemble the frame",
      "One channel carries the payload; the rest is scenery",
    ],
    insight:
      "Before treating a capture as media, check whether it is media. " +
      "A fixed header size is the give-away.",
    artefact: "sig",
  },
  {
    id: "catch-the-wind",
    title: "Catch the Wind",
    event: "KICTF 2026",
    year: "2026",
    category: "Misc",
    role: "Solve",
    blurb:
      "GPS coordinates hidden in a packet capture — and one attacker " +
      "spoofing the plot to mislead everyone looking at it.",
    repo: "/writeups/catch-the-wind",
    stages: [
      "capture.pcap looks like ordinary network noise",
      "Repeated $GPGGA sentences throughout the stream",
      "Checksum filtering separates the real fixes from the injected ones",
      "Legitimate entries cluster; the attacker's do not",
      "Plot what survives and the route draws itself",
    ],
    insight:
      "Spoofed data is usually betrayed by its own consistency check. " +
      "Filter on the checksum before you trust the coordinates.",
    artefact: "nmea",
  },
] as const;

/* ------------------------------------------------------------------ *
 * Trajectory
 * ------------------------------------------------------------------ */
export const TIMELINE = [
  {
    marker: "2024",
    title: "Fundamentals",
    body:
      "Networking, Linux internals, and the OWASP Top 10, built properly " +
      "rather than memorised. The base you actually debug from later.",
  },
  {
    marker: "2025 · Mar",
    title: "First flags",
    body:
      "Joined CTFtime and started competing. Web challenges first, then " +
      "forensics — where the noise-to-signal problem kept me hooked.",
  },
  {
    marker: "2025",
    title: "Team Hunter",
    body:
      "Co-founded an academic CTF team from Amrita Vishwa Vidyapeetham, " +
      "Coimbatore. Built the internal culture around publishing writeups " +
      "after every event.",
  },
  {
    marker: "2025 · Nov",
    title: "L3m0nCTF 2025",
    body:
      "Designed challenges across forensics, cryptography, and OSINT, " +
      "then published post-event analyses. The first time the question " +
      "flipped: how do you make something genuinely hard but fair?",
  },
  {
    marker: "2026",
    title: "Forensics and hardware",
    body:
      "Deepened into signal work — RF captures, ICMP covert channels, SSTV, " +
      "HDMI reconstruction, NMEA streams — and started writing tools " +
      "instead of only running them.",
  },
  {
    marker: "Now",
    title: "Building the tooling",
    body:
      "Writing security tools, studying CVE internals rather than just " +
      "executing them, and looking for a team that takes offensive work " +
      "seriously.",
  },
] as const;

export const NAV = [
  { id: "doctrine", label: "Doctrine" },
  { id: "work", label: "Work" },
  { id: "field", label: "Field notes" },
  { id: "arena", label: "CTF" },
  { id: "toolkit", label: "Toolkit" },
  { id: "path", label: "Path" },
  { id: "contact", label: "Contact" },
] as const;

/* ------------------------------------------------------------------ *
 * Team Hunter — standings snapshot from CTFtime.
 * ------------------------------------------------------------------ */
export type Finish = {
  place: number;
  event: string;
  /** Only set where a writeup actually exists — verified, never guessed. */
  url?: string;
};

export const TEAM = {
  name: "Team Hunter",
  alias: "Te@/\\/\\ #unter",
  role: "Co-founder",
  institution: "Amrita Vishwa Vidyapeetham, Coimbatore",
  overallPlace: 104,
  countryPlace: 8,
  overallPoints: "375.333",
  season: 2026,
  /** Snapshot date — ratings move, so the number is always dated. */
  snapshot: "29 Sep 2026",
  site: LINKS.teamSite,
  ctftime: LINKS.teamCtftime,
  /** Every writeup, rendered on this site. */
  writeups: "/writeups",
  /** Top finishes for the season, ordered by place.
   *  `url` is present only where a writeup actually exists — verified against
   *  the team archive, not guessed. */
  finishes: [
    {
      place: 1,
      event: "SecLeaf Q2 CTF 2026",
      url: "https://rozariyomartin.notion.site/ebd//36a41764502f80a5867dd6830185ee8b",
    },
    { place: 3, event: "Hackअस्त्र" },
    {
      place: 3,
      event: "RAMunchers CTF",
      url: "https://rozariyomartin.notion.site/ebd//36341764502f80b5a8efe9e018912bdb",
    },
    { place: 4, event: "ZeroDay Heist 2026" },
    { place: 4, event: "bhackari CTF 2026" },
    { place: 4, event: "HASBLCTF26" },
    { place: 4, event: "CREST CTF" },
    { place: 5, event: "CryptoNite CTF 2026" },
    { place: 6, event: "plfanzen CFT 2026" },
    { place: 7, event: "0xV01D CTF 2026" },
    { place: 10, event: "DalCTF 2026" },
    { place: 13, event: "Hack for a Change 2026 May" },
  ] satisfies readonly Finish[],
} as const;

export const CTF_PROFILE = {
  handle: IDENTITY.handle,
  since: "Capturing flags since March 2025",
  /** Exactly as listed on CTFtime. */
  strengths: [
    "Forensics",
    "Stego",
    "Crypto",
    "Misc",
    "Forensic + Crypto",
    "OSINT",
    "Web",
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Toolkit — a working set, not a skills matrix.
 * ------------------------------------------------------------------ */
export const TOOLKIT = [
  {
    group: "Offensive",
    items: [
      { name: "Burp Suite", note: "Proxy, repeater, scanner" },
      { name: "ffuf / gobuster", note: "Content and parameter discovery" },
      { name: "sqlmap", note: "Injection testing" },
      { name: "Nuclei", note: "Template-driven verification" },
      { name: "Hydra", note: "Credential testing, authorised only" },
    ],
  },
  {
    group: "Network",
    items: [
      { name: "Nmap", note: "Service and script scanning" },
      { name: "Wireshark", note: "PCAP analysis, protocol reconstruction" },
      { name: "multimon-ng", note: "Modem signal decoding" },
      { name: "tcpdump / dig", note: "Baseline capture and resolution" },
    ],
  },
  {
    group: "Forensics",
    items: [
      { name: "binwalk", note: "Embedded file extraction" },
      { name: "exiftool", note: "Metadata — keys hide here" },
      { name: "steghide", note: "Passphrase-gated steganography" },
      { name: "Volatility", note: "Memory analysis" },
      { name: "StegSolve", note: "Colour-plane separation" },
    ],
  },
  {
    group: "Languages",
    items: [
      { name: "Python", note: "Exploit and analysis scripts" },
      { name: "SageMath", note: "Finite-field algebra" },
      { name: "JavaScript", note: "Client-side analysis" },
      { name: "Bash", note: "Pipeline glue and automation" },
      { name: "SQL", note: "Injection and data modelling" },
    ],
  },
  {
    group: "Concepts",
    items: [
      { name: "OWASP Top 10", note: "Web application risk classes" },
      {
        name: "Active Directory",
        note: "Trust paths and privilege escalation",
      },
      { name: "Binary analysis", note: "x86, reversing, exploitation" },
      { name: "Applied cryptography", note: "Structural weakness analysis" },
      { name: "Networking", note: "TCP/IP, DNS, capture analysis" },
    ],
  },
] as const;
