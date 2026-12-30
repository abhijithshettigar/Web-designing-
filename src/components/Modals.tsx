import { useEffect, useState } from 'react';
import { X, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { COMPANY, type ProjectItem, type ServiceItem } from '../data/aqvornData';
import { ProjectVisual } from './ProjectVisual';

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onEnquire: (serviceTitle: string) => void;
}

export function ServiceModal({ service, onClose, onEnquire }: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-cyan-400/30 p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
          aria-label="Close service details"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-xs font-mono-tech text-sky-600 dark:text-cyan-400 mb-2">
          {service.number}. Capability Overview
        </p>
        <h3
          id="service-modal-title"
          className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white mb-3"
        >
          {service.title}
        </h3>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {service.details}
        </p>

        <div className="space-y-2.5 mb-7">
          {service.capabilities.map((cap) => (
            <div key={cap} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-0.5" />
              <span>{cap}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onEnquire(service.title);
              onClose();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
          >
            Start a Project
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500 dark:hover:border-cyan-400/50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onEnquire: (serviceTitle: string) => void;
}

export function ProjectModal({ project, onClose, onEnquire }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl bg-white dark:bg-[#081224] border border-slate-200 dark:border-cyan-400/30 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full shrink-0 bg-slate-950 overflow-hidden">
          <ProjectVisual project={project} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400"
            aria-label="Close project concept"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs text-cyan-300 font-medium">
              {project.category} · {project.statusLabel}
            </p>
            <h3 id="project-modal-title" className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              {project.title}
            </h3>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.overview}
          </p>

          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
              Concept Architecture Highlights
            </h4>
            <ul className="space-y-2">
              {project.architecture.map((line) => (
                <li key={line} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            Note: This entry is presented strictly as an AQVORN engineering concept demonstration and not as a delivered client engagement.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onEnquire(project.serviceLink);
                onClose();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
            >
              Discuss Similar Solution
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const DEMO_SLIDES = [
  {
    title: 'Robotics & Articulated Control',
    subtitle: 'Interactive kinematics & hardware packaging',
    desc: 'Every AQVORN robotics concept pairs precision metallic mechanical design with clean software interfaces for simulation, motion profiling, and control clarity.',
    image: '/src/assets/images/project_robotics_arm_1798644578918.jpg',
    jumpTo: '#projects',
  },
  {
    title: 'AI & Spatial Perception',
    subtitle: 'Structured light scanning & intelligent analysis',
    desc: 'We explore practical computer vision and optical inspection architectures designed to bridge physical hardware signals with actionable software insight.',
    image: '/src/assets/images/project_ai_autonomous_1798644579476.jpg',
    jumpTo: '#services',
  },
  {
    title: 'Smart Electronics & IoT',
    subtitle: 'Custom boards, firmware & wireless nodes',
    desc: 'From schematic architecture and thermal design to microcontroller firmware and responsive telemetry portals, hardware and software evolve together.',
    image: '/src/assets/images/project_smart_iot_1798644579478.jpg',
    jumpTo: '#innovation',
  },
  {
    title: 'Inside the Innovation Lab',
    subtitle: 'Explore. Experiment. Innovate.',
    desc: 'AQVORN unites prototyping benches, digital interfaces, and 3D WebGL experiences into a focused engineering workflow built for modern innovators.',
    image: COMPANY.labImage,
    jumpTo: '#contact',
  },
];

export function WatchDemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const slide = DEMO_SLIDES[slideIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-label="AQVORN Interactive Showcase"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-xl bg-[#060f1f] border border-cyan-400/35 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full bg-slate-950">
          <img
            src={slide.image}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060f1f] via-[#060f1f]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-lg bg-black/65 text-white hover:bg-black/90 transition-colors"
            aria-label="Close showcase"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setSlideIdx((i) => (i - 1 + DEMO_SLIDES.length) % DEMO_SLIDES.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/60 text-white hover:bg-cyan-500/30 transition-colors"
            aria-label="Previous chapter"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((i) => (i + 1) % DEMO_SLIDES.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/60 text-white hover:bg-cyan-500/30 transition-colors"
            aria-label="Next chapter"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-mono-tech text-cyan-400">
              Chapter 0{slideIdx + 1} / 0{DEMO_SLIDES.length} · {slide.subtitle}
            </p>
            <h3 className="font-display text-2xl font-semibold text-white mt-1">
              {slide.title}
            </h3>
            <p className="text-sm text-slate-300 mt-2 max-w-xl leading-relaxed">
              {slide.desc}
            </p>
          </div>

          <a
            href={slide.jumpTo}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            Explore Section
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="px-6 pb-5 flex items-center gap-2">
          {DEMO_SLIDES.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setSlideIdx(idx)}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx === slideIdx ? 'bg-cyan-400' : 'bg-slate-700 hover:bg-slate-600'
              }`}
              aria-label={`View chapter ${idx + 1}: ${item.title}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
