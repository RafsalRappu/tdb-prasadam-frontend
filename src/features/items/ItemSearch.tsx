import { useEffect, useRef, useState } from 'react'
import { Field, inputClass } from '../../components/ui/Field'
import { SearchIcon } from '../../components/ui/icons'
import { useDebouncedValue } from '../../lib/useDebouncedValue'

const SEARCH_DELAY_MS = 300

interface ItemSearchProps {
  /** the search text that is in the URL now */
  value: string
  onSearch: (search: string) => void
}

// What is typed shows at once, but the server is only asked once the typing has paused
export function ItemSearch({ value, onSearch }: ItemSearchProps) {
  const [text, setText] = useState(value)
  const debounced = useDebouncedValue(text, SEARCH_DELAY_MS)
  // the last value we put in the URL, to tell it apart from a change made somewhere else
  const sent = useRef(value)
  const onSearchRef = useRef(onSearch)
  useEffect(() => {
    onSearchRef.current = onSearch
  })

  useEffect(() => {
    const next = debounced.trim()
    if (next !== sent.current) {
      sent.current = next
      onSearchRef.current(next)
    }
  }, [debounced])

  // the URL changed by itself (the back button): show what it says
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value
      setText(value)
    }
  }, [value])

  return (
    <Field id="item-search" label="Search items">
      {(control) => (
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-stone-500" />
          <input
            {...control}
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Aravana"
            autoComplete="off"
            maxLength={40}
            className={`${inputClass(false)} pl-11`}
          />
        </div>
      )}
    </Field>
  )
}
