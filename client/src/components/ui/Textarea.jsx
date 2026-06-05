const baseId = (name, label) =>
  name || (label ? label.toString().toLowerCase().replace(/\s+/g, '-') : undefined);

export default function Textarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required,
  rows = 3,
  className = '',
  ...rest
}) {
  const id = rest.id || baseId(name, label);

  const textareaClasses = [
    'input-base resize-y',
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

      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className={textareaClasses}
        {...rest}
      />

      {error ? (
        <p className="mt-1.5 text-xs text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
