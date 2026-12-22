import { useEffect } from 'react'

const APP_NAME = 'TDB Prasadam Pre-order'

// The title of the browser tab is the first thing a screen reader says about a page
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`
  }, [title])
}
