import { Check, Paperclip, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { STUDIO_MEDIA } from '../../data/editorialCatalog';

/**
 * Stage 01 3D Visual: Floating Project Brief, Layered Folder & Attachment Sheets.
 */
export function BriefSubmissionObject3D({ layerLift, interactive }) {
  return (
    <div
      style={interactive ? { perspective: '1100px' } : undefined}
      className="relative flex h-56 w-full items-center justify-center"
    >
      {/* Ambient Ground Cast Shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-3 h-7 w-44 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.14)_0%,transparent_72%)]"
      />

      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(10deg) rotateY(-10deg)',
        }}
        className="relative h-44 w-52"
      >
        {/* Back Oatmeal Linen Folder */}
        <div
          style={{ transform: 'translateZ(-18px) translate(-10px, 8px) rotateZ(-4deg)' }}
          className="absolute inset-0 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC] shadow-sm"
        />

        {/* Middle Cream Attachment Sheet */}
        <motion.div
          style={interactive ? { y: layerLift, z: 2, x: 8, rotateZ: 3 } : { transform: 'translateZ(2px) translate(8px, -4px) rotateZ(3deg)' }}
          className="absolute inset-x-2 top-1 bottom-2 rounded-sm border border-[#DCD3C4] bg-[#F8F5EE] p-3 shadow-md"
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-[#8C7A63]">
            <span>Ref. PDF</span>
            <Paperclip className="h-3 w-3 text-[#1E3A5F]" />
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="h-1 w-3/4 rounded-full bg-[#E2DACB]" />
            <div className="h-1 w-1/2 rounded-full bg-[#E8E1D5]" />
          </div>
        </motion.div>

        {/* Front Crisp White Project Brief */}
        <div
          style={{ transform: 'translateZ(22px)' }}
          className="absolute inset-x-1 top-6 bottom-0 rounded-sm border border-[#CFC5B4] bg-white p-4 shadow-[0_18px_36px_-18px_rgba(15,23,42,0.28)]"
        >
          <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#1E3A5F]">
              Brief · 01
            </span>
            <span className="rounded-sm bg-[#F3EFE8] px-1.5 py-0.5 font-mono text-[8px] font-medium text-[#7A6A56]">
              10 Pages
            </span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-2 w-4/5 rounded-sm bg-slate-800/85" />
            <div className="h-1.5 w-full rounded-full bg-[#ECE6DA]" />
            <div className="h-1.5 w-5/6 rounded-full bg-[#ECE6DA]" />
            <div className="h-1.5 w-2/3 rounded-full bg-[#F1EDE5]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Stage 02 3D Visual: Reviewed Document + Highlighted Scope + Inspection Loupe & Approval Seal.
 */
export function ReviewInspectionObject3D({ layerLift, interactive }) {
  return (
    <div
      style={interactive ? { perspective: '1100px' } : undefined}
      className="relative flex h-56 w-full items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="absolute bottom-3 h-7 w-44 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.14)_0%,transparent_72%)]"
      />

      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(10deg) rotateY(-4deg)',
        }}
        className="relative h-44 w-52"
      >
        {/* Underlying Stack Layer */}
        <div
          style={{ transform: 'translateZ(-14px) translate(6px, 6px)' }}
          className="absolute inset-x-2 top-3 bottom-0 rounded-sm border border-[#D4C9B8] bg-[#F3EFE8]"
        />

        {/* Primary Manuscript Under Review */}
        <div
          style={{ transform: 'translateZ(8px)' }}
          className="absolute inset-x-1 top-2 bottom-1 rounded-sm border border-[#CFC5B4] bg-white p-4 shadow-[0_18px_36px_-18px_rgba(15,23,42,0.24)]"
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.16em] text-[#7A6A56]">
            <span>Scope Audit</span>
            <span>Reviewed</span>
          </div>

          <div className="mt-3 space-y-2">
            <div className="h-1.5 w-4/5 rounded-full bg-[#E5DEC9]" />
            {/* Highlighted Review Block */}
            <div className="rounded-sm border-l-2 border-[#1E3A5F] bg-[#1E3A5F]/[0.07] px-2 py-1.5">
              <div className="h-1.5 w-11/12 rounded-full bg-[#1E3A5F]/45" />
              <div className="mt-1 h-1.5 w-3/4 rounded-full bg-[#1E3A5F]/30" />
            </div>
            <div className="h-1.5 w-2/3 rounded-full bg-[#ECE6DA]" />
          </div>
        </div>

        {/* Floating Loupe Inspection Lens */}
        <motion.div
          style={interactive ? { y: layerLift, z: 34 } : { transform: 'translateZ(34px)' }}
          className="absolute -right-2 top-8 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1E3A5F] bg-white/95 shadow-[0_14px_28px_-10px_rgba(30,58,95,0.4)]"
        >
          <Search className="h-5 w-5 text-[#1E3A5F]" />
        </motion.div>

        {/* Confirmation Checkmark Seal */}
        <div
          style={{ transform: 'translateZ(26px)' }}
          className="absolute -bottom-1 left-4 flex items-center gap-1.5 rounded-sm border border-[#1E3A5F]/20 bg-[#132238] px-2.5 py-1 text-[9px] font-mono font-semibold uppercase tracking-wider text-white shadow-md"
        >
          <Check className="h-3 w-3 text-[#C7B8A1]" />
          <span>Timeline Set</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Stage 03 3D Visual: Open Layered Writing Spread + Fanned Pages + Studio Fountain Pen.
 */
export function WritingCreationObject3D({ layerLift, interactive }) {
  return (
    <div
      style={interactive ? { perspective: '1100px' } : undefined}
      className="relative flex h-56 w-full items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="absolute bottom-3 h-7 w-48 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.14)_0%,transparent_72%)]"
      />

      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(10deg) rotateY(4deg)',
        }}
        className="relative h-44 w-56"
      >
        {/* Fanned Rear Draft Sheet Left */}
        <div
          style={{ transform: 'translateZ(-16px) rotateZ(-5deg)' }}
          className="absolute inset-x-3 top-4 bottom-2 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
        />
        {/* Fanned Rear Draft Sheet Right */}
        <div
          style={{ transform: 'translateZ(-8px) rotateZ(4deg)' }}
          className="absolute inset-x-3 top-4 bottom-2 rounded-sm border border-[#DCD3C4] bg-[#F7F4EE]"
        />

        {/* Open Dual-Page Writing Notebook */}
        <div
          style={{ transform: 'translateZ(10px)' }}
          className="absolute inset-x-1 top-5 bottom-1 grid grid-cols-2 overflow-hidden rounded-sm border border-[#C8BEAC] bg-white shadow-[0_20px_40px_-18px_rgba(15,23,42,0.25)]"
        >
          <div className="border-r border-[#EFECE6] bg-[#FAF8F5] p-2.5">
            <div className="h-full overflow-hidden rounded-[2px] border border-[#E6DFD3]">
              <img
                src={STUDIO_MEDIA.article}
                alt="Editorial writing in progress"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="flex flex-col justify-between p-3">
            <div className="space-y-1.5">
              <div className="h-1.5 w-3/4 rounded-sm bg-slate-800" />
              <div className="h-1 w-full rounded-full bg-[#E5DEC9]" />
              <div className="h-1 w-11/12 rounded-full bg-[#ECE6DA]" />
              <div className="h-1 w-4/5 rounded-full bg-[#ECE6DA]" />
              <div className="h-1 w-full rounded-full bg-[#F1EDE5]" />
            </div>
            <span className="font-mono text-[8px] uppercase tracking-wider text-[#8C7A63]">
              Draft · v2
            </span>
          </div>
        </div>

        {/* Sculpted Brushed-Brass & Navy Studio Pen */}
        <motion.div
          aria-hidden="true"
          style={
            interactive
              ? { y: layerLift, z: 38, rotateZ: -32 }
              : { transform: 'translateZ(38px) rotateZ(-32deg)' }
          }
          className="absolute -right-2 top-4 flex h-24 w-2.5 flex-col items-center rounded-full shadow-[0_10px_18px_rgba(15,23,42,0.28)]"
        >
          <div className="h-4 w-2.5 rounded-t-full bg-[#C7B8A1]" />
          <div className="w-2.5 flex-1 bg-[#132238]" />
          <div className="h-3 w-0 border-l-[5px] border-r-[5px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#C7B8A1]" />
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Stage 04 3D Visual: Finished Cloth Hardcover Publication + Cream Page Depth + Delivery Seal.
 */
export function FinalDeliveryObject3D({ layerLift, interactive }) {
  return (
    <div
      style={interactive ? { perspective: '1100px' } : undefined}
      className="relative flex h-56 w-full items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="absolute bottom-3 h-7 w-44 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.16)_0%,transparent_72%)]"
      />

      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(10deg) rotateY(10deg)',
        }}
        className="relative h-44 w-48"
      >
        {/* Cream Page Block Depth Under Bound Cover */}
        <div
          style={{ transform: 'translateZ(-10px) translate(6px, 6px)' }}
          className="absolute inset-0 rounded-sm border border-[#D4C9B8] bg-[#EDE7DC]"
        />
        <div
          style={{ transform: 'translateZ(-4px) translate(3px, 3px)' }}
          className="absolute inset-0 rounded-sm border border-[#DCD3C4] bg-[#F8F5EE]"
        />

        {/* Deep Navy Finished Hardcover Publication */}
        <div
          style={{ transform: 'translateZ(14px)' }}
          className="absolute inset-0 overflow-hidden rounded-sm border border-[#1E293B] bg-[#132238] p-4 text-white shadow-[0_24px_48px_-20px_rgba(15,23,42,0.45)]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-2.5 w-px bg-white/15"
          />
          <div className="flex h-full flex-col justify-between pl-2">
            <div>
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#C7B8A1]">
                Final Edition
              </span>
              <div className="mt-2 h-16 overflow-hidden rounded-[2px] border border-white/15">
                <img
                  src={STUDIO_MEDIA.projectWork}
                  alt="Completed bound report publication"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2">
              <span className="font-serif text-xs font-medium text-white">WriteFlow</span>
              <span className="font-mono text-[8px] uppercase text-[#C7B8A1]">Ready</span>
            </div>
          </div>
        </div>

        {/* Floating Completion Badge */}
        <motion.div
          style={interactive ? { y: layerLift, z: 36 } : { transform: 'translateZ(36px)' }}
          className="absolute -bottom-2 -right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#1E3A5F] text-white shadow-lg"
        >
          <Check className="h-4 w-4" />
        </motion.div>
      </div>
    </div>
  );
}
