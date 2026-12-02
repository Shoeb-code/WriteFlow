export default function PageHeader({ eyebrow, title, description, meta = null, actions = null }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200/90 bg-white px-5 py-5 shadow-2xs sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 space-y-1">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {eyebrow}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
          {meta}
        </div>
        {description && <p className="max-w-3xl text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
