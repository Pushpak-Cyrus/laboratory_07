"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import {
  discoveryNodes,
  discoveryNotebookLinks,
  archiveGroups,
  experiments,
  notebookEntries,
  observationSteps,
  profile,
  researchDomains,
  socialLinks,
} from "./data";
import { GithubContribution } from "./GithubContribution";
import { ArcVisuals } from "./ArcVisuals";

const nav = [
  "profile",
  "observe",
  "experiments",
  "notebook",
  "archive",
  "contact",
] as const;

const navLabels = {
  profile: "PROFILE",
  observe: "OBSERVE",
  experiments: "EXPERIMENT",
  notebook: "NOTEBOOK",
  archive: "ARCHIVE",
  contact: "CONTACT",
};

const domainSections: Record<"AI" | "VISION" | "DATA" | "SYSTEMS" | "CREATE", readonly Section[]> = {
  AI: ["observe", "experiments"],
  VISION: ["experiments"],
  DATA: ["experiments", "notebook"],
  SYSTEMS: ["experiments", "archive"],
  CREATE: ["observe"],
};

type Section = (typeof nav)[number];

function formatClock(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

function isSection(value: string): value is Section {
  return (nav as readonly string[]).includes(value);
}

function parseHashRoute(): { section: Section; project?: "viriditas" | "arc-explorer" } | null {
  const [sectionPart, projectPart] = window.location.hash.replace(/^#/, "").split("/");
  if (sectionPart === "experiments" && projectPart === "viriditas") return { section: "experiments", project: "viriditas" };
  if (sectionPart === "experiments" && projectPart === "arc-agi-3") return { section: "experiments", project: "arc-explorer" };
  return isSection(sectionPart) ? { section: sectionPart } : null;
}

function mark(text: string) {
  return <span className="mark">{text}</span>;
}

function MagneticButton({
  children,
  className,
  onClick,
  reduceMotion,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  reduceMotion: boolean | null;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    setOffset({ x: relX * 0.22, y: relY * 0.3 });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      type="button"
      className={className}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 150, damping: 14, mass: 0.4 }}
    >
      {children}
    </motion.button>
  );
}

function ResearchTrail({ trail, onNavigate, onHome, onProject }: { trail: string[]; onNavigate: (section: Section) => void; onHome: () => void; onProject: (project: "viriditas" | "arc-explorer") => void }) {
  const visible = trail.slice(-4);
  return (
    <div className="research-trail" aria-live="polite">
      <p className="panel-label">TRACE / CURRENT SESSION</p>
      <div className="research-trail__items">
        {trail.length > visible.length && <span className="research-trail__ellipsis" aria-label="Earlier visited sections">…</span>}
        {visible.map((item, index) => (
          <span key={`${item}-${index}`}>
            <button type="button" className={index === visible.length - 1 ? "current" : ""} aria-current={index === visible.length - 1 ? "page" : undefined} onClick={() => item === "ENTRY" ? onHome() : item === "VIRIDITAS" ? onProject("viriditas") : item === "CYRUS" ? onProject("arc-explorer") : isSection(item.toLowerCase()) && onNavigate(item.toLowerCase() as Section)}>{item}</button>
            {index < visible.length - 1 ? <i aria-hidden="true">→</i> : null}
          </span>
        ))}
      </div>
    </div>
  );
}

type SessionEvent = {
  time: string;
  type: string;
  message: string;
};

export function Laboratory() {
  const [entered, setEntered] = useState(false);
  const [section, setSection] = useState<Section>("observe");
  const [statusOpen, setStatusOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [caseStudy, setCaseStudy] = useState(false);
  const [caseStudyProject, setCaseStudyProject] = useState<"viriditas" | "arc-explorer">("viriditas");
  const [arcPage, setArcPage] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [showTerminalHint, setShowTerminalHint] = useState(false);
  const [clockTime, setClockTime] = useState("--:--");
  const [trail, setTrail] = useState<string[]>(["ENTRY"]);
  const [sessionEvents, setSessionEvents] = useState<SessionEvent[]>([
    { time: "--:--", type: "SYSTEM", message: "SESSION INITIALIZED" },
    { time: "--:--", type: "NODE", message: "RESEARCH NODE 07 ACTIVE" },
  ]);

  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateClock = () => setClockTime(formatClock());
    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    const timestamp = formatClock();
    setSessionEvents((events) => events.map((event) => ({ ...event, time: timestamp })));
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (caseStudy && caseStudyProject === "viriditas") {
      document.title = "VIRIDITAS Case Study — LABORATORY_07";
    } else if (caseStudy) {
      document.title = `${arcPages[arcPage]?.title ?? "CYRUS"} — ARC-AGI-3 Graph Explorer — LABORATORY_07`;
    } else if (entered) {
      document.title = `${navLabels[section]} — LABORATORY_07`;
    } else {
      document.title = "THE EXPERIMENT — LABORATORY_07";
    }
  }, [arcPage, caseStudy, caseStudyProject, entered, section]);

  const addEvent = (type: string, message: string) => {
    const time = formatClock();

    setSessionEvents((prev) => [{ time, type, message }, ...prev].slice(0, 5));
  };

  const addTrail = (next: string) => {
    setTrail((prev) => {
      const last = prev[prev.length - 1];
      if (last === next) return prev;
      return [...prev, next].slice(-6);
    });
  };

  useEffect(() => {
    const route = parseHashRoute();
    if (route) {
      setEntered(true);
      setHasNavigated(true);
      setSection(route.section);
      if (route.project) {
        setCaseStudyProject(route.project);
        setCaseStudy(true);
        setTrail(["ENTRY", "EXPERIMENTS", route.project === "viriditas" ? "VIRIDITAS" : "CYRUS"]);
      } else {
        setTrail(["ENTRY", route.section.toUpperCase()]);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const route = parseHashRoute();
      if (route) {
        setEntered(true);
        setHasNavigated(true);
        setSection(route.section);
        setCaseStudy(!!route.project);
        if (route.project) setCaseStudyProject(route.project);
      } else {
        setCaseStudy(false);
        setEntered(false);
        setHasNavigated(false);
        setTrail(["ENTRY"]);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const go = (next: Section) => {
    setSection(next);
    setCaseStudy(false);
    setHasNavigated(true);
    addTrail(next.toUpperCase());
    addEvent("SECTION", `${next.toUpperCase()} ACCESSED`);

    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, "", `#${next}`);
    }

    setTimeout(() => {
      sectionRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 20);
  };

  const openProjectCase = (project: "viriditas" | "arc-explorer") => {
    const projectLabel = project === "viriditas" ? "VIRIDITAS" : "CYRUS";
    const routeSlug = project === "viriditas" ? "viriditas" : "arc-agi-3";
    setEntered(true);
    setHasNavigated(true);
    setSection("experiments");
    setCaseStudyProject(project);
    setCaseStudy(true);
    addTrail("EXPERIMENTS");
    addTrail(projectLabel);
    addEvent("CASE", `${projectLabel} OPENED`);
    window.history.pushState(null, "", `#experiments/${routeSlug}`);
    window.setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 20);
  };

  const returnToExperiments = () => {
    setCaseStudy(false);
    setSection("experiments");
    setHasNavigated(true);
    addTrail("EXPERIMENTS");
    window.history.pushState(null, "", "#experiments");
  };

  const openNotebookEntry = (entryId: string) => {
    go("notebook");
    window.setTimeout(() => document.getElementById(entryId)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }), 120);
  };

  useEffect(() => {
    if (!entered) return;

    let seen = false;
    try {
      seen = window.localStorage.getItem("lab07-terminal-hint-seen") === "1";
    } catch {
      /* localStorage unavailable — skip the hint rather than break entry */
    }

    if (seen) return;

    const showTimer = setTimeout(() => setShowTerminalHint(true), 3200);
    const hideTimer = setTimeout(() => {
      setShowTerminalHint(false);
      try {
        window.localStorage.setItem("lab07-terminal-hint-seen", "1");
      } catch {
        /* ignore */
      }
    }, 9200);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [entered]);

  useEffect(() => {
    if (!terminalOpen) return;
    setShowTerminalHint(false);
    try {
      window.localStorage.setItem("lab07-terminal-hint-seen", "1");
    } catch {
      /* ignore */
    }
  }, [terminalOpen]);

  const enterLab = useCallback(() => {
    setEntered(true);
    if (!window.location.hash) {
      window.history.pushState(null, "", `#${section}`);
    }
  }, [section]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "Escape") {
        setTerminalOpen(false);
        setStatusOpen(false);
        return;
      }

      if (isTyping) return;

      if (event.key.toLowerCase() === "e" && !entered) {
        enterLab();
      }

      if (event.key.toLowerCase() === "t" && entered) {
        setTerminalOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [entered, enterLab]);

  return (
    <main className="lab-shell">
      <AnimatePresence mode="wait">
        {!entered ? (
          <Entry
            key="entry"
            onEnter={enterLab}
            onNavigate={(next) => {
              setEntered(true);
              setHasNavigated(true);
              go(next);
            }}
            onStatus={() => setStatusOpen(!statusOpen)}
            statusOpen={statusOpen}
            clockTime={clockTime}
            onArcCase={() => openProjectCase("arc-explorer")}
            onCase={() => openProjectCase("viriditas")}
            sessionEvents={sessionEvents}
          />
        ) : (
          <motion.div
            key="lab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
            }}
          >
            <Header
              section={section}
              onNavigate={go}
              onTerminal={() => setTerminalOpen(true)}
              onHome={() => {
                setTerminalOpen(false);
                setCaseStudy(false);
                setEntered(false);
                setHasNavigated(false);
                setTrail(["ENTRY"]);
                window.history.pushState(null, "", window.location.pathname + window.location.search);
              }}
            />

            <ResearchTrail trail={trail} onNavigate={go} onProject={openProjectCase} onHome={() => {
              setTerminalOpen(false);
              setCaseStudy(false);
              setEntered(false);
              setHasNavigated(false);
              setTrail(["ENTRY"]);
              window.history.pushState(null, "", window.location.pathname + window.location.search);
            }} />

            {!hasNavigated && (
              <section className="lab-intro">
                <p className="eyebrow">LABORATORY_07 / OPEN SESSION</p>

                <h1>
                  Make the invisible
                  <br />
                  legible.
                </h1>

                <p>
                  A living record of questions, experiments, failures, and
                  things still in motion.
                </p>

                <button
                  className="text-button"
                  onClick={() => go("experiments")}
                >
                  VIEW ACTIVE EXPERIMENTS <b>↘</b>
                </button>
              </section>
            )}

            <div ref={sectionRef}>
              {caseStudy ? (
                caseStudyProject === "viriditas" ? (
                  <Viriditas onBack={returnToExperiments} />
                ) : (
                  <ArcExplorer pageIndex={arcPage} onBack={returnToExperiments} onPageChange={setArcPage} />
                )
              ) : (
                <SectionView
                  section={section}
                  onProjectCase={openProjectCase}
                  onOpenNotebook={openNotebookEntry}
                />
              )}
            </div>

            <Footer />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {terminalOpen && (
          <Terminal
            onClose={() => setTerminalOpen(false)}
            onNavigate={go}
            onOpenProject={(project) => { setTerminalOpen(false); openProjectCase(project); }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTerminalHint && !terminalOpen && (
          <motion.button
            type="button"
            className="terminal-hint"
            onClick={() => {
              setTerminalOpen(true);
              setShowTerminalHint(false);
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            TRY THE TERMINAL — PRESS <kbd>T</kbd>
          </motion.button>
        )}
      </AnimatePresence>
    </main>
  );
}

function Entry({
  onEnter,
  onNavigate,
  onStatus,
  statusOpen,
  onCase,
  onArcCase,
  clockTime,
  sessionEvents,
}: {
  onEnter: () => void;
  onNavigate: (section: Section) => void;
  onStatus: () => void;
  statusOpen: boolean;
  onCase: () => void;
  onArcCase: () => void;
  clockTime: string;
  sessionEvents: SessionEvent[];
}) {
  const [focus, setFocus] = useState<"AI" | "VISION" | "DATA" | "SYSTEMS" | "CREATE" | null>(null);
  const activeDomain = focus ? researchDomains.find((domain) => domain.id === focus) ?? null : null;
  const reduceMotion = useReducedMotion();

  // "SCROLL TO INITIATE" should only fire once there's nothing left to
  // scroll — a continuation gesture past the end of the content, not a
  // hijack of ordinary scrolling (the entry screen's own nav list needs
  // real scroll room on mobile).
  useEffect(() => {
    const nearBottom = () => {
      const doc = document.documentElement;
      return window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
    };

    let touchStartY: number | null = null;
    const threshold = 40;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY > threshold && nearBottom()) onEnter();
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (touchStartY === null) return;
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      if (touchStartY - currentY > threshold && nearBottom()) onEnter();
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [onEnter]);

  return (
    <motion.section
      className="entry"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="entry-header">
        <div>
          <p className="wordmark">LABORATORY_07</p>
          <span>{"///"} PERSONAL RESEARCH NODE</span>
        </div>

        <div className="initialize">
          SYSTEM INITIALIZED
          <br />
          {mark("● READY")}
        </div>

        <div className="status-wrap">
          <button className="status-button" onClick={onStatus}>
            SYSTEM STATUS
            <br />
            {mark("● OPERATIONAL")}
          </button>

          {statusOpen && (
            <div className="status-popover">
              UPTIME: SESSION ACTIVE
              <br />
              SIGNAL: STABLE
              <br />
              PRIVACY: LOCAL
            </div>
          )}
        </div>
      </header>

      <div className="entry-grid">
        <aside className="entry-left">
          <Orbital onCase={onCase} onDomainChange={setFocus} />

          <nav className="entry-nav">
            {nav.map((item, index) => (
              <button className={activeDomain && domainSections[activeDomain.id].includes(item) ? "domain-match" : ""} onClick={() => onNavigate(item)} key={item}>
                <i>0{index + 1}</i>

                <span>
                  {navLabels[item]}
                  <small>
                    {
                      [
                        "Meet the researcher",
                        "Understand the subject",
                        "Test a question",
                        "Capture the trace",
                        "Retrieve prior work",
                        "Begin a signal",
                      ][index]
                    }
                  </small>
                </span>

                <b>↗</b>
              </button>
            ))}
          </nav>
        </aside>

        <section className="entry-hero">
          <p className="eyebrow">THE EXPERIMENT / 07.01</p>

          <h1>
            Not a portfolio.
            <br />
            <em>A field station.</em>
          </h1>

          <p className="hero-copy">
            An interactive index of work, questions, and evidence designed to
            reveal how ideas move from observation into form.
          </p>

          <p className="entry-identity">Pushpak Kumar <span>—</span> exploring AI, computer vision, and systems through experiments.</p>

          <button className="entry-feature" type="button" onClick={onArcCase}>
            <span>FEATURED STUDY / EXP_002</span>
            <strong>ARC-AGI-3 GRAPH EXPLORER</strong>
            <small>25-game local empirical study · OPEN CASE STUDY ↗</small>
          </button>

          <MagneticButton
            className="enter-button"
            onClick={onEnter}
            reduceMotion={reduceMotion}
          >
            <span>ENTER LABORATORY</span>
            <kbd>E</kbd>
            <i>→</i>
          </MagneticButton>

          <p className="scroll-cue">
            SCROLL TO INITIATE <span>↓</span>
          </p>
        </section>

        <aside className="entry-right">
          <Environment
            condition={activeDomain?.condition ?? "CURIOUS"}
            mode={activeDomain?.mode ?? "EXPLORATION"}
            time={clockTime}
          />
          <LiveFeed events={sessionEvents} />

          <div className="coords">
            RESEARCH ORIENTATION
            <br />
            <strong>
              AI / VISION
              <br />
              DATA / SYSTEMS
            </strong>
            <small>PERSONAL RESEARCH NODE</small>
          </div>
        </aside>
      </div>

      <footer className="entry-footer">
        <span>BUILD 07.01 / {new Date().getFullYear()}</span>
        <span>ALL SYSTEMS INTENTIONAL</span>

        <button onClick={onEnter}>
          INITIALIZE EXPERIENCE ↗
        </button>
      </footer>
    </motion.section>
  );
}

type DomainKey = "AI" | "VISION" | "DATA" | "SYSTEMS" | "CREATE";

const researchDomainOrder: DomainKey[] = [
  "AI",
  "VISION",
  "DATA",
  "SYSTEMS",
  "CREATE",
];

const domainLinks: Record<DomainKey, DomainKey[]> = {
  AI: ["VISION", "DATA"],
  VISION: ["AI", "DATA", "CREATE"],
  DATA: ["AI", "VISION", "SYSTEMS"],
  SYSTEMS: ["DATA", "CREATE"],
  CREATE: ["VISION", "SYSTEMS"],
};

function Orbital({
  onCase,
  onDomainChange,
}: {
  onCase: () => void;
  onDomainChange?: (domain: DomainKey | null) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<DomainKey | null>(null);
  const [hovered, setHovered] = useState<DomainKey | null>(null);

  const activeKey = hovered ?? active;
  const selectedDomain = active ? researchDomains.find((domain) => domain.id === active) ?? null : null;

  const handleSelection = (node: DomainKey | null) => {
    setActive(node);
    onDomainChange?.(node);
  };

  return (
    <div className="orbital-panel orbital-panel--stable">
      <p className="panel-label">RESEARCH NODE 07</p>

      <div className={`orbital-visual ${reduceMotion ? "reduced-motion" : ""}`} aria-live="polite">
        <div className={`orbit o1 ${activeKey ? "is-linked" : ""}`} />
        <div className={`orbit o2 ${activeKey ? "is-linked" : ""}`} />

        <button
          type="button"
          className="core"
          onClick={() => handleSelection(null)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleSelection(null);
            }
          }}
          aria-label="Reset research node"
        >
          07
        </button>

        {researchDomainOrder.map((node, index) => {
          const domain = researchDomains.find((entry) => entry.id === node) ?? researchDomains[0];
          const isSelected = active === node;
          const isHovered = hovered === node;
          const isLinked = !!active && domainLinks[active].includes(node);
          const isActive = activeKey === node;

          return (
            <button
              key={node}
              type="button"
              className={`orbit-node node-${index} ${
                isSelected ? "active" : ""
              } ${isHovered ? "hovered" : ""} ${
                isLinked ? "linked" : ""
              } ${activeKey && !isActive && !isLinked ? "muted" : ""}`}
              onMouseEnter={() => setHovered(node)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(node)}
              onBlur={() => setHovered(null)}
              onClick={() => handleSelection(node)}
              aria-label={`Select ${domain.title} research domain`}
              aria-pressed={isSelected}
              data-node={node}
            >
              {node}
            </button>
          );
        })}
      </div>

      <div className="orbital-info">
        <div className={`orbital-panel__info ${selectedDomain ? "is-visible" : ""}`}>
          {selectedDomain ? (
            <>
              <div className="orbital-panel__meta">
                <p className="panel-label">FOCUS / {selectedDomain.title}</p>
                <span className="orbital-status">{selectedDomain.status ?? "ACTIVE"}</span>
              </div>

              <h3 className="orbital-domain-title">{selectedDomain.title}</h3>
              <p className="orbital-domain-label">{selectedDomain.label}</p>
              <p className="orbital-domain-description">{selectedDomain.description}</p>

              <div className="orbital-domain-details">
                {selectedDomain.details.map((detail) => (
                  <span key={detail}>{detail}</span>
                ))}
              </div>

              <div className="orbital-domain-footer">
                {selectedDomain.activeResearch ? (
                  <span className="orbital-meta">ACTIVE RESEARCH / {selectedDomain.activeResearch}</span>
                ) : null}

                {selectedDomain.connection ? (
                  <span className="orbital-meta">CONNECTION / {selectedDomain.connection}</span>
                ) : null}

                {selectedDomain.actionLabel ? (
                  <button type="button" className="orbital-action" onClick={onCase}>
                    {selectedDomain.actionLabel}
                  </button>
                ) : null}
              </div>
            </>
          ) : (
            <div className="orbital-panel__empty">
              <p className="panel-label">RESEARCH NODE 07</p>
              <p className="orbital-domain-description">
                Select a domain to trace how the work moves from question to form.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="tiny">
        {selectedDomain
          ? `FOCUS: ${selectedDomain.title} / ${selectedDomain.label}`
          : "FOCUS: NONE / SELECT A DOMAIN"}
      </p>
    </div>
  );
}

function Environment({
  condition,
  mode,
  time,
}: {
  condition?: string;
  mode?: string;
  time: string;
}) {
  return (
    <div className="environment">
      <p className="panel-label">ENVIRONMENT</p>

      <div>
        <span>TIME</span>
        <b>
          {time}
        </b>
      </div>

      <div>
        <span>CONDITION</span>
        <b>{condition ?? "CURIOUS"}</b>
      </div>

      <div>
        <span>MODE</span>
        <b>{mode ?? "EXPLORATION"}</b>
      </div>
    </div>
  );
}

function LiveFeed({ events }: { events: SessionEvent[] }) {
  return (
    <div className="feed">
      <p className="panel-label">
        LIVE FEED <span>●</span>
      </p>

      <svg
        viewBox="0 0 260 52"
        role="img"
        aria-label="Live signal waveform"
      >
        <path d="M0 26h17l6-12 10 28 12-39 12 43 11-20 10 4 12-10 13 17 15-25 13 29 13-14 9 2 13-19 11 17 11-8 10 8h32" />
      </svg>

      <ul className="live-feed-list">
        {events.map((event) => (
          <li key={`${event.time}-${event.message}`}>
            <span>{event.time}</span>
            <strong>{event.type}</strong>
            <em>{event.message}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Header({
  section,
  onNavigate,
  onTerminal,
  onHome,
}: {
  section: Section;
  onNavigate: (section: Section) => void;
  onTerminal: () => void;
  onHome: () => void;
}) {
  return (
    <header className="main-header">
      <button
        className="wordmark home"
        onClick={onHome}
        aria-label="Return to laboratory entry screen"
      >
        LABORATORY_07
      </button>

      <nav>
        {nav.map((item, i) => (
          <button
            key={item}
            onClick={() => onNavigate(item)}
            className={section === item ? "active" : ""}
          >
            0{i + 1} {navLabels[item]}
          </button>
        ))}
      </nav>

      <button
        className="terminal-toggle"
        onClick={onTerminal}
      >
        TERMINAL <span>[T]</span>
      </button>
    </header>
  );
}

function SectionView({
  section,
  onProjectCase,
  onOpenNotebook,
}: {
  section: Section;
  onProjectCase: (project: "viriditas" | "arc-explorer") => void;
  onOpenNotebook: (entryId: string) => void;
}) {
  const [selectedStep, setSelectedStep] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied">("idle");
  const reduceMotion = useReducedMotion();
  const reveal = reduceMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

  // Contact is the end of the session, not another discovery — give it a
  // slower, smaller-motion settle instead of the same reveal as every
  // other section.
  const settle = reduceMotion
    ? { duration: 0 }
    : { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const };

  if (section === "profile") {
    return (
      <motion.section
        className="content-section profile"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal}
      >
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.05 }}>
          01 / PROFILE
        </motion.p>

        <motion.div className="profile-grid" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.08 }}>
          <div>
            <p className="eyebrow">RESEARCHER / BUILDER</p>

            <h2>
              {profile.name}
              <br />
              in <em>motion.</em>
            </h2>
          </div>

          <div className="profile-statement">
            <p>{profile.statement}</p>

            <a href={`mailto:${profile.email}`}>
              WRITE TO {profile.email} ↗
            </a>
          </div>
        </motion.div>

        <motion.div className="profile-record" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.12 }}>
          <p className="panel-label">FIELD RECORD</p>

          <div className="profile-record-grid">
            <div className="profile-record-block">
              <p className="panel-label">CURRENT FOCUS</p>

              {profile.focus.map((focus, index) => (
                <div className="record-row" key={focus}>
                  <span>0{index + 1}</span>
                  <span>{focus}</span>
                </div>
              ))}
            </div>

            <div className="profile-record-block">
              <p className="panel-label">WORKING PRINCIPLES</p>

              <div className="record-row record-row--stacked">
                <span>01</span>
                <span>Curiosity with evidence</span>
              </div>
              <div className="record-row record-row--stacked">
                <span>02</span>
                <span>Process over performance</span>
              </div>
              <div className="record-row record-row--stacked">
                <span>03</span>
                <span>Systems that stay understandable</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div className="profile-now" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.16 }}>
          <p className="panel-label">NOW</p>

          <div className="profile-now-row">
            <span>BUILDING</span>
            <button type="button" className="profile-project-link" onClick={() => onProjectCase("viriditas")}>VIRIDITAS ↗ <small>ecological vision and field sensing</small></button>
          </div>
          <div className="profile-now-row">
            <span>EVALUATING</span>
            <strong>Instruction-free graph exploration and reset dynamics</strong>
          </div>
          <div className="profile-now-row">
            <span>STUDYING</span>
            <strong>State representation and local-first telemetry</strong>
          </div>
          <div className="profile-now-row">
            <span>WRITING</span>
            <strong>Evaluation, failure logs, and experimental provenance</strong>
          </div>
          <p className="profile-background">Recent work spans an ecological vision project and a graph-search study of ARC-AGI-3.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.2 }}>
          <GithubContribution username="Pushpak-Cyrus" />
        </motion.div>
      </motion.section>
    );
  }

  if (section === "observe") {
    const activeStep = observationSteps[selectedStep];

    return (
      <motion.section
        className="content-section observe"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal}
      >
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.05 }}>
          02 / OBSERVATORY
        </motion.p>

        <motion.div className="split" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.08 }}>
          <h2>
            The practice is
            <br />
            paying attention.
          </h2>

          <div>
            <p>
              Every system starts as a pattern noticed in the field before it becomes code or a paper. This observatory maps how raw observations mature into testable hypotheses—and how work across AI, computer vision, and data systems connects.
            </p>

            <dl>
              <dt>CURRENT POSTURE</dt>
              <dd>Learning in public</dd>

              <dt>METHOD</dt>
              <dd>Question → evidence → iteration</dd>
            </dl>
          </div>
        </motion.div>

        <motion.div className="research-process" aria-label="Research process" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.12 }}>
          {observationSteps.map((step, index) => (
            <button
              key={step.step}
              type="button"
              className={selectedStep === index ? "active" : ""}
              onClick={() => setSelectedStep(index)}
              aria-pressed={selectedStep === index}
            >
              {step.step}
            </button>
          ))}
        </motion.div>

        <motion.div className="research-process-copy" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.16 }}>
          <strong>{activeStep.step}</strong>
          <br />
          {activeStep.description}
          <small>{activeStep.trace}</small>
        </motion.div>

        <DiscoveryMap
          onViriditas={() => onProjectCase("viriditas")}
          onArc={() => onProjectCase("arc-explorer")}
          onOpenNotebook={onOpenNotebook}
        />
      </motion.section>
    );
  }

  if (section === "experiments") {
    const liveExperiments = experiments.filter(
      (experiment) => experiment.visible !== false
    );

    return (
      <motion.section
        className="content-section"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal}
      >
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.05 }}>
          03 / EXPERIMENTS
        </motion.p>

        <motion.h2 style={{ overflow: "hidden" }} initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ ...reveal, delay: 0.08 }}>Questions given form.</motion.h2>

        <motion.div
          className={`experiment-grid ${
            liveExperiments.length === 1
              ? "experiment-grid--single"
              : liveExperiments.length === 2 ? "experiment-grid--two" : ""
          }`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...reveal, delay: 0.12 }}
        >
          {liveExperiments.map((experiment, index) => (
            <motion.article
              className="experiment-card"
              key={experiment.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...reveal, delay: 0.14 + index * 0.05 }}
              whileHover={reduceMotion ? undefined : { y: -3 }}
            >
              <div>
                <span>{experiment.code}</span>
                <span className="mark">
                  ● {experiment.status}
                </span>
              </div>

              <h3>{experiment.title}</h3>

              <p>{experiment.summary}</p>

              <ul>
                {experiment.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>

              {experiment.id === "viriditas" ? (
                <button onClick={() => onProjectCase("viriditas")}>OPEN CASE STUDY →</button>
              ) : (
                <button onClick={() => { onProjectCase("arc-explorer"); }}>OPEN CASE STUDY →</button>
              )}
            </motion.article>
          ))}
        </motion.div>
      </motion.section>
    );
  }

  if (section === "notebook") {
    const visibleEntries = notebookEntries.filter(
      (entry) => entry.visible
    );

    return (
      <motion.section
        className="content-section"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal}
      >
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.05 }}>
          04 / NOTEBOOK
        </motion.p>

        <motion.h2 style={{ overflow: "hidden" }} initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ ...reveal, delay: 0.08 }}>The trace of thinking.</motion.h2>

        <motion.div className="notebook-list" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.12 }}>
          {visibleEntries.map((entry, index) => (
            <motion.article
              key={entry.id}
              id={entry.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...reveal, delay: 0.14 + index * 0.05 }}
              whileHover={reduceMotion ? undefined : { y: -2 }}
            >
              <time>{entry.date}</time>

              <h3>{entry.title}</h3>

              <p>{entry.excerpt}</p>
              <span className="draft-status">DRAFT / FULL NOTE PENDING</span>
            </motion.article>
          ))}
        </motion.div>
      </motion.section>
    );
  }

  if (section === "archive") {
    return (
      <motion.section
        className="content-section archive"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reveal}
      >
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.05 }}>
          05 / ARCHIVE
        </motion.p>

        <motion.h2 style={{ overflow: "hidden" }} initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ ...reveal, delay: 0.08 }}>What remains useful.</motion.h2>

        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.12 }}>
          An evolving record of methods, references, experiments,
          and small tools that continue to influence the work.
        </motion.p>

        <motion.div className="archive-groups" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...reveal, delay: 0.16 }}>
          {archiveGroups.map((group, groupIndex) => <section className="archive-group" key={group.title}>
            <p className="panel-label">0{groupIndex + 1} / {group.title}</p>
            {group.items.map((item) => <article className="archive-item" key={item.title}>
              <a href={item.href} target="_blank" rel="noreferrer noopener">{item.title} <span aria-hidden="true">↗</span></a>
              <small>{item.detail}</small>
              <p>{item.why}</p>
            </article>)}
          </section>)}
        </motion.div>
      </motion.section>
    );
  }

  return (
    <motion.section
      className="content-section contact"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={settle}
    >
      <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...settle, delay: 0.04 }}>
        06 / CONTACT
      </motion.p>

      <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...settle, delay: 0.08 }}>Begin a signal.</motion.h2>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...settle, delay: 0.12 }}>
        If the question is interesting enough, let’s compare notes.
      </motion.p>

      <div className="contact-email-row">
        <motion.a
          className="contact-email"
          href={`mailto:${profile.email}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...settle, delay: 0.16 }}
          whileHover={reduceMotion ? undefined : { y: -2 }}
        >
          {profile.email} <span>↗</span>
        </motion.a>

        <motion.button
          type="button"
          className={`copy-email copy-email--${copyState}`}
          disabled={copyState !== "idle"}
          onClick={async () => {
            setCopyState("copying");
            try {
              await navigator.clipboard.writeText(profile.email);
              setCopyState("copied");
            } catch {
              /* clipboard unavailable — mailto link above still works */
              setCopyState("idle");
              return;
            }
            setTimeout(() => setCopyState("idle"), 2000);
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...settle, delay: 0.19 }}
        >
          {copyState === "copied"
            ? "COPIED ✓"
            : copyState === "copying"
            ? "COPYING…"
            : "COPY EMAIL"}
        </motion.button>
      </div>

      <motion.div className="transmission-wrap" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...settle, delay: 0.2 }}>
        <p className="panel-label">OR SEND A DIRECT TRANSMISSION</p>
        <ContactForm />
      </motion.div>

      <motion.div className="contact-secondary" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...settle, delay: 0.22 }}>
        <p className="panel-label">OTHER CHANNELS</p>

        <a
          className="contact-channel"
          href={socialLinks.github}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Open Pushpak Cyrus GitHub profile in a new tab"
        >
          <span className="channel-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
              <path d="M12 .5a12 12 0 0 0-3.79 23.38c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.4-4.04-1.4-.55-1.4-1.34-1.77-1.34-1.77-1.09-.75.08-.74.08-.74 1.2.09 1.84 1.23 1.84 1.23 1.08 1.85 2.82 1.32 3.5 1 .11-.78.42-1.32.76-1.63-2.66-.3-5.47-1.34-5.47-5.95 0-1.32.47-2.4 1.23-3.25-.12-.3-.53-1.5.12-3.13 0 0 1-.32 3.3 1.23a11.4 11.4 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.63.24 2.83.12 3.13.77.85 1.23 1.93 1.23 3.25 0 4.62-2.82 5.64-5.5 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z" fill="currentColor"/>
            </svg>
          </span>
          <span className="channel-name">GitHub</span>
          <span className="channel-arrow">↗</span>
        </a>

        <a
          className="contact-channel"
          href={socialLinks.linkedin}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Open Pushpak Kumar Cyrus LinkedIn profile in a new tab"
        >
          <span className="channel-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
              <path d="M6.94 8.5A1.56 1.56 0 1 1 6.94 5.4a1.56 1.56 0 0 1 0 3.1ZM5.5 9.86h2.9V18H5.5V9.86Zm5.2 0h2.77v1.13h.04c.39-.74 1.33-1.52 2.73-1.52 2.93 0 3.47 1.92 3.47 4.42V18h-2.9v-16.8c0-1.06-.02-2.42-1.47-2.42-1.48 0-1.7 1.15-1.7 2.34V18h-2.9V9.86Z" fill="currentColor"/>
            </svg>
          </span>
          <span className="channel-name">LinkedIn</span>
          <span className="channel-arrow">↗</span>
        </a>

        <a className="contact-channel" href={socialLinks.orcid} target="_blank" rel="noreferrer noopener" aria-label="Open Pushpak Kumar ORCID profile in a new tab">
          <span className="channel-mark" aria-hidden="true">iD</span>
          <span className="channel-name">ORCID</span>
          <span className="channel-arrow">↗</span>
        </a>

        <a className="contact-channel" href={socialLinks.zenodo} target="_blank" rel="noreferrer noopener" aria-label="Open the CYRUS evidence archive on Zenodo in a new tab">
          <span className="channel-mark" aria-hidden="true">Z</span>
          <span className="channel-name">Zenodo</span>
          <span className="channel-arrow">↗</span>
        </a>
      </motion.div>

      <motion.div className="contact-meta" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...settle, delay: 0.26 }}>
        <div className="contact-meta-row">
          <span>STATUS</span>
          <b>{profile.availability}</b>
        </div>
        <div className="contact-meta-row">
          <span>RESPONSE</span>
          <b>Typically responsive to thoughtful messages.</b>
        </div>
      </motion.div>
    </motion.section>
  );
}

function DiscoveryMap({
  onViriditas,
  onArc,
  onOpenNotebook,
}: {
  onViriditas: () => void;
  onArc: () => void;
  onOpenNotebook: (entryId: string) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const activeId = focused ?? hovered ?? selected;
  const activeNode = discoveryNodes.find((node) => node.id === activeId);
  const selectedNode = discoveryNodes.find((node) => node.id === selected && node.kind === "domain");
  const edges: { source: (typeof discoveryNodes)[number]; target: (typeof discoveryNodes)[number] }[] = [];
  const seenEdges = new Set<string>();
  for (const node of discoveryNodes) {
    for (const linkedId of node.links) {
      const linkedNode = discoveryNodes.find((candidate) => candidate.id === linkedId);
      if (!linkedNode) continue;
      const source = node.id < linkedNode.id ? node : linkedNode;
      const target = node.id < linkedNode.id ? linkedNode : node;
      const key = `${source.id}:${target.id}`;
      if (!seenEdges.has(key)) {
        seenEdges.add(key);
        edges.push({ source, target });
      }
    }
  }
  const linkedNotes = selectedNode
    ? notebookEntries.filter((entry) => entry.visible && (discoveryNotebookLinks[selectedNode.id] ?? []).includes(entry.id))
    : [];

  const activateNode = (node: (typeof discoveryNodes)[number]) => {
    if (node.kind === "project") {
      if (node.id === "viriditas") onViriditas();
      if (node.id === "arc-explorer") onArc();
      return;
    }
    setSelected((current) => current === node.id ? null : node.id);
  };

  return (
    <motion.div
      className="discovery"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <p className="panel-label">
          KNOWLEDGE / DISCOVERY MAP
        </p>

        <p>
          {activeNode
            ? `${activeNode.label} connects to ${activeNode.links.length} research threads.`
            : "Hover or focus a node to reveal its connections."}
        </p>
      </div>

      <motion.div
        className="map-canvas"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg className="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {edges.map(({ source, target }) => {
            const highlighted = !!activeId && (activeId === source.id || activeId === target.id);
            return <line key={`${source.id}-${target.id}`} x1={source.x} y1={source.y} x2={target.x} y2={target.y} stroke={!activeId ? "rgba(168, 214, 114, 0.14)" : highlighted ? "#a8d672" : "rgba(168, 214, 114, 0.05)"} strokeWidth={!activeId ? 1 : highlighted ? 1.5 : 1} strokeDasharray={activeId && highlighted ? "none" : "3 3"} style={{ transition: "stroke 200ms ease, opacity 200ms ease" }} />;
          })}
        </svg>
        {discoveryNodes.map((node, index) => (
          <motion.button
            type="button"
            role="button"
            tabIndex={0}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
            onMouseEnter={() => setHovered(node.id)}
            onMouseLeave={() => setHovered((current) => current === node.id ? null : current)}
            onFocus={() => setFocused(node.id)}
            onBlur={() => setFocused((current) => current === node.id ? null : current)}
            onClick={() => activateNode(node)}
            className={`map-node ${
              activeId === node.id ? "active" : ""
            } ${
              activeNode && (activeNode.links.includes(node.id) || node.links.includes(activeNode.id))
                ? "linked"
                : ""
            } ${
              activeId && activeId !== node.id && !(activeNode?.links.includes(node.id) || node.links.includes(activeId))
                ? "dimmed"
                : ""
            }`}
            key={node.id}
            data-hint={node.kind === "project" ? "OPEN EXPERIMENT ↗" : undefined}
            aria-pressed={node.kind === "domain" ? selected === node.id : undefined}
            aria-label={node.kind === "project" ? `Open the ${node.label} case study` : `Inspect ${node.label} connections`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.25, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileFocus={reduceMotion ? undefined : { y: -2 }}
          >
            <i />
            {node.label}
          </motion.button>
        ))}
      </motion.div>

      {selectedNode && <section className="discovery-inspector" aria-labelledby="discovery-inspector-heading" aria-live="polite">
        <div className="discovery-inspector__heading">
          <div><p className="panel-label">NODE INSPECTOR / {selectedNode.id.toUpperCase()}</p><h3 id="discovery-inspector-heading">{selectedNode.label}</h3></div>
          <button type="button" onClick={() => setSelected(null)}>CLEAR SELECTION <span aria-hidden="true">[×]</span></button>
        </div>
        <p className="discovery-inspector__summary">{selectedNode.summary}</p>
        <div className="discovery-inspector__links">
          {selectedNode.links.map((id) => discoveryNodes.find((node) => node.id === id && node.kind === "project")).filter((node): node is (typeof discoveryNodes)[number] => !!node).map((project) => (
            <button type="button" key={project.id} onClick={() => project.id === "viriditas" ? onViriditas() : onArc()}>{project.label} / OPEN CASE STUDY ↗</button>
          ))}
          {linkedNotes.map((entry) => <button type="button" key={entry.id} onClick={() => onOpenNotebook(entry.id)}>{entry.title} / NOTEBOOK ↗</button>)}
          {selectedNode.links.filter((id) => discoveryNodes.some((node) => node.id === id && node.kind === "project")).length === 0 && linkedNotes.length === 0 && <span className="discovery-inspector__empty">NO PUBLISHED PROJECT OR NOTE LINKED YET</span>}
        </div>
      </section>}
    </motion.div>
  );
}

function Viriditas({
  onBack,
}: {
  onBack: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const topics = [
    {
      title: "THE QUESTION",
      body: "What can a visual system learn from this collection — and what must remain a human judgment?",
      documented: true,
    },
    {
      title: "DATASET",
      body: "Not yet documented.",
      documented: false,
    },
    {
      title: "PREPROCESSING",
      body: "Not yet documented.",
      documented: false,
    },
    {
      title: "LABEL NORMALIZATION",
      body: "Not yet documented.",
      documented: false,
    },
    {
      title: "DUPLICATE LEAKAGE",
      body: "Not yet documented.",
      documented: false,
    },
    {
      title: "MODEL / PROCESS",
      body: "Not yet documented.",
      documented: false,
    },
  ];

  return (
    <motion.section
      className="case-study"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.button className="back" onClick={onBack} whileHover={reduceMotion ? undefined : { y: -2 }}>
        ← RETURN TO EXPERIMENTS
      </motion.button>

      <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ... (reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }), delay: 0.05 }}>
        EXP_001 / CASE STUDY
      </motion.p>

      <motion.h2 style={{ overflow: "hidden" }} initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ ...(reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }), delay: 0.08 }}>VIRIDITAS</motion.h2>

      <motion.p className="case-dek" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ... (reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }), delay: 0.12 }}>
        VIRIDITAS is a computer-vision research project. Its question,
        dataset, preprocessing, label normalization, duplicate checks, and
        model details will be documented here when project notes are supplied.
      </motion.p>

      <motion.div className="case-meta" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ... (reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }), delay: 0.16 }}>
        <span>DOMAIN / COMPUTER VISION</span>
        <span>STATE / DOCUMENTING</span>
        <span>METHOD / IN REVIEW</span>
      </motion.div>

      <motion.div className="case-grid" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ... (reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }), delay: 0.2 }}>
        {topics.map((topic, index) => (
          <motion.article
            key={topic.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ... (reduceMotion ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }), delay: 0.22 + index * 0.05 }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
          >
            <span>0{index + 1}</span>

            <h3>{topic.title}</h3>

            <p
              className={
                topic.documented ? "" : "draft-copy"
              }
            >
              {topic.body}
            </p>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  );
}

const arcPages = [
  { slug: "question", title: "THE QUESTION", summary: "I started CYRUS to see how far a simple graph-based explorer could go on ARC-AGI-3 games without instructions.", sections: [["WHY THIS PROJECT", "Building on the graph-exploration approach by Rudakov, Shock, and Cowley, I wanted to find where it breaks and record what others can learn. The challenge interested me because it makes exploration itself the problem."], ["STATUS", "Closed in December 2026. Code, run ledger, and raw evidence are public; a paper is in preparation."]] },
  { slug: "approach", title: "APPROACH", summary: "The agent builds a graph of observed states and actions, then searches its frontier.", sections: [["THE AGENT LOOP", "Each game frame is hashed with the status area masked, so a changing score or move counter does not create a new state. Actions become graph edges; the agent searches states with untried actions. After RESET, it replays a stored path back to the frontier."], ["SEARCH ORDER", "The optional search order uses iterative deepening at 6, 12, 24, and 50 actions, plus widening. Each attempt is capped at 50 actions. Default search is the baseline for the reported results."], ["THE ORACLE AND THE SEARCH GAP", "A breadth-first oracle clones game state and found first-level paths of 5 actions for cd82, 4 for sp80, and 18 for tu93. Earlier agent traces took 8, 12, and 35 actions respectively; those are earlier runs. Oracle depth limits were 35 for cd82, sp80, and tu93, and 14 for ls20."], ["WHERE THE FAILURE IS", "Every action in the oracle’s winning paths was available in the agent’s candidate set at the right state. The failure lies in selection order and frontier control."], ["WHAT WAS ARCHIVED", "System 2 goal inference and the LLM advisor were built, then disabled and archived. Neither is part of the reported results."]] },
  { slug: "reset-bug", title: "RESET BUG", summary: "At action count zero, RESET can restart the whole game; RESET also counts as an action.", sections: [["WHAT THE ENGINE DOES", "In the installed arcengine 0.9.3, RESET restores the current level only if at least one action has been taken since the level began. At action count zero, the game returns to level 0 with score 0 unless ONLY_RESET_LEVELS is true. I observed this locally; the official evaluation setting is unverified."], ["THE BUG IN MY AGENT", "After RESET, exhausted search could issue another RESET before replaying to a frontier. An audit of run 20261101T185937Z found nearly every RESET was duplicated in ft09, lp85, ls20, re86, sc25, sk48, tr87, and tu93."], ["BEFORE AND AFTER", "The runs differ in more than the fix, and the final comparison applies the fix to both settings. The increase from 3 to 5 games is not attributed to the fix; the mean scorecard did not change."]] },
  { slug: "results", title: "25-GAME RESULTS", summary: "Both settings completed a first level in five games, but the mean scorecards differed.", sections: [["HEADLINE", "Default frontier search: 5 of 25 games, mean scorecard 0.0556%. Default plus deepening and widening: 5 of 25, mean 0.0032%. Both are local evaluation results, not official leaderboard results."], ["CAVEAT", "One cached layout and one seed per game, one run per condition, a 5,000-action budget including RESET, and no clean held-out set. Five games with a completed level are too few to call either setting better."], ["WHAT CHANGED", "Deepening lost tn36 and gained sp80; the other 19 games completed no level in either setting. The mean fell mostly because r11l took 845 actions instead of 48, reducing its first-level raw score by about 310 times before the cap. Other solved-game changes: lf52 96→159, lp85 672→679, vc33 2,099→961 actions."], ["HOW THE SCORE WORKS", "Per level: min((baseline actions / agent actions)² × 100, 115), weighted by level index. RESET counts as an action."], ["EVALUATION", "Seed 0, fresh memory, 5,000 actions per game including RESET, one run per condition. Run 20261106T062429Z, source tag cyrus-final-2026-11-06, commit 5a70a69."]] },
  { slug: "what-didnt-work", title: "WHAT DIDN’T WORK", summary: "Several attempted improvements failed their tests or could not be tested honestly.", sections: [["SEARCH ORDER", "Deepening and widening solved 5 games versus 5, but the mean fell from 0.0556% to 0.0032%. It lost tn36, made r11l 17 times slower (48→845 actions), and solved sp80 only at 4,187 actions."], ["E5 BUDGET-AWARE CAP", "The first detector never fired; after a fix, its estimate was within 10% of measured level limits in 10 of 15 games, below the pre-declared 12-of-15 threshold. The cap remains untested. With a forced 50-action cap, E5 matched baseline in only 11 of 25 games because replay actions count toward its cap. Skipping reduced resets in 24 of 25 games without adding a level."], ["LLM AND MUSHROOM-BODY MODULES", "The recovered qwen3.5:4b goal-heuristic generated valid code for 1 of 9 games; 8 were rejected. The mushroom-body predictor beat the last-signature baseline in 7 of 14 judged games and the logistic control in 5, so it did not clearly beat both."], ["HEURISTICS", "Offline hand-written heuristics were positive only for tu93 level 3, but live guided search found no level in 1,000 actions. The offline states had already been seen, so those were fit checks, not tests."], ["REPLAY DIVERGENCE", "Replay misses ranged from 7.0% to 17.3% across five games; median difference was one changed cell. In sc25, all 9 replays diverged, but the sample was too small for the chart. Hidden state, animation, or environment nondeterminism remain possible causes; a step-by-step determinism test was not run."], ["E5 MEASUREMENT LIMITS", "Measured level limits ranged from 32 to 200 actions in 15 games. In five games GAME_OVER never occurred within 30,000 actions; four lacked a verified no-op; sp80 ended after 5 actions via non-timer failure. The detector was not tuned against the same measured labels, avoiding a fit to its own test set."]] },
  { slug: "learned", title: "WHAT I LEARNED", summary: "Next time I will make evaluation and provenance part of the project from day one.", sections: [["FIVE RULES", "01 — Decide how to evaluate before building. The 25 games had no clean held-out set.\n\n02 — Check reset and scoring rules on day one. RESET at action count zero can restart the game.\n\n03 — Pre-declare success thresholds. The E5 detector scored 10 of 15 against a 12-of-15 gate, so I stopped.\n\n04 — Log every run with its commit. Some source revisions had to be reconstructed from the ledger.\n\n05 — Stop adding features when evaluation says they are not helping. Closing the project and writing it up was a better use of time."]] },
  { slug: "authorship", title: "AUTHORSHIP", summary: "A solo project: I led the design, experiments, and analysis, with disclosed AI assistance.", sections: [["ROLE", "CYRUS is a solo project by Pushpak Kumar. I designed the agent and experiments, ran them, and wrote up the analysis. It was a personal project, not a competition submission."], ["AI ASSISTANCE", "I used OpenAI Codex and GitHub Copilot for code development, debugging, and experiments; Claude supported experiment planning, result analysis, and drafting. I directed the work, reviewed outputs, and take responsibility for the analysis and manuscript."], ["CREDITS", "Base method: Rudakov, Shock, and Cowley, graph-based exploration for ARC-AGI-3. Benchmark: ARC-AGI-3 and the ARC Prize."], ["IDENTIFIERS", "Pushpak Kumar · ORCID 0009-0004-3637-6760 · GitHub Pushpak-Cyrus."], ["LICENSE AND CITATION", "Code is MIT-licensed. The Zenodo evidence archive is CC BY 4.0. Cite the repository and DOI 10.5281/zenodo.24982382; the repository includes CITATION.cff."]] },
  { slug: "evidence", title: "EVIDENCE AND REPRODUCIBILITY", summary: "Every result traces to a run ID, source tag, and commit; raw evidence is archived.", sections: [["RESULT PROVENANCE", "25-game paired results: run 20261106T062429Z, tag cyrus-final-2026-11-06, commit 5a70a69. Earlier baseline: run 20261101T185937Z, commit eeb1535. E5 baseline snapshot: tag cyrus-baseline-2026-11-08, commit edd9495. E5 as-run: tag e5-asrun-null, commit 8a53551. Detector check: tag e5-detector-fail, commit 4eacca4."], ["ARCHIVE CONTENTS", "The Zenodo archive contains paired evaluations and reference runs, E5 runs from 2, 3, 5, and 7 December 2026, replay-divergence runs and diagnostics, recovered LLM and mushroom-body artifacts with checksums, and the run ledger. Two local-path fields were redacted; the archive was scanned for credentials and local paths."], ["VERIFY THE DOWNLOAD", "CYRUS_raw_evidence_2026-12-08.zip · 36.6 MB. SHA-256: 098376853A575D50862D25E8E95D69B1B97842777B047EF38C52FE15C10FFA4B. MD5: 29663e50e17c1dc19e8904807792a929."], ["LICENSES", "Code: MIT. Evidence archive: CC BY 4.0."]] },
  { slug: "open-questions", title: "OPEN QUESTIONS", summary: "Five questions remain open, each with a specific test that has not yet been run.", sections: [["REPLAY DIVERGENCE", "Why do 7–17% of replays diverge? Replay the same path twice from a fresh RESET and compare frames step by step."], ["TU93 SEARCH GAP", "Does the agent’s search match the oracle? Count agent states at the same depth and compare with the oracle’s 349 states through depth 14 (56 at depth 14)."], ["E5 ATTEMPT CAP", "Does a validated budget-aware cap help? First pass the pre-declared detector check, then run a paired evaluation. Do not tune on the same 15 limits."], ["SKIPPING", "Did skipping reduce resets because the agent got stuck? Check the skip-enabled runs for stuck behavior."], ["LIVE HEURISTIC", "Why did live guided search in tu93 contradict the offline heuristic? Reproduce both under one harness."], ["NEXT", "Run the determinism test first; it changes how every other result is read. Only then revisit E5 or new search changes, with thresholds declared in advance. Reinforcement learning is an idea under consideration, not a committed build. CYRUS is closed; the code, ledger, and evidence remain public. A paper is in preparation."]] },
];

function ArcExplorer({ pageIndex, onBack, onPageChange }: { pageIndex: number; onBack: () => void; onPageChange: (index: number) => void }) {
  const [overview, setOverview] = useState(true);
  const page = arcPages[pageIndex] ?? arcPages[0];
  const reduceMotion = useReducedMotion();
  if (overview) return <motion.section className="case-study arc-overview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.35 }}>
    <button className="back" onClick={onBack}>← RETURN TO EXPERIMENT GRID</button>
    <p className="eyebrow">EXP_002 / CYRUS RESEARCH RECORD</p>
    <h2>ARC-AGI-3<br />GRAPH EXPLORER</h2>
    <p className="case-dek arc-page-summary">A solo study of graph search on instruction-free puzzle games—and an honest record of its limits.</p>
    <div className="arc-page-links"><a href="https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer" target="_blank" rel="noreferrer">REPOSITORY ↗</a><a href="https://doi.org/10.5281/zenodo.24982382" target="_blank" rel="noreferrer">ZENODO EVIDENCE ↗</a><a href="https://orcid.org/0009-0004-3637-6760" target="_blank" rel="noreferrer">ORCID ↗</a></div>
    <div className="arc-overview-grid">{arcPages.map((item, index) => <button key={item.slug} onClick={() => { onPageChange(index); setOverview(false); }}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><small>{item.summary}</small><i>OPEN PAGE ↗</i></button>)}</div>
    <footer className="arc-page-footer"><span>CYRUS / 14 DECEMBER 2026</span><a href="https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer" target="_blank" rel="noreferrer">GITHUB</a><a href="https://doi.org/10.5281/zenodo.24982382" target="_blank" rel="noreferrer">ZENODO DOI</a></footer>
  </motion.section>;
  return <motion.section key={page.slug} className="case-study" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.35 }}>
    <button className="back" onClick={() => setOverview(true)}>← ALL CYRUS PAGES</button>
    <p className="eyebrow">CYRUS / {String(pageIndex + 1).padStart(2, "0")} OF 09</p>
    <h2>{page.title}</h2>
    <p className="case-dek arc-page-summary">{page.summary}</p>
    <div className="arc-page-links"><a href="https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer" target="_blank" rel="noreferrer">REPOSITORY ↗</a><a href="https://doi.org/10.5281/zenodo.24982382" target="_blank" rel="noreferrer">ZENODO EVIDENCE ↗</a><a href="https://orcid.org/0009-0004-3637-6760" target="_blank" rel="noreferrer">ORCID ↗</a></div>
    <ArcVisuals slug={page.slug} />
    <div className="arc-page-content">{page.sections.map(([heading, body], index) => <article key={heading}><span>{String(index + 1).padStart(2, "0")}</span><h3>{heading}</h3><p>{body}</p></article>)}</div>
    <nav className="arc-page-nav" aria-label="CYRUS pages">{pageIndex > 0 ? <button onClick={() => onPageChange(pageIndex - 1)}>← {arcPages[pageIndex - 1].title}</button> : <span />}{pageIndex < arcPages.length - 1 ? <button onClick={() => onPageChange(pageIndex + 1)}>{arcPages[pageIndex + 1].title} →</button> : <button onClick={onBack}>BACK TO EXPERIMENTS →</button>}</nav>
    <footer className="arc-page-footer"><span>CYRUS / 14 DECEMBER 2026</span><a href="https://github.com/Pushpak-Cyrus/arc-agi-3-graph-explorer" target="_blank" rel="noreferrer">GITHUB</a><a href="https://doi.org/10.5281/zenodo.24982382" target="_blank" rel="noreferrer">ZENODO DOI</a></footer>
  </motion.section>;
}

function Terminal({
  onClose,
  onNavigate,
  onOpenProject,
}: {
  onClose: () => void;
  onNavigate: (section: Section) => void;
  onOpenProject: (project: "viriditas" | "arc-explorer") => void;
}) {
  const [lines, setLines] = useState([
    "LABORATORY_07 terminal — type ‘help’ for available commands.",
    "Available commands: help, ls, open viriditas, open cyrus, contact, clear.",
  ]);

  const [value, setValue] = useState("");

  const handle = (event: FormEvent) => {
    event.preventDefault();

    const command = value.trim().toLowerCase();

    const routes: Record<string, Section> = {
      profile: "profile",
      about: "observe",
      observe: "observe",
      experiments: "experiments",
      notebook: "notebook",
      archive: "archive",
      contact: "contact",
    };

    if (command === "clear") {
      setLines([]);
    } else if (command === "help") {
      setLines((prev) => [
        ...prev,
        "> help",
        "help · ls · profile · observe · experiments · notebook · archive · contact · status · trace · open viriditas · open cyrus · clear",
      ]);
    } else if (command === "ls") {
      setLines((prev) => [...prev, "> ls", "PROFILE · OBSERVATORY · EXPERIMENTS · NOTEBOOK · ARCHIVE · CONTACT", "PROJECTS · VIRIDITAS · CYRUS"]);
    } else if (command === "status") {
      setLines((prev) => [
        ...prev,
        "> status",
        "SYSTEM · OPERATIONAL",
        "NODE · 07",
        "ACTIVE EXPERIMENT · VIRIDITAS",
        "RESEARCH STATE · DOCUMENTING",
      ]);
    } else if (command === "trace") {
      setLines((prev) => [
        ...prev,
        "> trace",
        "CURRENT SESSION",
        "ENTRY → OBSERVE → VISION → VIRIDITAS",
      ]);
    } else if (command === "viriditas" || command === "open viriditas" || command === "open cyrus") {
      const project = command === "open cyrus" ? "arc-explorer" : "viriditas";
      onOpenProject(project);
      setLines((prev) => [
        ...prev,
        `> ${command}`,
        project === "viriditas" ? "OPENING EXP_001 / VIRIDITAS..." : "OPENING EXP_002 / CYRUS...",
      ]);
    } else if (routes[command]) {
      onNavigate(routes[command]);

      setLines((prev) => [
        ...prev,
        `> ${command}`,
        `NAVIGATING TO ${routes[
          command
        ].toUpperCase()}...`,
      ]);
    } else if (command) {
      setLines((prev) => [
        ...prev,
        `> ${command}`,
        "UNKNOWN COMMAND. TYPE ‘help’.",
      ]);
    }

    setValue("");
  };

  return (
    <motion.aside
      className="terminal"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
    >
      <header>
        <span>TERMINAL / LOCAL SESSION</span>

        <button onClick={onClose}>
          CLOSE ×
        </button>
      </header>

      <div className="terminal-lines">
        {lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <form onSubmit={handle}>
        <span>›</span>

        <input
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Terminal command"
        />
      </form>
    </motion.aside>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot — left empty by humans
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorText, setErrorText] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorText("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, company }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setErrorText(data.error ?? "Something went wrong. Try again.");
        return;
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorText("Network error — check your connection and try again.");
    }
  };

  if (status === "sent") {
    return (
      <div className="transmission-sent">
        <p className="panel-label">TRANSMISSION RECEIVED</p>
        <p>Thanks — that&apos;s landed in the inbox. I&apos;ll get back to you.</p>
        <button
          type="button"
          className="text-button"
          onClick={() => setStatus("idle")}
        >
          Send another <b>↘</b>
        </button>
      </div>
    );
  }

  return (
    <form className="transmission-form" onSubmit={handleSubmit}>
      <div className="transmission-field">
        <label htmlFor="contact-name">NAME</label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={200}
          disabled={status === "sending"}
        />
      </div>

      <div className="transmission-field">
        <label htmlFor="contact-email">EMAIL</label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          maxLength={200}
          disabled={status === "sending"}
        />
      </div>

      <div className="transmission-field">
        <label htmlFor="contact-message">MESSAGE</label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          rows={5}
          maxLength={5000}
          disabled={status === "sending"}
        />
      </div>

      {/* Honeypot — hidden from real users via CSS, bots fill every field they find */}
      <div className="transmission-honeypot" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>

      {status === "error" && (
        <p className="transmission-error">{errorText}</p>
      )}

      <button
        type="submit"
        className="transmission-submit"
        disabled={status === "sending"}
      >
        {status === "sending" ? "SENDING…" : "SEND TRANSMISSION"}
      </button>
    </form>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span>LABORATORY_07 / THE EXPERIMENT</span>
      <span>DESIGNED AS A LIVING RECORD</span>
      <span>BUILD 07.01</span>
    </footer>
  );
}
