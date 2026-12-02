import Reveal from './Reveal';

export default function WorkShowcase() {
  return (
    <section
      id="our-work"
      aria-labelledby="our-work-heading"
      className="scroll-mt-20 border-b border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD3] pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                Our Work · Illustrative Sample Deliverables
              </p>
              <h2
                id="our-work-heading"
                className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                A Glimpse Into the Work We Support.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              The previews below represent illustrative sample formats showing structure,
              typography, tables, and layout styles supported on WriteFlow.
            </p>
          </div>

          {/* 4 Document Mockup Showcase */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* 1. Academic Research Report */}
            <article className="flex flex-col justify-between rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C7A63]">
                    Sample 01 · Academic Research Report
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-slate-900">
                    Academic Research Report
                  </h3>
                </div>
                <span className="rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Illustrative Sample
                </span>
              </div>

              {/* Paper Sheet Mockup */}
              <div className="rounded-sm border border-[#E2DDD4] bg-white p-6 shadow-md shadow-slate-900/5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-[10px] uppercase tracking-widest text-slate-400">
                  <span>Research Paper · Section IV</span>
                  <span>APA / Structured Format</span>
                </div>
                <h4 className="mt-4 font-serif text-lg font-semibold leading-snug text-slate-900">
                  Urban Microclimate Patterns &amp; Green Infrastructure Adoption
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Abstract —</span> A comparative
                  literature synthesis evaluating permeable surface coverage, canopy density, and
                  municipal policy frameworks across temperate regions.
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-[11px]">
                  <div>
                    <span className="text-slate-400">Section 1</span>
                    <p className="font-medium text-slate-800">Literature Review</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Section 2</span>
                    <p className="font-medium text-slate-800">Methodology</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Section 3</span>
                    <p className="font-medium text-slate-800">Citations Index</p>
                  </div>
                </div>

                <p className="mt-3 font-mono text-[10px] text-slate-400">
                  Formatted headings · Footnote structure · Reference list
                </p>
              </div>
            </article>

            {/* 2. Corporate Business Report */}
            <article className="flex flex-col justify-between rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C7A63]">
                    Sample 02 · Corporate Business Report
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-slate-900">
                    Corporate Business Report
                  </h3>
                </div>
                <span className="rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Illustrative Sample
                </span>
              </div>

              {/* Cover + Executive Summary Mockup */}
              <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-[#E2DDD4] bg-white shadow-md shadow-slate-900/5 sm:grid-cols-12">
                <div className="flex flex-col justify-between bg-[#132238] p-5 text-white sm:col-span-5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-slate-300">
                    Annual Brief
                  </span>
                  <div className="my-6">
                    <p className="font-serif text-base font-semibold leading-snug">
                      Regional Operations &amp; Market Outlook
                    </p>
                    <div className="mt-3 h-0.5 w-8 bg-[#C7B8A1]" />
                  </div>
                  <span className="text-[10px] text-slate-400">Executive Summary · Draft</span>
                </div>

                <div className="p-5 sm:col-span-7">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Structured Data Table
                  </p>
                  <table className="mt-2.5 w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1.5 font-medium">Segment</th>
                        <th className="py-1.5 text-right font-medium">Share</th>
                        <th className="py-1.5 text-right font-medium">Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="py-1.5">Enterprise</td>
                        <td className="py-1.5 text-right font-mono">46%</td>
                        <td className="py-1.5 text-right text-[#1E3A5F]">Expanding</td>
                      </tr>
                      <tr>
                        <td className="py-1.5">Mid-Market</td>
                        <td className="py-1.5 text-right font-mono">34%</td>
                        <td className="py-1.5 text-right text-slate-600">Steady</td>
                      </tr>
                      <tr>
                        <td className="py-1.5">Regional</td>
                        <td className="py-1.5 text-right font-mono">20%</td>
                        <td className="py-1.5 text-right text-slate-600">Emerging</td>
                      </tr>
                    </tbody>
                  </table>
                  {/* Minimalist bar chart bars */}
                  <div className="mt-4 flex items-end gap-2 pt-1" aria-hidden="true">
                    <span className="h-4 w-5 bg-[#E6DFD3]" />
                    <span className="h-7 w-5 bg-[#C7B8A1]" />
                    <span className="h-10 w-5 bg-[#1E3A5F]" />
                    <span className="h-12 w-5 bg-slate-900" />
                    <span className="ml-auto text-[10px] text-slate-400">Fig 1.2</span>
                  </div>
                </div>
              </div>
            </article>

            {/* 3. Technical Documentation */}
            <article className="flex flex-col justify-between rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C7A63]">
                    Sample 03 · Technical Documentation
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-slate-900">
                    Technical Documentation
                  </h3>
                </div>
                <span className="rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Illustrative Sample
                </span>
              </div>

              <div className="rounded-sm border border-[#E2DDD4] bg-white p-6 shadow-md shadow-slate-900/5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-[10px] font-mono text-slate-500">
                  <span>GUIDE · v2.4</span>
                  <span>Architecture &amp; API Reference</span>
                </div>
                <h4 className="mt-4 text-sm font-bold text-slate-900">
                  Webhook Verification &amp; Retry Handling
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Step-by-step integration specification detailing signature headers, idempotency
                  keys, and exponential backoff intervals.
                </p>

                <div className="mt-4 rounded-sm border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                  <div className="flex justify-between text-slate-500">
                    <span>POST /v1/events/verify</span>
                    <span>JSON Payload</span>
                  </div>
                  <div className="mt-2 border-t border-slate-200 pt-2 text-[10px] text-slate-600">
                    Header: X-Signature-256 · Timeout: 5000ms · Max Retries: 3
                  </div>
                </div>
              </div>
            </article>

            {/* 4. Professional Article */}
            <article className="flex flex-col justify-between rounded-md border border-[#DFD7CA] bg-[#FAF8F5] p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C7A63]">
                    Sample 04 · Professional Article
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-slate-900">
                    Professional Article
                  </h3>
                </div>
                <span className="rounded-sm border border-[#DFD7CA] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Illustrative Sample
                </span>
              </div>

              <div className="rounded-sm border border-[#E2DDD4] bg-white p-6 shadow-md shadow-slate-900/5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E3A5F]">
                  Editorial Feature · Long-Form
                </span>
                <h4 className="mt-2 font-serif text-lg font-semibold leading-snug text-slate-900">
                  Designing Asynchronous Teams Around Clear Written Briefs
                </h4>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  <span className="float-left mr-2 font-serif text-3xl font-semibold leading-none text-slate-900">
                    W
                  </span>
                  hen organizations replace ad-hoc chat threads with structured written proposals,
                  decisions become searchable, onboarding accelerates, and distributed teams gain
                  shared clarity across time zones.
                </p>
                <blockquote className="mt-4 border-l-2 border-[#C7B8A1] pl-3 font-serif text-xs italic text-slate-700">
                  &ldquo;Clarity in writing reflects clarity in operational thinking.&rdquo;
                </blockquote>
              </div>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
