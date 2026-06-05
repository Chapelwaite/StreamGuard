import { ChevronDown } from 'lucide-react';

const baseId = (name, label) =>
  name || (label ? label.toString().toLowerCase().replace(/\s+/g, '-') : undefined);

export default function Select({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  error,
  hint,
  required,
  className = '',
  ...rest
}) {
  const id = rest.id || baseId(name, label);

  const selectClasses = [
    'input-base appearance-none pr-9 cursor-pointer',
    error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-300"
        >
          {label}
          {required && <span className="ml-0.5 text-red-400">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          aria-invalid={error ? true : undefined}
          className={selectClasses}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
