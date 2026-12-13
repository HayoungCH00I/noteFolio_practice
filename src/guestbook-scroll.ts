export function setupGuestbookScroll(root: HTMLElement, compose: HTMLDialogElement) {
  const toggle = root.querySelector<HTMLButtonElement>('.guestbook-scroll-toggle')!
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let active = false
  let enabled = !reducedMotion.matches
  let frame = 0
  let timer = 0
  let previousTime: number | undefined
  let remainder = 0

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = timer = remainder = 0
    previousTime = undefined
  }

  function tick(time: number) {
    frame = 0
    if (!active || !enabled || compose.open || document.activeElement?.closest('.guestbook-note-actions')) return
    const viewport = document.scrollingElement
    if (!viewport || viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1) {
      previousTime = undefined
      return
    }
    if (previousTime !== undefined) {
      remainder += Math.min(48, time - previousTime) * .027
      const pixels = Math.floor(remainder)
      if (pixels) viewport.scrollTop += pixels
      remainder -= pixels
    }
    previousTime = time
    frame = requestAnimationFrame(tick)
  }

  function resume(delay = 0) {
    if (!active || !enabled || compose.open || timer || frame) return
    if (delay) {
      timer = window.setTimeout(() => { timer = 0; resume() }, delay)
    } else frame = requestAnimationFrame(tick)
  }

  function pauseForInteraction() { stop(); resume(3200) }

  function updateToggle() {
    toggle.textContent = enabled ? '스크롤 일시정지' : '자동 스크롤 시작'
    toggle.setAttribute('aria-pressed', String(enabled))
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled
    updateToggle()
    stop()
    resume()
  })
  root.addEventListener('wheel', pauseForInteraction, { passive: true })
  root.addEventListener('pointerdown', pauseForInteraction, { passive: true })
  root.addEventListener('focusout', (event) => {
    if (event.target instanceof HTMLElement && event.target.closest('.guestbook-note-actions')) pauseForInteraction()
  })
  root.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'].includes(event.key)) pauseForInteraction()
  })
  compose.addEventListener('close', pauseForInteraction)
  reducedMotion.addEventListener('change', () => {
    enabled = !reducedMotion.matches
    updateToggle()
    stop()
    resume()
  })
  new ResizeObserver(() => resume()).observe(root)

  updateToggle()
  return { setActive(next: boolean) {
    if (active === next) return
    active = next
    stop()
    resume(1300)
  } }
}
