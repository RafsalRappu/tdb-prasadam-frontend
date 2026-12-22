import type { Temple } from '../../api'
import { Field, inputClass } from '../../components/ui/Field'

interface TemplePickerProps {
  temples: Temple[]
  value: string
  onChange: (templeId: string) => void
}

export function TemplePicker({ temples, value, onChange }: TemplePickerProps) {
  return (
    <Field id="temple" label="Temple">
      {(control) => (
        <select {...control} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass(false)}>
          {temples.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.location})
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
