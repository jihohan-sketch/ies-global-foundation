import { cx } from '@/lib/utils'

/** A row of filter buttons, one of which is on. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: (readonly [T, string, number?])[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map(([v, text, count]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onChange(v)}
          className={cx('choice', v === value && 'is-on')}
        >
          {text}
          {count !== undefined && <span className="ml-2 text-[0.75rem] tabular-nums opacity-70">{count}</span>}
        </button>
      ))}
    </div>
  )
}
