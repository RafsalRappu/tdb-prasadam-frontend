import { useTemples } from '../features/temples/queries'
import { LinkButton } from '../components/ui/LinkButton'
import { Cart } from '../features/cart/Cart'
import { useCartSync } from '../features/cart/useCartSync'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useAppSelector } from './hooks'

export function CartPage() {
  useDocumentTitle('Your cart')
  useCartSync()
  const { templeId, lines } = useAppSelector((state) => state.cart)
  const templeName = useTemples().data?.find((t) => t.id === templeId)?.name

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Cart />

      {lines.length === 0 ? (
        <LinkButton to="/" variant="dark">
          Browse prasadam
        </LinkButton>
      ) : (
        <>
          {templeName && <p className="text-sm text-stone-700">Prasadam of {templeName}</p>}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <LinkButton to={`/?temple=${encodeURIComponent(templeId ?? "")}`} variant="secondary">
              Add more items
            </LinkButton>
            <LinkButton to="/order" className="sm:min-w-64">
              Continue to collection details
            </LinkButton>
          </div>
        </>
      )}
    </div>
  )
}
