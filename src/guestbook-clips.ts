export function setupGuestbookClips(root: HTMLElement) {
  const videos = [...root.querySelectorAll<HTMLVideoElement>('.guestbook-clip')]
  const titles = [...root.querySelectorAll<HTMLElement>('[data-credit-clip]')]
  const shown = new Set<HTMLElement>()
  let active = false
  let playing: HTMLVideoElement | undefined

  function prepare(title: HTMLElement) {
    const video = videos.find(clip => clip.dataset.clip === title.dataset.creditClip)
    if (video && !video.hasAttribute('src')) video.src = video.dataset.src!
    return video
  }

  function stop() {
    if (!playing) return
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
      if (playing === video) video.dataset.visible = ''
    })
    video.addEventListener('timeupdate', () => {
      if (video.duration - video.currentTime < .25) delete video.dataset.visible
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
