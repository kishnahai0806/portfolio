import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnchorHTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { about, aiSupportFlow, education, experience, issueTrackerArchitecture, projects, site, skills } from "../content";
import type { Project } from "../content";
import Reveal from "./Reveal";
import Section from "./Section";
import TechIcon from "./TechIcon";
import { useMotionPreferences } from "./motion/MotionPreferences";
import { premiumEase } from "./motion/motionPresets";

const [issueTracker, aiSupport, schoolem, steelworks] = projects;
const projectHashPrefix = "#projects/";

function projectIndexFromHash() {
  if (typeof window === "undefined" || !window.location.hash.startsWith(projectHashPrefix)) return -1;
  try {
    const projectId = decodeURIComponent(window.location.hash.slice(projectHashPrefix.length));
    return projects.findIndex((project) => project.id === projectId);
  } catch {
    return -1;
  }
}

const socialLinks = [
  { label: "GitHub", href: site.github, Icon: FaGithub },
  { label: "LinkedIn", href: site.linkedin, Icon: FaLinkedinIn },
];

type ExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
};

function ExternalLink({ children, ...props }: ExternalLinkProps) {
  return <a {...props} target="_blank" rel="noreferrer">{children}</a>;
}

function ProjectDecision({ children }: { children: ReactNode }) {
  return (
    <li className="project-decision">
      <span aria-hidden="true" />
      <p>{children}</p>
    </li>
  );
}

function ProjectMetrics({ project, compact = false }: { project: Project; compact?: boolean }) {
  if (project.metrics.length === 0) return null;

  return (
    <div className={`project-metrics ${compact ? "project-metrics-compact" : ""}`}>
      {project.metrics.slice(0, 3).map((metric) => (
        <div key={metric.label}>
          <strong>{metric.value}{metric.qualifier && <> <small>{metric.qualifier}</small></>}</strong>
          <span>{metric.label.replaceAll("_", " ")}</span>
          {metric.recording && (
            <ExternalLink
              href={metric.recording.href}
              aria-label={metric.recording.description}
              title={metric.recording.description}
              className="metric-recording-link"
            >
              Watch local test
            </ExternalLink>
          )}
        </div>
      ))}
    </div>
  );
}

function ProjectTags({ project, limit }: { project: Project; limit?: number }) {
  const tags = typeof limit === "number" ? project.tags.slice(0, limit) : project.tags;
  return (
    <div className="project-tags" aria-label={`${project.name} technologies`}>
      {tags.map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
    </div>
  );
}

function ProjectDetailDisclosure({
  id,
  label,
  hideLabel = "Hide details",
  animatePanel = true,
  children,
}: {
  id: string;
  label: string;
  hideLabel?: string;
  animatePanel?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { reduceMotion } = useMotionPreferences();

  return (
    <div className={`project-disclosure ${open ? "project-disclosure-open" : ""}`}>
      <button
        type="button"
        className="project-disclosure-button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{open ? hideLabel : label}</span>
        <i aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="project-disclosure-panel"
            initial={animatePanel ? { opacity: 0, y: reduceMotion ? 0 : 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animatePanel ? { opacity: 0, y: reduceMotion ? 0 : -6 } : undefined}
            transition={{ duration: reduceMotion ? 0.2 : 0.5, ease: premiumEase }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="project-links">
      {project.links.map((link) => (
        <ExternalLink key={link.label} href={link.href} className="project-link">{link.label}</ExternalLink>
      ))}
    </div>
  );
}

function ArchitectureLayers() {
  const { reduceMotion, allowScrollMotion } = useMotionPreferences();
  const scrollMotion = !reduceMotion && allowScrollMotion;

  return (
    <div
      className="architecture-linework"
      role="img"
      aria-label="Issue Tracker architecture with Kubernetes configured for 2 to 8 replicas, a Java and Spring Boot application layer, and PostgreSQL, Redis, and MinIO data services."
    >
      <div className="architecture-linework-heading" aria-hidden="true">
        <span>System architecture</span>
        <span>Request path</span>
      </div>

      <motion.div
        className="architecture-layers"
        initial={scrollMotion ? "hidden" : "visible"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.45 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.14 } },
        }}
        aria-hidden="true"
      >
        <svg className="architecture-trace" viewBox="0 0 48 320" preserveAspectRatio="none">
          <path d="M24 20 L24 300" />
          {scrollMotion && (
            <motion.circle
              cx="24"
              cy="32"
              r="5"
              initial={{ opacity: 0, y: 0 }}
              whileInView={{ opacity: [0, 1, 1, 0], y: [0, 0, 256, 256] }}
              viewport={{ once: true, amount: 0.45 }}
              transition={{ duration: 2.2, times: [0, 0.12, 0.86, 1], ease: premiumEase }}
            />
          )}
        </svg>

        {issueTrackerArchitecture.map((item, index) => (
          <motion.div
            key={item.layer}
            className={`architecture-layer architecture-layer-${index + 1}`}
            variants={{
              hidden: { opacity: 0, x: 16 },
              visible: { opacity: 1, x: 0, transition: { duration: 0.52, ease: premiumEase } },
            }}
          >
            <span className="architecture-layer-index">0{index + 1}</span>
            <div>
              <span>{item.layer}</span>
              <strong>{item.primary}</strong>
              <small>{item.secondary}</small>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

function FeaturedProject() {
  const [isolationDecision, ...implementationDecisions] = issueTracker.decisions;

  return (
    <article className="featured-project">
      <div className="featured-project-copy">
        <h3>{issueTracker.name}</h3>
        <p className="project-one-liner">{issueTracker.oneLiner}</p>
        <p className="project-description">{isolationDecision}</p>
        <ProjectMetrics project={issueTracker} />
        <ProjectDetailDisclosure id="issue-tracker-engineering-details" label="Explore implementation details">
          <p className="project-detail-copy">{issueTracker.description}</p>
          <ul className="project-decisions project-decisions-secondary">
            {implementationDecisions.map((decision) => <ProjectDecision key={decision}>{decision}</ProjectDecision>)}
          </ul>
          <div className="project-detail-tags" aria-label="Additional Issue Tracker technologies">
            {issueTracker.tags.slice(6).map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
          </div>
        </ProjectDetailDisclosure>
        <div className="project-footer">
          <ProjectTags project={issueTracker} limit={6} />
          <ProjectLinks project={issueTracker} />
        </div>
      </div>
      <div className="featured-project-visual">
        <ArchitectureLayers />
      </div>
    </article>
  );
}

function KafkaLinework() {
  const { reduceMotion } = useMotionPreferences();
  const signalMotion = !reduceMotion;

  return (
    <div
      className="kafka-linework"
      role="img"
      aria-label="The Ticket service publishes a ticket through Kafka to the Classification service. The classification result returns through Kafka to update the ticket."
    >
      <div className="kafka-linework-note">
        <span>Why asynchronous?</span>
        <p>{aiSupportFlow.note}</p>
      </div>

      <div className="kafka-flow" aria-hidden="true">
        <div className="kafka-flow-nodes">
          <div className="kafka-flow-node kafka-flow-ticket">
            <strong>{aiSupportFlow.ticketService.name}</strong>
            <span>{aiSupportFlow.ticketService.detail}</span>
          </div>
          <div className="kafka-flow-node kafka-flow-broker">
            <strong>{aiSupportFlow.broker.name}</strong>
          </div>
          <div className="kafka-flow-node kafka-flow-classification">
            <strong>{aiSupportFlow.classificationService.name}</strong>
            <span>{aiSupportFlow.classificationService.detail}</span>
          </div>
        </div>

        <svg className="kafka-flow-routes" viewBox="0 0 720 176" preserveAspectRatio="none">
          <path className="kafka-flow-route kafka-flow-route-outbound" d="M72 56 H648" />
          <path className="kafka-flow-route kafka-flow-route-inbound" d="M648 124 H72" />
          <circle className="kafka-flow-junction" cx="360" cy="56" r="4" />
          <circle className="kafka-flow-junction" cx="360" cy="124" r="4" />
          {signalMotion && (
            <>
              <motion.circle
                className="kafka-flow-signal kafka-flow-signal-outbound"
                cx="72"
                cy="56"
                r="5"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0], cx: [72, 72, 648, 648] }}
                transition={{ duration: 1.8, delay: 0.2, times: [0, 0.1, 0.9, 1], ease: premiumEase }}
              />
              <motion.circle
                className="kafka-flow-signal kafka-flow-signal-inbound"
                cx="648"
                cy="124"
                r="5"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0], cx: [648, 648, 72, 72] }}
                transition={{ duration: 1.8, delay: 2.05, times: [0, 0.1, 0.9, 1], ease: premiumEase }}
              />
            </>
          )}
        </svg>

        <div className="kafka-flow-label kafka-flow-label-outbound">
          <span>{aiSupportFlow.outbound}</span>
          <i>→</i>
        </div>
        <div className="kafka-flow-label kafka-flow-label-inbound">
          <i>←</i>
          <span>{aiSupportFlow.inbound}</span>
        </div>
      </div>
    </div>
  );
}

const capturedAiLifecycle = [
  {
    label: "Ticket submitted",
    value: "201 Created",
    detail: "AI_PROCESSING",
  },
  {
    label: "Kafka outbound",
    value: "ticket.created",
    detail: "HIGH priority",
  },
  {
    label: "AI classification",
    value: "ACCOUNT · 0.95",
    detail: "GPT-4o mini · 3,516 ms",
  },
  {
    label: "Kafka return",
    value: "ticket.processed",
    detail: "success · 220 tokens",
  },
  {
    label: "Saved ticket",
    value: "IN_PROGRESS",
    detail: "category updated",
  },
];

function CapturedAiLifecycle({ monitoring }: { monitoring: string }) {
  const { reduceMotion } = useMotionPreferences();

  return (
    <figure className="ai-lifecycle-evidence" aria-labelledby="ai-lifecycle-title">
      <figcaption className="ai-lifecycle-heading">
        <span>Captured lifecycle</span>
        <div>
          <strong id="ai-lifecycle-title">One ticket. Two Kafka topics. One saved result.</strong>
          <p>A synthetic local run captured from the real services.</p>
        </div>
      </figcaption>

      <ol className="ai-lifecycle-trace">
        {capturedAiLifecycle.map((stage, index) => (
          <motion.li
            key={stage.label}
            className="ai-lifecycle-stage"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: reduceMotion ? 0 : index * 0.07, ease: premiumEase }}
          >
            <span className="ai-lifecycle-index">0{index + 1}</span>
            <div>
              <span>{stage.label}</span>
              <strong>{stage.value}</strong>
              <code>{stage.detail}</code>
            </div>
          </motion.li>
        ))}
      </ol>

      <div className="ai-lifecycle-footnote">
        <div>
          <p>Demo identity and event UUIDs omitted. Classification values are unchanged.</p>
          <p>{monitoring}</p>
        </div>
        <a
          href="/project-evidence/ai-support-grafana-dashboard.png"
          target="_blank"
          rel="noreferrer"
        >
          Open runtime dashboard
        </a>
      </div>
    </figure>
  );
}

function EventDrivenProject() {
  const [failureIsolation, monitoring, testCoverage] = aiSupport.decisions;
  const [flowOpen, setFlowOpen] = useState(false);
  const { reduceMotion } = useMotionPreferences();

  return (
    <motion.article
      layout
      className="event-project"
      transition={{ layout: { duration: reduceMotion ? 0 : 0.5, ease: premiumEase } }}
    >
        <div className="event-project-copy">
          <h3>{aiSupport.name}</h3>
          <p className="project-one-liner">{aiSupport.oneLiner}</p>
          <p className="project-description">{aiSupport.description}</p>
        </div>

        <div className="event-project-runtime">
          <ProjectMetrics project={aiSupport} compact />
          <div className={`kafka-disclosure ${flowOpen ? "kafka-disclosure-open" : ""}`}>
            <div className="kafka-disclosure-summary">
              <div>
                <span>Architecture</span>
                <p aria-label="Ticket service to Kafka to Classification, then back through Kafka to update the ticket">
                  Ticket service <i aria-hidden="true">→</i> Kafka <i aria-hidden="true">→</i> Classification
                  <i aria-hidden="true">→</i> Kafka <i aria-hidden="true">→</i> Ticket update
                </p>
              </div>
              <button
                type="button"
                className="kafka-disclosure-button"
                aria-expanded={flowOpen}
                aria-controls="ai-support-kafka-flow"
                onClick={() => setFlowOpen((current) => !current)}
              >
                <span>{flowOpen ? "Hide Kafka flow" : "Explore Kafka flow"}</span>
                <i aria-hidden="true" />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {flowOpen && (
                <motion.div
                  id="ai-support-kafka-flow"
                  className="kafka-disclosure-panel"
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
                  transition={{ duration: reduceMotion ? 0.2 : 0.5, ease: premiumEase }}
                >
                  <KafkaLinework />
                  <ul className="project-decisions kafka-detail-decisions">
                    <ProjectDecision>{failureIsolation}</ProjectDecision>
                    <ProjectDecision>{testCoverage}</ProjectDecision>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="event-project-details">
          <ProjectDetailDisclosure
            id="ai-support-captured-ticket-run"
            label="View captured ticket run"
            hideLabel="Hide captured ticket run"
          >
            <CapturedAiLifecycle monitoring={monitoring} />
          </ProjectDetailDisclosure>
          <div className="project-footer">
            <ProjectTags project={aiSupport} />
            <ProjectLinks project={aiSupport} />
          </div>
        </div>
    </motion.article>
  );
}

function SchoolemSignal() {
  const { reduceMotion, allowScrollMotion } = useMotionPreferences();
  const scrollMotion = !reduceMotion && allowScrollMotion;
  const renderNode = (key: string, index: number, label: string, detail: string, delay: number) => (
    <motion.div
      key={key}
      className={`schoolem-flow-node schoolem-flow-node-${key}`}
      initial={scrollMotion ? { opacity: 0, y: 8 } : false}
      whileInView={scrollMotion ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.65 }}
      transition={{ duration: 0.45, delay: scrollMotion ? delay : 0, ease: premiumEase }}
    >
      <span>0{index + 1}</span>
      <div>
        <strong>{label}</strong>
        <small>{detail}</small>
      </div>
    </motion.div>
  );

  return (
    <div
      className="supporting-visual schoolem-signal"
      role="img"
      aria-label="Schoolem messaging service saves a message in the database. After the transaction commits, it publishes a Supabase Realtime event and sends a notification."
    >
      <div className="schoolem-signal-track" aria-hidden="true">
        {renderNode("message", 0, "Message", "Spring Boot", 0)}

        <div className="schoolem-flow-link">
          <motion.span
            initial={scrollMotion ? { opacity: 0, scaleX: 0 } : false}
            whileInView={scrollMotion ? { opacity: 1, scaleX: 1 } : undefined}
            viewport={{ once: true, amount: 0.65 }}
            transition={{ duration: 0.5, delay: scrollMotion ? 0.1 : 0, ease: premiumEase }}
          />
        </div>

        {renderNode("commit", 1, "Commit", "Database", 0.16)}

        <motion.div
          className="schoolem-flow-branch"
          initial={scrollMotion ? { opacity: 0, scaleX: 0.5 } : false}
          whileInView={scrollMotion ? { opacity: 1, scaleX: 1 } : undefined}
          viewport={{ once: true, amount: 0.65 }}
          transition={{ duration: 0.5, delay: scrollMotion ? 0.26 : 0, ease: premiumEase }}
        >
          <span />
          <span />
        </motion.div>

        <div className="schoolem-flow-outputs">
          {renderNode("realtime", 2, "Realtime", "Supabase", 0.34)}
          {renderNode("notify", 3, "Notify", "After commit", 0.4)}
        </div>
      </div>
    </div>
  );
}

function SteelWorksDashboardEvidence() {
  const [imageReady, setImageReady] = useState(false);

  return (
    <figure className="supporting-visual steelworks-dashboard-evidence">
      <a
        href="/project-evidence/steelworks-dashboard.png"
        target="_blank"
        rel="noreferrer"
        aria-label="Open full-size SteelWorks dashboard screenshot"
      >
        <img
          className={imageReady ? "steelworks-dashboard-image-ready" : undefined}
          src="/project-evidence/steelworks-dashboard.png"
          alt="Week 2026-W03 issue summary. Line 1 recorded one material shortage and two tool wear issues. Line 4 recorded two sensor faults."
          width={1684}
          height={1558}
          decoding="async"
          onLoad={() => setImageReady(true)}
        />
      </a>
      <figcaption>
        <p>Five issues affected three lots. Tool wear and sensor faults each occurred twice.</p>
      </figcaption>
    </figure>
  );
}

function SchoolemMessageDemo() {
  return (
    <figure className="schoolem-message-demo">
      <video
        controls
        playsInline
        preload="none"
        poster="/project-evidence/schoolem-message-demo-poster.webp"
        width={720}
        height={1000}
        aria-label="Schoolem live message delivery demo"
      >
        <source src="/project-evidence/schoolem-message-demo.mp4" type="video/mp4" />
      </video>
      <figcaption>
        In this local demo, Avery sends a message and it appears in Jordan’s open chat through Supabase Realtime.
      </figcaption>
    </figure>
  );
}

function SupportingProject({ project, variant }: { project: Project; variant: "schoolem" | "steelworks" }) {
  const descriptionSentences = project.description.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((sentence) => sentence.trim()) ?? [project.description];
  const [descriptionSummary, ...descriptionDetails] = descriptionSentences;
  const visibleDecisionCount = variant === "steelworks" ? 2 : 1;
  return (
    <article className={`supporting-project supporting-project-${variant}`}>
      <div className="supporting-project-copy">
        <h3>{project.name}</h3>
        <p className="project-one-liner">{project.oneLiner}</p>
        {project.role && <p className="project-role">{project.role}</p>}
        <p className="project-description">{descriptionSummary}</p>
        {variant === "steelworks" && (
          <ProjectDetailDisclosure
            id="steelworks-dashboard"
            label="View dashboard"
            hideLabel="Hide dashboard"
            animatePanel={false}
          >
            <SteelWorksDashboardEvidence />
          </ProjectDetailDisclosure>
        )}
      </div>
      <div className="supporting-project-evidence">
        <ProjectMetrics project={project} compact />
        <ul className="project-decisions project-decisions-primary">
          {project.decisions.slice(0, visibleDecisionCount).map((decision) => <ProjectDecision key={decision}>{decision}</ProjectDecision>)}
        </ul>
      </div>
      {variant === "schoolem" && (
        <div className="supporting-project-artifact">
          <SchoolemSignal />
          <ProjectDetailDisclosure
            id="schoolem-message-demo"
            label="Watch message delivery"
            hideLabel="Hide message demo"
            animatePanel={false}
          >
            <SchoolemMessageDemo />
          </ProjectDetailDisclosure>
        </div>
      )}
      <div className="supporting-project-meta">
        <ProjectDetailDisclosure id={`${project.id}-engineering-details`} label="View engineering notes">
          {descriptionDetails.length > 0 && <p className="project-detail-copy">{descriptionDetails.join(" ")}</p>}
          <ul className="project-decisions project-decisions-secondary">
            {project.decisions.slice(visibleDecisionCount).map((decision) => <ProjectDecision key={decision}>{decision}</ProjectDecision>)}
          </ul>
          {project.tags.length > 4 && (
            <div className="project-detail-tags" aria-label={`Additional ${project.name} technologies`}>
              {project.tags.slice(4).map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
            </div>
          )}
        </ProjectDetailDisclosure>
        <div className="project-footer">
          <ProjectTags project={project} limit={4} />
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

function ProjectGallery() {
  const initialProjectIndex = projectIndexFromHash();
  const [selectedIndex, setSelectedIndex] = useState(initialProjectIndex >= 0 ? initialProjectIndex : 0);
  const galleryIndexRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndexRef = useRef(selectedIndex);
  const pendingProjectLink = useRef<number | null>(null);
  const { reduceMotion, allowScrollMotion } = useMotionPreferences();
  const selectedProject = projects[selectedIndex];
  const panelMotion = !reduceMotion && allowScrollMotion;

  const updateProjectSelection = (index: number, moveFocus = false) => {
    pendingProjectLink.current = null;
    if (selectedIndexRef.current !== index) {
      selectedIndexRef.current = index;
      setSelectedIndex(index);
    }

    const nextHash = `${projectHashPrefix}${encodeURIComponent(projects[index].id)}`;
    if (window.location.hash !== nextHash) window.history.replaceState(null, "", nextHash);
    if (moveFocus) tabRefs.current[index]?.focus();
  };

  const scrollProjectIntoView = (index: number, behavior: ScrollBehavior) => {
    const list = galleryIndexRef.current;
    const item = tabRefs.current[index]?.closest<HTMLElement>(".project-selector-shell");
    if (!list || !item) return;

    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
      behavior,
    });
  };

  // The incoming panel can mount after the previous panel's exit animation.
  const landOnLinkedPanel = useCallback((panel: HTMLDivElement | null) => {
    const index = pendingProjectLink.current;
    if (index === null || panel?.id !== `project-panel-${projects[index].id}`) return;
    void document.fonts.ready.then(() => {
      if (pendingProjectLink.current !== index || projectIndexFromHash() !== index || !panel.isConnected) return;
      const heading = panel.querySelector("h3");
      if (!heading) return;
      pendingProjectLink.current = null;
      // Layout offsets exclude the temporary transforms used by the entrance animations.
      let top = 0;
      for (let el: HTMLElement | null = heading; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 72;
      window.scrollTo({ top: top - headerBottom - 28, behavior: "instant" });
    });
  }, []);

  useEffect(() => {
    const syncProjectFromHash = () => {
      const index = projectIndexFromHash();
      pendingProjectLink.current = index < 0 ? null : index;
      if (index < 0) return;
      selectedIndexRef.current = index;
      setSelectedIndex(index);
      window.requestAnimationFrame(() => {
        landOnLinkedPanel(document.querySelector(`#project-panel-${projects[index].id}`));
        const tab = tabRefs.current[index];
        const list = tab?.closest<HTMLElement>(".project-gallery-index");
        const item = tab?.closest<HTMLElement>(".project-selector-shell");
        if (list && item) {
          list.scrollTo({
            left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
            behavior: "auto",
          });
        }
      });
    };

    window.addEventListener("hashchange", syncProjectFromHash);
    syncProjectFromHash();
    return () => window.removeEventListener("hashchange", syncProjectFromHash);
  }, [landOnLinkedPanel]);

  const selectProject = (index: number, moveFocus = false) => {
    updateProjectSelection(index, moveFocus);
  };

  const navigateProject = (index: number) => {
    if (index < 0 || index >= projects.length) return;
    updateProjectSelection(index);
    scrollProjectIntoView(index, reduceMotion ? "auto" : "smooth");
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % projects.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + projects.length) % projects.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = projects.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      selectProject(nextIndex, true);
    }
  };

  const renderSelectedProject = () => {
    switch (selectedProject.id) {
      case issueTracker.id:
        return <FeaturedProject />;
      case aiSupport.id:
        return <EventDrivenProject />;
      case schoolem.id:
        return <SupportingProject project={schoolem} variant="schoolem" />;
      default:
        return <SupportingProject project={steelworks} variant="steelworks" />;
    }
  };

  return (
    <Reveal preset="body" amount={0.08}>
      <div className="project-gallery">
        <div className="project-gallery-heading">
          <p>Project index</p>
          <span>Choose a project to inspect its architecture, engineering decisions, and evidence.</span>
        </div>

        <div className="mobile-project-controls" aria-label="Mobile project navigation">
          <span className="mobile-project-progress" aria-live="polite">
            0{selectedIndex + 1} / 0{projects.length}
          </span>
          <div className="mobile-project-buttons">
            <button
              type="button"
              className="mobile-project-control"
              aria-label="Previous project"
              disabled={selectedIndex === 0}
              onClick={() => navigateProject(selectedIndex - 1)}
            >
              <PiArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="mobile-project-control"
              aria-label="Next project"
              disabled={selectedIndex === projects.length - 1}
              onClick={() => navigateProject(selectedIndex + 1)}
            >
              <PiArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={galleryIndexRef}
          className="project-gallery-index"
          role="tablist"
          aria-label="Selected software projects"
        >
          {projects.map((project, index) => {
            const selected = selectedIndex === index;
            const evidence = project.id === steelworks.id
              ? { label: "testing", value: "pytest + Playwright" }
              : project.metrics[0];

            return (
              <motion.div
                key={project.id}
                className="project-selector-shell"
                role="presentation"
                initial={panelMotion ? { opacity: 0, y: 12 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.45 }}
                transition={{
                  duration: reduceMotion ? 0.2 : 0.5,
                  delay: panelMotion ? index * 0.06 : 0,
                  ease: premiumEase,
                }}
              >
                <button
                  ref={(node) => { tabRefs.current[index] = node; }}
                  id={`project-tab-${project.id}`}
                  type="button"
                  role="tab"
                  className={`project-selector ${selected ? "project-selector-selected" : ""}`}
                  aria-selected={selected}
                  aria-controls={`project-panel-${project.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectProject(index)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span className="project-card-frost" aria-hidden="true">
                    <span className="project-card-frost-corner"><i /><i /><i /><i /></span>
                    <span className="project-card-frost-corner"><i /><i /><i /><i /></span>
                  </span>
                  {selected && (
                    <motion.span
                      className="project-selector-selection"
                      layoutId="project-selector-selection"
                      transition={{ duration: reduceMotion ? 0.01 : 0.5, ease: premiumEase }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="project-selector-topline">
                    <span>0{index + 1}</span>
                  </span>
                  <strong>{project.name}</strong>
                  <span className="project-selector-summary">{project.oneLiner}</span>
                  {evidence && (
                    <span className="project-selector-evidence">
                      <span>{evidence.label.replaceAll("_", " ")}</span>
                      <strong>{evidence.value}</strong>
                    </span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>

        <div className="project-stage">
          <div className="project-stage-heading" aria-hidden="true">
            <span>0{selectedIndex + 1} / 0{projects.length}</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedProject.id}
              id={`project-panel-${selectedProject.id}`}
              ref={landOnLinkedPanel}
              role="tabpanel"
              aria-labelledby={`project-tab-${selectedProject.id}`}
              className="project-stage-panel"
              initial={{ opacity: 0, y: panelMotion ? 16 : 0 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: panelMotion ? -10 : 0 }}
              transition={{ duration: reduceMotion ? 0.2 : 0.5, ease: premiumEase }}
            >
              {renderSelectedProject()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Reveal>
  );
}

export default function PortfolioSections() {
  const coreSkillNames = new Set(["Java", "Spring Boot", "Apache Kafka", "REST APIs", "Kubernetes", "Docker", "PostgreSQL", "Redis"]);
  const coreSkills = skills.flatMap((group) => group.items).filter((item) => coreSkillNames.has(item));

  return (
    <div className="portfolio-sections">
      <Section id="projects" title="Systems with evidence." wide>
        <div className="projects-intro">
          <p>Selected work</p>
          <span>Backend architecture, data boundaries, asynchronous services, automated tests, and production monitoring.</span>
        </div>
        <ProjectGallery />
        <div className="mt-8 flex justify-end">
          <ExternalLink href={site.github} className="button-quiet project-all-link">View all projects on GitHub</ExternalLink>
        </div>
      </Section>

      <Section id="about" title="Profile and core stack.">
        <div className="profile-stack-layout">
          <div className="profile-column">
            <p className="profile-label">Backend first. Full stack when it matters.</p>
            <div className="about-copy">
              {about.paragraphs.map((paragraph) => (
                <div key={paragraph}>
                  <p>{paragraph}</p>
                </div>
              ))}
            </div>
          </div>

          <section id="skills" className="core-stack-panel" aria-labelledby="skills-heading">
            <div className="core-stack-heading">
              <div>
                <span>Core backend stack</span>
                <h3 id="skills-heading" tabIndex={-1}>Java systems from API to deployment.</h3>
              </div>
              <p>Languages, frameworks, infrastructure, data, testing, and observability.</p>
            </div>
            <div className="core-skills" aria-label="Core backend technologies">
              {coreSkills.map((item) => (
                <span key={item} className="core-skill-item">
                  <TechIcon name={item} />
                  <strong>{item}</strong>
                </span>
              ))}
            </div>
            <div className="skills-list skills-list-supporting">
              {skills.map((group) => {
                const supportingItems = group.items.filter((item) => !coreSkillNames.has(item));
                if (supportingItems.length === 0) return null;
                return (
                  <div key={group.group} className="skill-row">
                    <h3>{group.group}</h3>
                    <div>
                      {supportingItems.map((item) => (
                        <span key={item} className="skill-item">
                          <TechIcon name={item} />
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </Section>

      <Section id="experience" title="Education and additional experience.">
        <div className="experience-layout experience-layout-education-first">
          <aside className="education-card">
            <p className="education-kicker">Education</p>
            <h3>{education.degree}</h3>
            <p>{education.school}</p>
            <div className="education-metrics">
              <div><strong>{education.gpa}</strong><span>GPA</span></div>
              <div><strong>{education.grad}</strong><span>Graduated</span></div>
            </div>
            <div className="education-coursework">
              <span>Relevant coursework</span>
              <p>{education.coursework.join(" · ")}</p>
            </div>
          </aside>

          <div className="experience-column">
            <p className="experience-list-label">Additional experience</p>
            <div className="experience-list">
              {experience.map((item) => (
                <article key={`${item.org}-${item.role}`}>
                  <div>
                    <h3>{item.role}</h3>
                    <p>{item.org}</p>
                    {item.bullets.length > 0 && <p className="experience-detail">{item.bullets.join(" ")}</p>}
                  </div>
                  <div className="experience-meta"><p>{item.period}</p><p>{item.location}</p></div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="contact" title="Build something reliable." wide>
        <div className="contact-panel">
          <div>
            <p>For software engineering opportunities, project questions, or a conversation about the work shown here.</p>
            <a href={`mailto:${site.email}`} className="contact-email">{site.email}</a>
          </div>
          <div className="contact-links">
            {socialLinks.map(({ label, href, Icon }) => (
              <ExternalLink key={label} href={href} className="social-link"><Icon aria-hidden="true" /><span>{label}</span></ExternalLink>
            ))}
            <a href={site.resumeUrl} download={site.resumeFilename} className="social-link">Résumé</a>
          </div>
        </div>
      </Section>
    </div>
  );
}
