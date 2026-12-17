import { companyStations, type CompanyBoss, type CompanyPlayer, type StationKey } from './company-data.ts'

export function makeCompanyPlayer(nickname: string, id: string, peers: CompanyPlayer[]): CompanyPlayer {
  const name = nickname.trim().replace(/[\u0000-\u001f<>]/g, '').slice(0, 12)
  if (!name) throw new Error('닉네임을 입력해 주세요.')
  const used = new Set(peers.map(player => player.shirt + player.outfit * 8))
  const choices = Array.from({ length: 24 }, (_, index) => index).filter(index => !used.has(index))
  const outfit = choices[Math.floor(Math.random() * choices.length)] ?? Math.floor(Math.random() * 24)
  return { id, nickname: name, x: (Math.random() - .5) * 2, z: 0, angle: 0, shirt: outfit % 8, skin: Math.floor(Math.random() * 4), hair: Math.floor(Math.random() * 4), outfit: Math.floor(outfit / 8), station: null, slot: -1, tasks: 4, pose: 0, anger: 0, actionAt: 0, result: '' }
}

export class CompanyLocalRoom {
  boss: CompanyBoss = { anger: 0, mood: 'angry', changedAt: 0, cycles: 0 }
  input = { x: 0, z: 0 }
  lastInput = 0
  player: CompanyPlayer
  constructor(player: CompanyPlayer) { this.player = player }

  command(message: { type: string; station?: string; x?: number; z?: number }, peers: CompanyPlayer[], now = Date.now()) {
    const p = this.player
    if (message.type === 'move') {
      if (!Number.isFinite(message.x) || !Number.isFinite(message.z)) return
      this.input = { x: Math.max(-1, Math.min(1, message.x!)), z: Math.max(-1, Math.min(1, message.z!)) }
      this.lastInput = now
    } else if (message.type === 'use' && !p.station) {
      const entry = Object.entries(companyStations).find(([key, station]) => (!message.station || message.station === key) && Math.hypot(p.x - station.x, p.z - station.z) < 3)
      if (!entry) return
      const [key, station] = entry as [StationKey, typeof companyStations.boss]
      const slots = new Set(peers.filter(other => other.station === key).map(other => other.slot))
      const slot = [0, 1, 2, 3].find(value => !slots.has(value))
      if (slot === undefined) return
      p.station = key; p.slot = slot; p.x = station.x + (slot - 1.5) * 1.15; p.z = station.z + .9
      p.angle = key === 'toilet' ? 0 : Math.PI; p.tasks = 4; p.anger = key === 'boss' ? this.boss.anger : 0; p.pose = 0; this.input = { x: 0, z: 0 }
    } else if (message.type === 'leave') {
      p.station = null; p.slot = -1; p.z = Math.min(6, p.z + 1.1); this.input = { x: 0, z: 0 }
    } else if (message.type === 'action' && p.station && now - p.actionAt > 180) {
      p.actionAt = now
      if (p.station === 'boss') {
        const hit = Math.sin(now / 550) > .65
        if (!hit) p.result = '조금만 더 기다렸다가!'
        else if (this.boss.mood === 'dejected' && now - this.boss.changedAt < 1400) p.result = '하… 잠깐만 내버려 둬요…'
        else if (this.boss.anger >= 5) { this.boss = { anger: 0, mood: 'dejected', changedAt: now, cycles: this.boss.cycles + 1 }; p.result = '부장님이 포기했어요… 말해 봐야 안 듣네…' }
        else { this.boss = { ...this.boss, anger: this.boss.anger + 1, mood: 'angry', changedAt: now }; p.result = `정확해요! 부장님 분노 ${this.boss.anger}/5` }
        p.anger = this.boss.anger
      } else if (p.station === 'printer') { p.pose = (p.pose + 1) % 4; p.result = '내 얼굴 출력 완료!' }
      else if (p.station === 'toilet') p.result = '아하하! 여기가 진짜 휴양지 ♪'
      else { p.tasks = Math.max(0, p.tasks - 1); p.result = p.tasks ? '업무 하나 끝! 조금씩 맑아져요.' : '오늘 할 일 끝! 내 머리 위는 맑음 ☀' }
    }
  }

  step(dt: number, now = Date.now()) {
    const p = this.player
    if (p.station || now - this.lastInput > 600) return
    const length = Math.hypot(this.input.x, this.input.z)
    const factor = 3.6 * Math.min(.1, dt) / Math.max(1, length)
    p.x = Math.max(-8.3, Math.min(8.3, p.x + this.input.x * factor))
    p.z = Math.max(-6.3, Math.min(6.3, p.z + this.input.z * factor))
    if (length > .05) p.angle = Math.atan2(this.input.x, this.input.z)
  }
}
