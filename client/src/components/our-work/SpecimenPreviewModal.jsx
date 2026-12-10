import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, FileText, X } from 'lucide-react';
import { EDITORIAL_EASE } from '../motion/SpatialPrimitives';

export default function SpecimenPreviewModal({ specimen, onClose, onRequestSimilar }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!specimen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [specimen, onClose]);

  return (
    <AnimatePresence>
      {specimen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="specimen-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-sm border border-[#D4C9B8] bg-[#FAF8F5] shadow-[0_32px_90px_-24px_rgba(15,23,42,0.45)]"
          >
            {/* Top Modal Utility Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6DFD3] bg-[#FAF8F5]/95 px-5 py-3.5 backdrop-blur-sm sm:px-7">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 transition-colors hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Gallery
              </button>

              <div className="flex items-center gap-3">
                <span className="hidden rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#7A6A56] sm:inline-block">
                  Illustrative Specimen · Non-Client Sample
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close specimen preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#DFD7CA] bg-white text-slate-600 transition-colors hover:border-slate-900 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Full-Width Publication Visual + Anatomy */}
            <div className="p-5 sm:p-8">
              <div className="overflow-hidden rounded-sm border border-[#D4C9B8] bg-white p-3 shadow-xs sm:p-4">
                <img
                  src={specimen.image}
                  alt={specimen.imageAlt}
                  className="aspect-[16/9] w-full rounded-[2px] object-cover"
                />
              </div>

              <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E3A5F]">
                    <span>{specimen.folio}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#7A6A56]">{specimen.displayCategory}</span>
                  </div>

                  <h2
                    id="specimen-modal-title"
                    className="font-serif text-2xl font-semibold leading-snug text-slate-900 sm:text-3xl"
                  >
                    {specimen.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {specimen.shortDesc}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {specimen.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-[#DFD7CA] bg-white px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Multi-Page Document Outline Breakdown */}
                <div className="rounded-sm border border-[#DFD7CA] bg-white p-5 lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A6A56]">
                      <FileText className="h-3.5 w-3.5 text-[#1E3A5F]" />
                      Document Structure
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {specimen.pagesLabel}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-3">
                    {specimen.pageOutline.map((item) => (
                      <li key={item.section} className="border-b border-[#F5F2EB] pb-2.5 last:border-b-0 last:pb-0">
                        <p className="font-mono text-[11px] font-semibold text-slate-900">
                          {item.section}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DFD3] pt-6">
                <div>
                  <p className="text-xs font-semibold text-slate-800">{specimen.formatLabel}</p>
                  <p className="text-xs text-slate-500">
                    Representative layout structure—tailored to your uploaded syllabus or brief.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onRequestSimilar(specimen.workTypeValue)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A5F]"
                >
                  Request Similar Format
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
