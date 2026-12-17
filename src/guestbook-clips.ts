const corners = ['bottom-left', 'top-right', 'top-left', 'bottom-right'] as const

export function setupGuestbookClips(root: HTMLElement) {
  const video = root.querySelector<HTMLVideoElement>('.guestbook-clip')!
  const rows = [...root.querySelectorAll<HTMLElement>('[data-credit-clip]')]
  const shown = new Set<HTMLElement>()
  let active = false
  let playing: HTMLElement | undefined
  let observer: IntersectionObserver | undefined

  function stop() {
    playing = undefined
    video.pause()
    delete video.dataset.visible
  }

  function next(entries: IntersectionObserverEntry[]) {
    if (!active || document.hidden || playing) return
    const row = entries
      .filter(entry => entry.isIntersecting)
      .map(entry => entry.target as HTMLElement)
      .find(entry => !shown.has(entry))
    if (!row) return

    shown.add(row)
    playing = row
    video.dataset.corner = corners[rows.indexOf(row) % corners.length]!
    video.src = row.dataset.creditClip!
    void video.play().catch(() => { if (playing === row) stop() })
  }

  function observe() {
    observer?.disconnect()
    if (!active || document.hidden) return
    const height = window.innerHeight
    observer = new IntersectionObserver(next, {
      rootMargin: `${-Math.round(height * .30)}px 0px ${-Math.round(height * .35)}px 0px`,
    })
    for (const row of rows) if (!shown.has(row)) observer.observe(row)
  }

  video.addEventListener('playing', () => { if (playing) video.dataset.visible = '' })
  video.addEventListener('ended', () => { stop(); observe() })
  video.addEventListener('error', stop)
  video.addEventListener('timeupdate', () => {
    if (video.duration - video.currentTime < .4) delete video.dataset.visible
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    observe()
  })
  window.addEventListener('resize', observe)

  return {
    setActive(nextActive: boolean) {
      if (active === nextActive) return
      active = nextActive
      stop()
      shown.clear()
      observe()
      if (!active) {
        video.removeAttribute('src')
        video.load()
      }
    },
  }
}
