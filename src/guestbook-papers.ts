export const paperNames = ['노랑', '연두', '하늘', '분홍'] as const

export function guestbookPaperOf(submissionId?: string) {
  return submissionId?.[14] === '8' && /^[0-3]$/.test(submissionId[35]) ? Number(submissionId[35]) : 0
}

// shortcut: the final nibble of our UUIDv8 stores the paper color until entries have a dedicated color column.
export function guestbookSubmissionId(paper: number) {
  const id = crypto.randomUUID()
  return `${id.slice(0, 14)}8${id.slice(15, -1)}${paper}`
}
