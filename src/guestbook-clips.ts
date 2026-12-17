export function setupGuestbookClips(root: HTMLElement) {
  const videos = [...root.querySelectorAll<HTMLVideoElement>('.guestbook-clip')]
  const titles = [...root.querySelectorAll<HTMLElement>('[data-credit-clip]')]
  const credits = root.querySelector<HTMLElement>('.guestbook-game-credits')!
  const shown = new Set<HTMLElement>()
  const coveredNotes = new Set<HTMLElement>()
  let active = false
  let playing: HTMLVideoElement | undefined
  let frame = 0

  function prepare(title: HTMLElement) {
    const video = videos.find(clip => clip.dataset.clip === title.dataset.creditClip)
    if (video && !video.hasAttribute('src')) video.src = video.dataset.src!
    return video
  }

  function keepClipClear(video: HTMLVideoElement) {
    const creditArea = credits.getBoundingClientRect()
    if (creditArea.bottom <= 0 || creditArea.top >= window.innerHeight) {
      stop()
      return
    }
    const area = video.getBoundingClientRect()
    const x = area.left + area.width / 2
    const y = area.top + area.height / 2
    const overlaps = new Set<HTMLElement>()
    let focusedNote = false
    for (const note of root.querySelectorAll<HTMLElement>('.guestbook-note')) {
      const box = note.getBoundingClientRect()
      const dx = Math.max(box.left - x, x - box.right, 0)
      const dy = Math.max(box.top - y, y - box.bottom, 0)
      if (Math.hypot(dx / (area.width / 2), dy / (area.height / 2)) >= 1) continue
      overlaps.add(note)
      if (note.contains(document.activeElement)) focusedNote = true
    }
    for (const note of coveredNotes) {
      if (!overlaps.has(note) || focusedNote) {
        note.removeAttribute('data-clip-overlap')
        coveredNotes.delete(note)
      }
    }
    if (!focusedNote) for (const note of overlaps) {
      if (coveredNotes.has(note)) continue
      note.dataset.clipOverlap = ''
      coveredNotes.add(note)
    }
    video.toggleAttribute('data-visible', !focusedNote && video.duration - video.currentTime >= .25)
    frame = requestAnimationFrame(() => keepClipClear(video))
  }

  function stop() {
    if (!playing) return
    cancelAnimationFrame(frame)
    for (const note of coveredNotes) note.removeAttribute('data-clip-overlap')
    coveredNotes.clear()
    playing.pause()
    delete playing.dataset.visible
    playing = undefined
  }

  const preload = new IntersectionObserver(entries => {
    if (!active || document.hidden) return
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      prepare(entry.target as HTMLElement)
      preload.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px 360px 0px' })

  const reveal = new IntersectionObserver(entries => {
    if (!active || document.hidden) return
    const title = entries
      .filter(entry => entry.isIntersecting)
      .map(entry => entry.target as HTMLElement)
      .find(entry => !shown.has(entry))
    if (!title) return
    const video = prepare(title)
    if (!video) return

    stop()
    playing = video
    shown.add(title)
    reveal.unobserve(title)
    void video.play().catch(() => { if (playing === video) stop() })
  }, { rootMargin: '-56px 0px 0px 0px' })

  function observe() {
    preload.disconnect()
    reveal.disconnect()
    if (!active || document.hidden) return
    for (const title of titles) {
      if (shown.has(title)) continue
      preload.observe(title)
      reveal.observe(title)
    }
  }

  for (const video of videos) {
    video.addEventListener('playing', () => {
      if (playing !== video) return
      cancelAnimationFrame(frame)
      keepClipClear(video)
    })
    for (const event of ['ended', 'error']) {
      video.addEventListener(event, () => {
        if (playing !== video) return
        stop()
        observe()
      })
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    observe()
  })

  return {
    setActive(next: boolean) {
      if (active === next) return
      active = next
      stop()
      shown.clear()
      observe()
      if (!active) {
        for (const video of videos) {
          video.removeAttribute('src')
          video.load()
        }
      }
    },
  }
}
