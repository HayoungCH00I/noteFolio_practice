export function setupGuestbookMusic(root: HTMLElement, entryLinks: HTMLAnchorElement[]) {
  const audio = root.querySelector<HTMLAudioElement>('.guestbook-music')!
  const toggle = root.querySelector<HTMLButtonElement>('.guestbook-music-toggle')!
  const label = toggle.querySelector<HTMLElement>('[data-guestbook-music-label]')!
  let enabled = true
  let active = false

  function updateToggle() {
    const playing = !audio.paused && !audio.ended && !audio.error
    toggle.setAttribute('aria-pressed', String(playing))
    label.textContent = playing ? '음악 끄기' : '음악 켜기'
  }

  function play() {
    if (enabled && (audio.paused || audio.ended)) void audio.play().catch(updateToggle)
  }

  for (const event of ['play', 'pause', 'ended', 'error']) audio.addEventListener(event, updateToggle)
  toggle.addEventListener('click', () => {
    enabled = audio.paused || audio.ended || Boolean(audio.error)
    if (enabled) play()
    else audio.pause()
  })

  for (const entryLink of entryLinks) entryLink.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // Start within the navigation gesture before the hashchange event runs.
    play()
  })

  return { setActive(next: boolean) {
    if (active === next && (next || audio.paused)) return
    active = next
    if (active) play()
    else {
      audio.pause()
      audio.currentTime = 0
    }
  } }
}
