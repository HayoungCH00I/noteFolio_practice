import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CompanyLocalRoom, makeCompanyPlayer } from '../src/company-room.ts'

test('a visitor can move, sit, finish desk tasks, and leave', () => {
  const player = makeCompanyPlayer(' 동료 ', crypto.randomUUID(), [])
  const room = new CompanyLocalRoom(player)
  assert.equal(player.nickname, '동료')
  player.x = 0; player.z = 0
  room.command({ type: 'move', x: 1, z: 0 }, [], 1000)
  room.step(.1, 1000)
  assert.ok(player.x > 0)
  player.x = 5; player.z = 3.5
  room.command({ type: 'use', station: 'desk' }, [])
  assert.equal(player.station, 'desk')
  for (let i = 0; i < 4; i++) room.command({ type: 'action' }, [], 2000 + i * 300)
  assert.equal(player.tasks, 0)
  room.command({ type: 'leave' }, [])
  assert.equal(player.station, null)
})

test('visitors choose available outfits and seats from visible peers', () => {
  const peers = Array.from({ length: 3 }, (_, index) => ({ ...makeCompanyPlayer(`동료${index}`, crypto.randomUUID(), []), shirt: index, outfit: 0, station: 'boss', slot: index }))
  const player = makeCompanyPlayer('새 동료', crypto.randomUUID(), peers)
  assert.ok(!peers.some(peer => peer.shirt === player.shirt && peer.outfit === player.outfit))
  const room = new CompanyLocalRoom(player)
  player.x = -5; player.z = -3
  room.command({ type: 'use', station: 'boss' }, peers)
  assert.equal(player.slot, 3)
  room.command({ type: 'action' }, peers, 550 * Math.PI / 2)
  assert.equal(room.boss.anger, 1)
})
