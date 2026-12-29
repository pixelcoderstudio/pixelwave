export const two = (n) => String(n).padStart(2, '0')
export const dateLabel = (date) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
export const matches = (query, ...parts) =>
  parts.flat().join(' ').toLowerCase().includes(query.trim().toLowerCase())
export const rotate = (list, index, by) => list[(index + list.length + by) % list.length]
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const node = document.createElement('textarea')
    node.value = text
    node.style.cssText = 'position:fixed;top:0;opacity:0'
    const last = document.activeElement
    document.body.appendChild(node)
    node.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      /* Manual copy is offered by the caller. */
    }
    node.remove()
    last?.focus({ preventScroll: true })
    return copied
  }
}
