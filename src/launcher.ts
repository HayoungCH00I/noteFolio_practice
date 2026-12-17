import { poseWallTitle } from './pose-wall-core.ts'
import { trainerTitle } from './trainer-core.ts'
import sword from './assets/minecraft-sword.png'
import './launcher.css'

const wall = '<div class="pose-wall-bricks"><span></span></div>'
const games = [
  { key: 'first', title: '배고픈 밤 · 출근하는 낮', icon: '☾', color: '#6466a8' },
  { key: 'second', title: '뽁뽁이 작업실', icon: '◌', color: '#4b819a' },
  { key: 'third', title: '작은 눈맞춤', icon: '✿', color: '#93764b' },
  { key: 'fourth', title: '나만의 페이지', icon: '✎', color: '#66846a' },
  { key: 'fifth', title: '고양이 만지기', icon: '🐾', color: '#a65e77' },
  { key: 'sixth', title: '글자 비 게임', icon: 'Aa', color: '#477799' },
  { key: 'seventh', title: '인형뽑기', icon: '🧸', color: '#775da9' },
  { key: 'eighth', title: '회사', icon: '☕', color: '#7d6695' },
  { key: 'ninth', title: 'Ninja Fruit Slash', icon: '🍉', color: '#3c806a' },
  { key: 'tenth', title: 'Snow', icon: '❄', color: '#4e80a5' },
  { key: 'eleventh', title: '나의 작은 합창단', icon: '♫', color: '#9b674c' },
  { key: 'twelfth', title: '고무 인간', icon: '〰', color: '#935b96' },
  { key: 'thirteenth', title: 'MineCraft', icon: '◆', art: `<img src="${sword}" alt="">`, color: '#548257' },
  { key: 'fourteenth', title: trainerTitle, short: '트레이너들의 역습', icon: 'ϟ', color: '#8e7239' },
  { key: 'fifteenth', title: poseWallTitle, icon: '▦', art: wall, color: '#a9533e' },
  { key: 'sixteenth', title: '우리 동네 걷기', icon: '⌖', color: '#436a91' },
]

const pageSize = 9

export const launcherMarkup = `
  <main id="page-home" class="launcher-page app-page" hidden>
    <a class="launcher-guestbook guestbook-link" href="#guestbook" data-guestbook-entry>방명록 <span aria-hidden="true">↗</span></a>
    <section class="launcher-boot">
      <div class="launcher-start-mark" aria-hidden="true"><i></i><i></i></div>
      <h1>하영의 작은 작업실</h1>
      <a class="launcher-primary" href="#games">시작하기 <span aria-hidden="true">▸</span></a>
    </section>
  </main>
  <main id="page-games" class="launcher-page app-page" hidden>
    <a class="launcher-guestbook guestbook-link" href="#guestbook" data-guestbook-entry>방명록 <span aria-hidden="true">↗</span></a>
    <div class="launcher-console">
      <section class="launcher-lid" aria-label="선택한 게임 미리보기">
        <div class="launcher-screen launcher-preview">
          <div class="launcher-art" aria-hidden="true"></div>
          <h1 class="launcher-title" aria-live="polite"></h1>
        </div>
      </section>
      <div class="launcher-hinge" aria-hidden="true"></div>
      <section class="launcher-base" aria-label="게임 목록">
        <div class="launcher-screen launcher-library">
          <div class="launcher-grid" aria-label="게임 선택" role="group">
            ${games.map(game => `<button type="button" class="launcher-tile" data-game="${game.key}" aria-label="${game.title}" aria-pressed="false" style="--game-accent:${game.color}">
              <span class="launcher-icon" aria-hidden="true">${game.art ?? game.icon}</span><span class="launcher-tile-label">${game.short ?? game.title}</span>
            </button>`).join('')}
          </div>
          <div class="launcher-controls">
            <div class="launcher-pager">
              <button type="button" data-step="-1" aria-label="이전 페이지">◀</button>
              <span class="launcher-count" aria-live="polite"></span>
              <button type="button" data-step="1" aria-label="다음 페이지">▶</button>
            </div>
            <button type="button" class="launcher-primary launcher-play">플레이 <span aria-hidden="true">▸</span></button>
          </div>
        </div>
      </section>
    </div>
  </main>
`

export function setupLauncher(root: HTMLElement) {
  const preview = root.querySelector<HTMLElement>('.launcher-preview')!
  const art = root.querySelector<HTMLElement>('.launcher-art')!
  const title = root.querySelector<HTMLElement>('.launcher-title')!
  const play = root.querySelector<HTMLButtonElement>('.launcher-play')!
  const count = root.querySelector<HTMLElement>('.launcher-count')!
  const tiles = [...root.querySelectorAll<HTMLButtonElement>('.launcher-tile')]
  const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-step]')]
  const total = Math.ceil(games.length / pageSize)
  let page = 0
  let selected = 0

  function select(index: number) {
    selected = index
    const game = games[index]!
    preview.style.setProperty('--game-accent', game.color)
    art.innerHTML = game.art ?? game.icon
    title.textContent = game.title
    play.dataset.launch = game.key
    tiles.forEach((tile, i) => tile.setAttribute('aria-pressed', String(i === selected)))
  }

  function showPage(next: number) {
    page = next
    tiles.forEach((tile, i) => { tile.hidden = Math.floor(i / pageSize) !== page })
    count.textContent = `${page + 1} / ${total}`
    count.setAttribute('aria-label', `전체 ${total}페이지 중 ${page + 1}페이지`)
    steps[0]!.disabled = page === 0
    steps[1]!.disabled = page === total - 1
    select(page * pageSize)
  }

  tiles.forEach((tile, i) => tile.addEventListener('click', () => select(i)))
  steps.forEach(step => step.addEventListener('click', () => {
    showPage(page + Number(step.dataset.step))
    if (step.disabled) tiles[selected]!.focus()
  }))
  play.addEventListener('click', () => { window.location.hash = games[selected]!.key })
  showPage(0)
}
