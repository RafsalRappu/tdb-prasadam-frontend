import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md space-y-3 rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-stone-200">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-stone-700">The page you are looking for does not exist.</p>
      <Link to="/" className="inline-block font-medium text-brand-800 underline underline-offset-2">
        Go to the prasadam list
      </Link>
    </div>
  )
}
