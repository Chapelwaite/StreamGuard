const baseInputId = (name, label) =>
  name || (label ? label.toString().toLowerCase().replace(/\s+/g, '-') : undefined);

export default function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  hint,
  required,
  icon: Icon,
  className = '',
  ...rest
}) {
  const id = rest.id || baseInputId(name, label);

  const inputClasses = [
    'input-base',
    Icon ? 'pl-9' : '',
    error
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30'
      : '',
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
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? true : undefined}
          className={inputClasses}
          {...rest}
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
