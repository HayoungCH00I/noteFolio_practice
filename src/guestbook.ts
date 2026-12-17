import { createClient } from '@supabase/supabase-js'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { guestbookPaperOf, guestbookPlacementOf, guestbookSubmissionId, paperNames } from './guestbook-papers.ts'
import { setupGuestbookScroll } from './guestbook-scroll.ts'

type Draft = { name: string; message: string }
type Submission = Draft & { id: string; password: string }
type Entry = Draft & { id: number; can_delete?: boolean; submission_id?: string }
type DeleteResult = 'deleted' | 'gone' | 'wrong_password' | 'try_later' | 'no_password'
type Database = {
  public: {
    Tables: {
      guestbook_entries: {
        Row: Entry & { submission_id: string; created_at: string }
        Insert: Draft & { submission_id: string }
        Update: never
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      guestbook_post_note: {
        Args: { p_submission_id: string; p_name: string; p_message: string; p_password: string }
        Returns: Entry[]
      }
      guestbook_delete_note: { Args: { p_id: number; p_password: string }; Returns: DeleteResult }
      guestbook_edit_note: { Args: { p_id: number; p_password: string; p_name: string; p_message: string }; Returns: 'updated' | DeleteResult | 'invalid_content' }
    }
  }
}

const pageSize = 24
const basicFields = 'id, name, message, submission_id'
const entryFields = 'id, name, message, submission_id, can_delete'
const emptyBoard = '첫 포스트잇을 붙여 주세요.'

function validPassword(password: string) {
  return [...password].length >= 6 && new TextEncoder().encode(password).length <= 72 && Boolean(password.trim())
}

export function createGuestbook(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('.guestbook-form')!
  const compose = root.querySelector<HTMLDialogElement>('.guestbook-compose')!
  const start = root.querySelector<HTMLButtonElement>('.guestbook-start')!
  const close = root.querySelector<HTMLButtonElement>('.guestbook-close')!
  const reset = form.querySelector<HTMLButtonElement>('button[type="reset"]')!
  const scroll = setupGuestbookScroll(root, compose)
  const swatches = [...compose.querySelectorAll<HTMLButtonElement>('.guestbook-swatch')]
  const paperStatus = compose.querySelector<HTMLElement>('[data-guestbook-paper-status]')!
  const nameField = form.querySelector<HTMLInputElement>('#guestbook-name')!
  const messageField = form.querySelector<HTMLTextAreaElement>('#guestbook-message')!
  const passwordField = form.querySelector<HTMLInputElement>('#guestbook-password')!
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
  const formStatus = form.querySelector<HTMLElement>('[data-guestbook-form-status]')!
  const listStatus = root.querySelector<HTMLElement>('[data-guestbook-list-status]')!
  const announcement = root.querySelector<HTMLElement>('[data-guestbook-announcement]')!
  const credits = root.querySelector<HTMLElement>('.guestbook-game-credits')!
  const creditRows = [...credits.querySelectorAll<HTMLElement>('.guestbook-game-credit')]
  const noteLists = creditRows.flatMap(row => [...row.querySelectorAll<HTMLUListElement>('.guestbook-positioned-notes')])
  const more = root.querySelector<HTMLButtonElement>('.guestbook-more')!
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  let paper = 0
  let liftTimer = 0
  let posting = false
  let submission: Submission | undefined

  function showPaper() {
    form.dataset.color = String(paper)
    for (const swatch of swatches) {
      swatch.hidden = Number(swatch.dataset.color) === paper
    }
  }

  swatches.slice(1).forEach((swatch, slot) => swatch.style.setProperty('--slot', String(slot)))
  for (const swatch of swatches) swatch.addEventListener('click', () => {
    if (posting || liftTimer) return
    const nextPaper = Number(swatch.dataset.color)
    const previousPaper = paper
    const select = () => {
      liftTimer = 0
      swatch.classList.remove('is-lifting')
      const focused = document.activeElement === swatch
      swatches[previousPaper].style.setProperty('--slot', swatch.style.getPropertyValue('--slot'))
      paper = nextPaper
      showPaper()
      paperStatus.textContent = `${paperNames[paper]} 메모지를 선택했어요.`
      if (focused) swatches[previousPaper].focus({ preventScroll: true })
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) select()
    else {
      swatch.classList.add('is-lifting')
      liftTimer = window.setTimeout(select, 160)
    }
  })
  showPaper()

  start.addEventListener('click', () => {
    if (posting) return
    if (compose.open) { compose.close(); return }
    compose.show()
    start.setAttribute('aria-expanded', 'true')
    nameField.focus({ preventScroll: true })
  })
  close.addEventListener('click', () => compose.close())
  compose.addEventListener('cancel', (event) => { if (posting) event.preventDefault() })
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !compose.open || posting) return
    compose.close()
  })
  form.addEventListener('reset', () => {
    submission = undefined
    formStatus.textContent = ''
  })

  function leave() {
    scroll.setActive(false)
    if (compose.open) compose.close()
  }

  compose.addEventListener('close', () => {
    start.setAttribute('aria-expanded', 'false')
    if (!root.hidden && (document.activeElement === document.body || compose.contains(document.activeElement))) {
      start.focus({ preventScroll: true })
    }
    window.clearTimeout(liftTimer)
    liftTimer = 0
    for (const swatch of swatches) swatch.classList.remove('is-lifting')
  })

  if (!url || !key?.startsWith('sb_publishable_')) {
    listStatus.textContent = '방명록 연결을 준비하고 있어요.'
    formStatus.textContent = listStatus.textContent
    return { setActive(active: boolean) { if (active) scroll.setActive(true); else leave() } }
  }

  const supabase = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  let channel: RealtimeChannel | undefined
  let loadRequest: AbortController | undefined
  let nextBefore: number | undefined
  let retryLatest = false
  let loadFailed = false
  let supportsDeletion: boolean | undefined
  let deleteControls = 0
  const entries = new Map<number, HTMLLIElement>()
  const entryData = new Map<number, Entry>()
  const deletedEntries = new Set<number>()
  const liveEntries = new Set<number>()

  function placementAtScroll() {
    const center = window.innerHeight / 2
    const rows = creditRows.map(row => row.getBoundingClientRect())
    if (center < rows[0].top || center > rows[rows.length - 1].bottom) return 0
    const rowIndex = rows.findIndex((row, index) => {
      const next = rows[index + 1]
      return !next || center <= (row.bottom + next.top) / 2
    })
    const visibleClip = root.querySelector<HTMLVideoElement>('.guestbook-clip[data-visible]')
    const fallback = Math.random() < .5 ? 0 : 1
    const side = visibleClip
      ? sideOppositeClip(visibleClip.dataset.clip, fallback)
      : sideForRow(creditRows[rowIndex], fallback)
    return rowIndex * 2 + side + 1
  }

  function sideOppositeClip(clip: string | undefined, fallback: number) {
    if (clip === 'bubble' || clip === 'pose') return 1
    if (clip === 'office' || clip === 'neighborhood') return 0
    return fallback
  }

  function sideForRow(row: HTMLElement, fallback: number) {
    return sideOppositeClip(row.querySelector<HTMLElement>('[data-credit-clip]')?.dataset.creditClip, fallback)
  }

  function listForEntry(entry: Entry) {
    const placement = guestbookPlacementOf(entry.submission_id)
    if (placement > 0 && placement <= noteLists.length) return noteLists[placement - 1]
    // Older notes have no saved position, so spread them across credits in a stable order.
    const row = (entry.id * 7) % creditRows.length
    return noteLists[row * 2 + sideForRow(creditRows[row], entry.id % 2)]
  }

  function removeEntry(id: number) {
    deletedEntries.add(id)
    liveEntries.delete(id)
    const note = entries.get(id)
    if (note?.contains(document.activeElement)) start.focus()
    note?.remove()
    entries.delete(id)
    entryData.delete(id)
    if (!entries.size) listStatus.textContent = emptyBoard
  }

  function addDeleteControls(note: HTMLLIElement, entry: Entry) {
    const toggle = document.createElement('button')
    toggle.className = 'guestbook-note-toggle'
    toggle.type = 'button'
    toggle.textContent = entry.name
    toggle.setAttribute('aria-label', `${entry.name}님의 포스트잇 메뉴`)
    toggle.setAttribute('aria-expanded', 'false')
    note.prepend(toggle)

    const actions = document.createElement('div')
    actions.className = 'guestbook-note-actions'
    actions.id = `guestbook-note-actions-${++deleteControls}`
    actions.hidden = true
    toggle.setAttribute('aria-controls', actions.id)
    actions.innerHTML = `
      <button class="guestbook-note-close" type="button" aria-label="포스트잇 메뉴 닫기">×</button>
      <button class="guestbook-button guestbook-open-edit" type="button">수정하기</button>
      <button class="guestbook-button guestbook-open-delete" type="button">지우기</button>
      <form class="guestbook-edit-form" aria-label="포스트잇 수정" hidden>
        <input aria-label="수정할 작성자" maxlength="12" required>
        <textarea aria-label="수정할 내용" maxlength="40" required></textarea>
        <input type="password" aria-label="수정 비밀번호" placeholder="비밀번호" autocomplete="off" required minlength="6" maxlength="72">
        <button class="guestbook-button" type="submit">수정 완료</button>
        <p class="guestbook-status" role="status"></p>
      </form>
      <form class="guestbook-delete-form" aria-label="포스트잇 삭제" hidden>
        <input type="password" aria-label="삭제 비밀번호" placeholder="비밀번호" autocomplete="off" required minlength="6" maxlength="72">
        <button class="guestbook-button" type="submit">삭제</button>
        <p class="guestbook-status" role="status"></p>
      </form>
    `
    note.append(actions)
    const openEdit = actions.querySelector<HTMLButtonElement>('.guestbook-open-edit')!
    const openDelete = actions.querySelector<HTMLButtonElement>('.guestbook-open-delete')!
    const closeActions = actions.querySelector<HTMLButtonElement>('.guestbook-note-close')!
    const editForm = actions.querySelector<HTMLFormElement>('.guestbook-edit-form')!
    const [editName, editMessage, editPassword] = [...editForm.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')]
    const editButton = editForm.querySelector<HTMLButtonElement>('button')!
    const editStatus = editForm.querySelector<HTMLElement>('[role="status"]')!
    const deleteForm = actions.querySelector<HTMLFormElement>('.guestbook-delete-form')!
    const deletePassword = deleteForm.querySelector<HTMLInputElement>('input')!
    const deleteButton = deleteForm.querySelector<HTMLButtonElement>('button')!
    const deleteStatus = deleteForm.querySelector<HTMLElement>('[role="status"]')!

    toggle.addEventListener('click', () => {
      if (deleteButton.disabled || editButton.disabled) return
      actions.hidden = !actions.hidden
      toggle.setAttribute('aria-expanded', String(!actions.hidden))
      deleteForm.hidden = editForm.hidden = true
      openDelete.hidden = openEdit.hidden = false
      deleteStatus.textContent = editStatus.textContent = ''
      deleteForm.reset()
      editForm.reset()
    })
    closeActions.addEventListener('click', () => toggle.click())
    note.addEventListener('click', (event) => {
      if (event.target === note || event.target === note.querySelector('p')) toggle.click()
    })
    openDelete.addEventListener('click', () => {
      openDelete.hidden = openEdit.hidden = editForm.hidden = true
      deleteForm.hidden = false
      deletePassword.focus()
    })
    openEdit.addEventListener('click', () => {
      openDelete.hidden = openEdit.hidden = deleteForm.hidden = true
      editForm.hidden = false
      editName.value = entryData.get(entry.id)?.name ?? entry.name
      editMessage.value = entryData.get(entry.id)?.message ?? entry.message
      editName.focus()
    })
    editForm.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (editButton.disabled) return
      const name = editName.value.trim()
      const message = editMessage.value.trim()
      if (!name || !message || name.length > 12 || message.length > 40) {
        editStatus.textContent = '작성자와 내용을 메모지 크기에 맞게 적어 주세요.'
        return
      }
      if (!validPassword(editPassword.value)) {
        editStatus.textContent = '비밀번호를 확인해 주세요.'
        return
      }
      editButton.disabled = true
      editStatus.textContent = '수정 내용을 저장하고 있어요…'
      try {
        const { data, error } = await supabase.rpc('guestbook_edit_note', { p_id: entry.id, p_password: editPassword.value, p_name: name, p_message: message })
        if (error) throw error
        if (data === 'updated') {
          const current = entryData.get(entry.id)
          if (current) updateEntry({ ...current, name, message })
          actions.hidden = true
          toggle.setAttribute('aria-expanded', 'false')
          announcement.textContent = '포스트잇을 수정했어요.'
        } else if (data === 'gone') removeEntry(entry.id)
        else editStatus.textContent = data === 'try_later' ? '1분 뒤 다시 시도해 주세요.' : data === 'no_password' ? '비밀번호가 없는 포스트잇이에요.' : data === 'invalid_content' ? '작성자와 내용을 확인해 주세요.' : '비밀번호가 맞지 않아요.'
      } catch {
        editStatus.textContent = '수정을 확인하지 못했어요. 다시 시도해 주세요.'
      } finally {
        editButton.disabled = false
        editPassword.value = ''
      }
    })
    deleteForm.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (deleteButton.disabled) return
      if (!validPassword(deletePassword.value)) {
        deleteStatus.textContent = '비밀번호를 확인해 주세요.'
        return
      }
      deleteButton.disabled = deletePassword.readOnly = true
      deleteStatus.textContent = '포스트잇을 지우고 있어요…'
      try {
        const { data, error } = await supabase.rpc('guestbook_delete_note', { p_id: entry.id, p_password: deletePassword.value })
        if (error) throw error
        if (data === 'deleted' || data === 'gone') {
          removeEntry(entry.id)
          announcement.textContent = '포스트잇을 지웠어요.'
        } else {
          deleteStatus.textContent = data === 'try_later' ? '1분 뒤 다시 시도해 주세요.' : data === 'no_password' ? '삭제 비밀번호가 없는 포스트잇이에요.' : '비밀번호가 맞지 않아요.'
        }
      } catch {
        deleteStatus.textContent = '삭제를 확인하지 못했어요. 다시 시도해 주세요.'
      } finally {
        deleteButton.disabled = deletePassword.readOnly = false
        deletePassword.value = ''
      }
    })
  }

  function updateEntry(entry: Entry) {
    const note = entries.get(entry.id)
    if (!note) return
    entryData.set(entry.id, entry)
    const title = note.querySelector<HTMLButtonElement>('.guestbook-note-toggle')
    if (title) {
      title.textContent = entry.name
      title.setAttribute('aria-label', `${entry.name}님의 포스트잇 메뉴`)
    } else {
      const name = note.querySelector<HTMLElement>('.guestbook-note-name')
      if (name) name.textContent = entry.name
    }
    const message = note.querySelector<HTMLElement>(':scope > p:last-of-type')
    if (message) message.textContent = entry.message
  }

  function addEntry(entry: Entry, animate = false) {
    if (entries.has(entry.id) || deletedEntries.has(entry.id)) return
    const note = document.createElement('li')
    note.className = animate ? 'guestbook-note guestbook-note-new' : 'guestbook-note'
    note.dataset.paper = String(entry.id % 3)
    note.dataset.color = String(guestbookPaperOf(entry.submission_id))
    note.style.setProperty('--note-shift', `${(entry.id * 7) % 25}px`)
    const message = document.createElement('p')
    message.textContent = entry.message
    note.append(message)
    addDeleteControls(note, entry)

    const list = listForEntry(entry)
    note.dataset.entryId = String(entry.id)
    const following = [...list.children].find(item => Number((item as HTMLElement).dataset.entryId) < entry.id)
    list.insertBefore(note, following ?? null)
    entries.set(entry.id, note)
    entryData.set(entry.id, entry)
  }

  function attachPostedNote(entry: Entry, origin: DOMRect | undefined) {
    addEntry(entry, !origin)
    const note = entries.get(entry.id)
    if (!origin || !note) return

    note.classList.remove('guestbook-note-new')
    const target = note.getBoundingClientRect()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const x = origin.left + origin.width / 2 - (target.left + target.width / 2)
    const y = origin.top + origin.height / 2 - (target.top + target.height / 2)
    note.animate?.([
      { opacity: .55, transform: `translate(${x}px, ${y}px) rotate(-4deg) scale(.76)` },
      { opacity: 1, transform: 'rotate(var(--tilt))' },
    ], { duration: 570, easing: 'cubic-bezier(.22, .72, .25, 1)' })
  }

  async function loadEntries(before?: number) {
    loadRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    more.disabled = true
    listStatus.textContent = '방명록을 불러오고 있어요…'
    try {
      let query = supabase.from('guestbook_entries').select(supportsDeletion === false ? basicFields : entryFields).order('id', { ascending: false }).limit(pageSize + 1)
      if (before !== undefined) query = query.lt('id', before)
      const { data, error } = await query.abortSignal(request.signal).overrideTypes<Entry[], { merge: false }>()
      if (request.signal.aborted) return
      if (supportsDeletion !== false && error?.code === '42703' && error.message.includes('can_delete')) {
        supportsDeletion = false
        await loadEntries(before)
        return
      }
      if (error) throw error
      supportsDeletion ??= true
      passwordField.hidden = !supportsDeletion
      passwordField.required = supportsDeletion
      submit.disabled = posting

      const page = data.slice(0, pageSize)
      if (before === undefined) {
        const ids = new Set(page.map(entry => entry.id))
        for (const [id, note] of entries) {
          if (ids.has(id) || liveEntries.has(id)) continue
          if (note.contains(document.activeElement)) start.focus()
          note.remove()
          entries.delete(id)
          entryData.delete(id)
        }
      }
      for (const entry of page) addEntry(entry)
      nextBefore = data.length > pageSize ? data[pageSize - 1].id : undefined
      retryLatest = false
      loadFailed = false
      more.hidden = nextBefore === undefined
      more.textContent = '이전 방명록 더 보기'
      listStatus.textContent = entries.size ? '' : emptyBoard
    } catch {
      if (request.signal.aborted) return
      retryLatest = before === undefined
      loadFailed = true
      listStatus.textContent = '방명록을 불러오지 못했어요.'
      more.textContent = '다시 불러오기'
      more.hidden = false
    } finally {
      if (loadRequest === request) more.disabled = false
    }
  }

  more.addEventListener('click', () => void loadEntries(retryLatest ? undefined : nextBefore))
  const loadMore = new IntersectionObserver(([item]) => {
    if (item.isIntersecting && channel && nextBefore !== undefined && !more.disabled && !loadFailed) void loadEntries(nextBefore)
  }, { rootMargin: '0px 0px 240px' })
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submit.disabled || liftTimer) return
    const name = nameField.value.trim()
    const message = messageField.value.trim()
    const password = supportsDeletion ? passwordField.value : ''
    if (!name || !message || name.length > 12 || message.length > 40) {
      formStatus.textContent = '이름과 내용을 메모지 크기에 맞게 적어 주세요.'
      const emptyField = name ? messageField : nameField
      emptyField.focus()
      return
    }
    if (supportsDeletion && !validPassword(password)) {
      formStatus.textContent = '삭제 비밀번호는 6자 이상, 영문·숫자 기준 72자 이하로 적어 주세요.'
      passwordField.focus()
      return
    }

    const placement = placementAtScroll()
    if (!placement) {
      formStatus.textContent = '맨 위와 맨 아래에는 붙일 수 없어요. 게임 크레딧으로 스크롤해 주세요.'
      return
    }

    if (submission?.name !== name || submission.message !== message || submission.password !== password || guestbookPaperOf(submission.id) !== paper) {
      submission = { id: guestbookSubmissionId(paper, placement), name, message, password }
    }
    posting = submit.disabled = reset.disabled = close.disabled = true
    for (const swatch of swatches) swatch.disabled = true
    nameField.readOnly = messageField.readOnly = passwordField.readOnly = true
    formStatus.textContent = '포스트잇을 저장하고 있어요…'
    try {
      let entry: Entry
      if (supportsDeletion) {
        const { data, error } = await supabase.rpc('guestbook_post_note', {
          p_submission_id: submission.id,
          p_name: name,
          p_message: message,
          p_password: password,
        }).single()
        if (error) throw error
        entry = { ...data, submission_id: submission.id }
      } else {
        const table = supabase.from('guestbook_entries')
        const { data, error } = await table.upsert({ submission_id: submission.id, name, message }, { onConflict: 'submission_id', ignoreDuplicates: true }).select(basicFields).maybeSingle()
        if (error) throw error
        if (data) entry = data
        else {
          const saved = await table.select(basicFields).eq('submission_id', submission.id).single()
          if (saved.error) throw saved.error
          entry = saved.data
        }
      }
      const origin = compose.open ? form.getBoundingClientRect() : undefined
      form.reset()
      if (compose.open) compose.close()
      if (channel) {
        liveEntries.add(entry.id)
        attachPostedNote(entry, origin)
        if (listStatus.textContent === emptyBoard) listStatus.textContent = ''
        announcement.textContent = '포스트잇을 붙였어요.'
      }
    } catch {
      formStatus.textContent = '저장을 확인하지 못했어요. 잠시 후 ‘포스팅’을 다시 눌러 주세요.'
    } finally {
      posting = reset.disabled = close.disabled = false
      for (const swatch of swatches) swatch.disabled = false
      nameField.readOnly = messageField.readOnly = passwordField.readOnly = false
      submit.disabled = supportsDeletion === undefined
    }
  })

  return { setActive(active: boolean) {
    if (!active) {
      leave()
      loadMore.disconnect()
      loadRequest?.abort()
      const previousChannel = channel
      channel = undefined
      if (previousChannel) {
        void supabase.removeChannel(previousChannel)
        entries.clear()
        entryData.clear()
        deletedEntries.clear()
        liveEntries.clear()
        for (const list of noteLists) list.replaceChildren()
        more.hidden = true
        nextBefore = undefined
        retryLatest = loadFailed = false
        supportsDeletion = undefined
        submit.disabled = true
      }
      return
    }
    scroll.setActive(true)
    if (channel) return

    const currentChannel = supabase.channel(`guestbook-${crypto.randomUUID()}`)
    channel = currentChannel
    loadMore.observe(more)
    currentChannel
      .on<Entry>('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guestbook_entries' }, ({ new: entry }) => {
        if (channel !== currentChannel) return
        liveEntries.add(entry.id)
        addEntry(entry, true)
        if (listStatus.textContent === emptyBoard) listStatus.textContent = ''
      })
      .on<Entry>('postgres_changes', { event: 'DELETE', schema: 'public', table: 'guestbook_entries' }, ({ old: entry }) => {
        if (channel === currentChannel && entry.id !== undefined) removeEntry(entry.id)
      })
      .on<Entry>('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'guestbook_entries' }, ({ new: entry }) => {
        if (channel === currentChannel) updateEntry(entry)
      })
      .subscribe((status) => {
        if (channel !== currentChannel) return
        if (status === 'SUBSCRIBED') void loadEntries()
        else liveEntries.clear()
      })
    void loadEntries()
  } }
}
