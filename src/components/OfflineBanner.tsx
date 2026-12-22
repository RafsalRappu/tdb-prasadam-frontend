import { useOnlineStatus } from '../lib/useOnlineStatus'

export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <div role="status" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
      You are offline. Your cart is saved, and you can order again once you are back online.
    </div>
  )
}
