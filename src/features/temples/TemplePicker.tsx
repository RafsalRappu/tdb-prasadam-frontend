import type { Temple } from '../../api'

interface TemplePickerProps {
  temples: Temple[]
  value: string
  onChange: (templeId: string) => void
}

export function TemplePicker({ temples, value, onChange }: TemplePickerProps) {
  return (
    <div>
      <label htmlFor="temple" className="block text-sm font-medium text-stone-800">
        Temple
      </label>
      <select
        id="temple"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full rounded-md border border-stone-400 bg-white px-3 py-2 text-stone-900"
      >
        {temples.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name} ({t.location})
          </option>
        ))}
      </select>
    </div>
  )
}
