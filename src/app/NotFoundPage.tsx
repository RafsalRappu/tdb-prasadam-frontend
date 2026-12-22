import { LinkButton } from '../components/ui/LinkButton'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="mx-auto max-w-md space-y-3 rounded-xl border-t-[6px] border-gold-500 bg-brand-100 p-6 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-950">Page not found</h1>
      <p className="text-stone-700">The page you are looking for does not exist.</p>
      <LinkButton to="/">Go to the prasadam list</LinkButton>
    </div>
  )
}
