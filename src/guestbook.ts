import { createClient } from '@supabase/supabase-js'
import type { RealtimeChannel } from '@supabase/supabase-js'

type Draft = { name: string; message: string }
type Submission = Draft & { submission_id: string }
type Entry = Draft & { id: number }
type Database = {
  public: {
    Tables: {
      guestbook_entries: {
        Row: Entry & { submission_id: string; created_at: string }
        Insert: Submission
        Update: never
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}

const pageSize = 24
const entryFields = 'id, name, message'

export function createGuestbook(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('.guestbook-form')!
  const nameField = form.querySelector<HTMLInputElement>('#guestbook-name')!
  const messageField = form.querySelector<HTMLTextAreaElement>('#guestbook-message')!
  const submit = form.querySelector<HTMLButtonElement>('button')!
  const formStatus = form.querySelector<HTMLElement>('[data-guestbook-form-status]')!
  const listStatus = root.querySelector<HTMLElement>('[data-guestbook-list-status]')!
  const notes = root.querySelector<HTMLUListElement>('.guestbook-notes')!
  const more = root.querySelector<HTMLButtonElement>('.guestbook-more')!
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !key?.startsWith('sb_publishable_')) {
    listStatus.textContent = '방명록 연결을 준비하고 있어요.'
    return { setActive() {} }
  }

  const supabase = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  let channel: RealtimeChannel | undefined
  let loadRequest: AbortController | undefined
  let nextBefore: number | undefined
  let retryLatest = false
  let submission: Submission | undefined
  const entries = new Map<number, HTMLLIElement>()
  submit.disabled = false

  function addEntry(entry: Entry, animate = false) {
    if (entries.has(entry.id)) return
    const note = document.createElement('li')
    note.className = animate ? 'guestbook-note guestbook-note-new' : 'guestbook-note'
    note.dataset.paper = String(entry.id % 4)
    const message = document.createElement('p')
    message.textContent = entry.message
    const name = document.createElement('p')
    name.className = 'guestbook-note-name'
    name.textContent = entry.name
    note.append(message, name)

    const following = [...entries.keys()].reduce((closest, id) => id < entry.id && id > closest ? id : closest, 0)
    notes.insertBefore(note, entries.get(following) ?? null)
    entries.set(entry.id, note)
  }

  async function loadEntries(before?: number) {
    loadRequest?.abort()
    const request = new AbortController()
    loadRequest = request
    more.disabled = true
    listStatus.textContent = '방명록을 불러오고 있어요…'
    try {
      let query = supabase.from('guestbook_entries').select(entryFields).order('id', { ascending: false }).limit(pageSize + 1)
      if (before !== undefined) query = query.lt('id', before)
      const { data, error } = await query.abortSignal(request.signal)
      if (request.signal.aborted) return
      if (error) throw error

      for (const entry of data.slice(0, pageSize)) addEntry(entry)
      nextBefore = data.length > pageSize ? data[pageSize - 1].id : undefined
      retryLatest = false
      more.hidden = nextBefore === undefined
      more.textContent = '이전 방명록 더 보기'
      listStatus.textContent = entries.size ? '' : '첫 포스트잇을 붙여 주세요.'
    } catch {
      if (request.signal.aborted) return
      retryLatest = before === undefined
      listStatus.textContent = '방명록을 불러오지 못했어요.'
      more.textContent = '다시 불러오기'
      more.hidden = false
    } finally {
      if (loadRequest === request) more.disabled = false
    }
  }

  more.addEventListener('click', () => void loadEntries(retryLatest ? undefined : nextBefore))
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submit.disabled) return
    const name = nameField.value.trim()
    const message = messageField.value.trim()
    if (!name || !message) {
      formStatus.textContent = '이름과 하고 싶은 말을 모두 적어 주세요.'
      const emptyField = name ? messageField : nameField
      emptyField.focus()
      return
    }

    if (submission?.name !== name || submission.message !== message) {
      submission = { submission_id: crypto.randomUUID(), name, message }
    }
    submit.disabled = nameField.readOnly = messageField.readOnly = true
    formStatus.textContent = '포스트잇을 저장하고 있어요…'
    try {
      const table = supabase.from('guestbook_entries')
      const { data, error } = await table.upsert(submission, { onConflict: 'submission_id', ignoreDuplicates: true }).select(entryFields).maybeSingle()
      if (error) throw error
      let entry = data
      if (!entry) {
        const saved = await table.select(entryFields).eq('submission_id', submission.submission_id).single()
        if (saved.error) throw saved.error
        entry = saved.data
      }
      addEntry(entry, true)
      submission = undefined
      form.reset()
      formStatus.textContent = '포스트잇을 붙였어요.'
      if (listStatus.textContent === '첫 포스트잇을 붙여 주세요.') listStatus.textContent = ''
    } catch {
      formStatus.textContent = '저장을 확인하지 못했어요. 잠시 후 ‘작성하기’를 다시 눌러 주세요.'
    } finally {
      submit.disabled = nameField.readOnly = messageField.readOnly = false
    }
  })

  return { setActive(active: boolean) {
    if (!active) {
      loadRequest?.abort()
      const previousChannel = channel
      channel = undefined
      if (previousChannel) void supabase.removeChannel(previousChannel)
      return
    }
    if (channel) return

    const currentChannel = supabase.channel(`guestbook-${crypto.randomUUID()}`)
    channel = currentChannel
    currentChannel
      .on<Entry>('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guestbook_entries' }, ({ new: entry }) => {
        if (channel !== currentChannel) return
        addEntry(entry, true)
        if (listStatus.textContent === '첫 포스트잇을 붙여 주세요.') listStatus.textContent = ''
      })
      .subscribe((status) => {
        if (channel === currentChannel && status === 'SUBSCRIBED') void loadEntries()
      })
    void loadEntries()
  } }
}
