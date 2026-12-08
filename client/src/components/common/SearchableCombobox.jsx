import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, X } from 'lucide-react';

/**
 * Type-and-select combobox allowing users to either filter & pick an existing
 * suggestion or type any custom text value freely.
 */
export default function SearchableCombobox({
  id,
  label,
  required = false,
  optionalHint = '',
  value = '',
  onChange,
  options = [],
  placeholder = 'Type or select...',
  allowCustom = true,
  error = '',
  hint = '',
}) {
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string'
          ? { value: opt, label: opt, sublabel: '' }
          : { value: opt.value, label: opt.label || opt.value, sublabel: opt.sublabel || '' }
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    const q = String(value || '').trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [normalizedOptions, value]);

  const hasExactMatch = useMemo(() => {
    const q = String(value || '').trim().toLowerCase();
    return Boolean(q) && normalizedOptions.some((opt) => opt.value.toLowerCase() === q);
  }, [normalizedOptions, value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectOption = (selectedValue) => {
    onChange(selectedValue);
    setOpen(false);
    setHighlightIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true);
      setHighlightIndex(0);
      return;
    }
    if (!open) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (event.key === 'Enter') {
      if (highlightIndex >= 0 && filteredOptions[highlightIndex]) {
        event.preventDefault();
        selectOption(filteredOptions[highlightIndex].value);
      } else {
        setOpen(false);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
      setHighlightIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-800">
          {label}
          {required && <span className="ml-1 text-rose-600">*</span>}
          {optionalHint && (
            <span className="ml-1.5 text-xs font-normal text-slate-400">({optionalHint})</span>
          )}
        </label>
      )}

      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) setOpen(true);
            setHighlightIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`block w-full rounded-md border bg-white py-2.5 pl-3.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-400 focus:ring-rose-100'
              : 'border-[#CFC5B4] focus:border-[#1E3A5F] focus:ring-slate-200'
          }`}
        />

        <div className="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-2">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(true);
              }}
              aria-label={`Clear ${label || 'field'}`}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setOpen((prev) => !prev)}
            aria-label={`Toggle ${label || 'options'}`}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180 text-[#1E3A5F]' : ''}`}
            />
          </button>
        </div>
      </div>

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-[#D8CFC0] bg-white py-1 shadow-lg"
        >
          {allowCustom && String(value || '').trim() && !hasExactMatch && (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption(value.trim());
              }}
              className="flex cursor-pointer items-center gap-2 border-b border-[#F3EFE8] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#F3EFE8]"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>
                Use custom: <strong className="font-semibold">&ldquo;{value.trim()}&rdquo;</strong>
              </span>
            </li>
          )}

          {filteredOptions.length === 0 ? (
            <li className="px-3.5 py-2.5 text-xs text-slate-500">
              No preset matches — keep typing to use your own value.
            </li>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected =
                String(value || '').trim().toLowerCase() === opt.value.toLowerCase();
              const isHighlighted = idx === highlightIndex;

              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt.value);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-[#F3EFE8] text-slate-900'
                      : isSelected
                        ? 'bg-slate-50 font-medium text-[#1E3A5F]'
                        : 'text-slate-700 hover:bg-[#FAF8F5]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block truncate">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="block truncate text-[11px] text-slate-400">
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-[#1E3A5F]" />}
                </li>
              );
            })
          )}
        </ul>
      )}

      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
