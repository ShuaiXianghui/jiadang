/** Cloudflare Web Analytics — 设置 VITE_CF_BEACON_TOKEN 后生效 */
export function initAnalytics(): void {
  const token = import.meta.env.VITE_CF_BEACON_TOKEN as string | undefined
  if (!token || typeof document === 'undefined') return
  if (document.querySelector('script[data-cf-beacon]')) return

  const script = document.createElement('script')
  script.defer = true
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.setAttribute('data-cf-beacon', JSON.stringify({ token }))
  document.head.appendChild(script)
}
