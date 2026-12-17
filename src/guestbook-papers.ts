export const paperNames = ['노랑', '연두', '하늘', '분홍'] as const

export function guestbookPaperOf(submissionId?: string) {
  return submissionId?.[14] === '8' && /^[0-3]$/.test(submissionId[35]) ? Number(submissionId[35]) : 0
}

const placementPrefix = 'f01c7ed9-'

export function guestbookPlacementOf(submissionId?: string) {
  if (!submissionId?.startsWith(placementPrefix) || submissionId[14] !== '8') return 0
  return Number.parseInt(submissionId.slice(9, 11), 16) || 0
}

// Keep color and placement in the submission ID so existing Supabase rows and RPCs still work.
export function guestbookSubmissionId(paper: number, placement = 0) {
  const id = crypto.randomUUID()
  const prefix = placement ? placementPrefix + placement.toString(16).padStart(2, '0') : id.slice(0, 11)
  return `${prefix}${id.slice(11, 14)}8${id.slice(15, -1)}${paper}`
}
