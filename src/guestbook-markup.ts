import guestbookMusicUrl from './assets/guestbook-jingle-bells.mp3'
import { paperNames } from './guestbook-papers.ts'

const creditClips: Record<string, string> = {
  '뽁뽁이 작업실': 'bubble',
  '회사': 'office',
  '자세 통과': 'pose',
  '우리 동네 걷기': 'neighborhood',
}

const gameCredits: [title: string, date: string, memory?: string][] = [
  ['배고픈 밤 · 출근하는 낮', '2026-11-18'],
  ['뽁뽁이 작업실', '2026-11-18', '뽁, 뽁, 뽁. 한참을 터뜨리다 보니 누가 몰래 방귀를 뀌었어요. 발그레한 볼이 모르는 척하기엔 너무 빨갰죠.'],
  ['작은 눈맞춤', '2026-11-18', '눈이 마주칠 때마다 톡, 하고 말을 걸었어요. 마지막엔 대답이 어찌나 길던지, 끊지 않고 끝까지 들어 줬답니다.'],
  ['나만의 페이지', '2026-11-18'],
  ['고양이 만지기', '2026-11-18'],
  ['글자 비 게임', '2026-11-18'],
  ['인형뽑기', '2026-11-18'],
  ['회사', '2026-11-18', '화가 나도 언제나 진심인 우리 부장님…. 그날 화장실에서 들리던 웃음소리는, 아마 오늘만큼은 모른 척해 주셨겠죠.'],
  ['Ninja Fruit Slash', '2026-11-18', '허공에 뜬 과일을 손끝으로 싹 베었어요. 아무도 보지 못했지만, 그 순간만큼은 나도 꽤 멋진 닌자였답니다.'],
  ['Snow', '2026-11-18'],
  ['나의 작은 합창단', '2026-11-18', '두 손을 들어 올리니 단원들이 하나둘 따라 불렀어요. 손을 내리고 나서도 그 마지막 음이 한동안 방에 남아 있었죠.'],
  ['고무 인간', '2026-11-26'],
  ['MineCraft', '2026-11-26'],
  ['포켓몬스터 : 트레이너들의 역습', '2026-11-26', '카메라 너머 마주친 트레이너와 한판 겨뤘어요. 누가 이겼는지는 가물가물한데, 서로 눈치를 보던 순간은 아직 기억나요.'],
  ['자세 통과', '2026-11-26'],
  ['우리 동네 걷기', '2026-11-26', '왠지 모르게 오프숄더를 입은 사람들이 자주 눈에 띄었어요. 다들 어디를 그렇게 바삐 가는 걸까요…?'],
]

export const guestbookMarkup = `
  <main id="page-guestbook" class="guestbook-page app-page" aria-labelledby="guestbook-title" hidden>
    <header class="guestbook-header">
      <a class="guestbook-link" href="#home"><span aria-hidden="true">←</span> 하늘 작업실</a>
      <button class="guestbook-link guestbook-music-toggle" type="button" aria-label="방명록 배경음악" aria-pressed="false"><span aria-hidden="true">♪</span> <span data-guestbook-music-label>음악 켜기</span></button>
    </header>
    <audio class="guestbook-music" src="${guestbookMusicUrl}" preload="none"></audio>
    ${Object.values(creditClips).map(clip => `<video class="guestbook-clip" data-clip="${clip}" data-src="${import.meta.env.BASE_URL}guestbook-clips/${clip}.mp4?v=2" muted playsinline preload="auto" aria-hidden="true"></video>`).join('')}
    <div class="guestbook-content">
      <section class="guestbook-credits" aria-labelledby="guestbook-title">
        <h1 id="guestbook-title" tabindex="-1">workshop<span class="sr-only"> 방명록</span></h1>
        <div class="guestbook-signature">
          <span class="guestbook-glasses" aria-hidden="true"></span>
          <p class="guestbook-credit-row"><span>made by</span><strong>Hayoung CHOI</strong></p>
        </div>
      </section>
      <section class="guestbook-game-credits" aria-labelledby="guestbook-games-title">
        <h2 id="guestbook-games-title">작업실의 작은 게임들</h2>
        <p class="guestbook-game-credit-caption">날짜는 프로젝트에 처음 기록된 날이에요.</p>
        <ul>
          ${gameCredits.map(([title, date, memory]) => `
            <li class="guestbook-game-credit">
              <div class="guestbook-game-credit-copy">
                <div class="guestbook-credit-row"><strong${creditClips[title] ? ` data-credit-clip="${creditClips[title]}"` : ''}>${title}</strong><time datetime="${date}">${date.replaceAll('-', '.')}</time></div>
                ${memory ? `<p class="guestbook-game-memory">${memory}</p>` : ''}
              </div>
              <ul class="guestbook-positioned-notes" data-note-side="left" aria-label="${title} 왼쪽 포스트잇"></ul>
              <ul class="guestbook-positioned-notes" data-note-side="right" aria-label="${title} 오른쪽 포스트잇"></ul>
            </li>
          `).join('')}
        </ul>
      </section>
      <section class="guestbook-wall" aria-labelledby="guestbook-wall-title">
        <h2 id="guestbook-wall-title" class="sr-only">붙여 둔 포스트잇</h2>
        <p class="guestbook-status" data-guestbook-list-status role="status"></p>
        <button class="guestbook-button guestbook-more" type="button" hidden>이전 방명록 더 보기</button>
      </section>
      <footer class="guestbook-farewell">
        <h2>Thanks for visiting</h2>
      </footer>
    </div>
    <button class="guestbook-link guestbook-scroll-toggle" type="button" aria-label="방명록 자동 스크롤" aria-pressed="true">스크롤 일시정지</button>
    <button class="guestbook-start" type="button" aria-label="방명록 작성하기" aria-haspopup="dialog" aria-expanded="false">click and<br>say hello :)</button>
    <dialog class="guestbook-compose" aria-labelledby="guestbook-form-title">
      <form class="guestbook-form">
        <h2 id="guestbook-form-title" class="sr-only">방명록 작성하기</h2>
        <button class="guestbook-close" type="button" aria-label="작성 화면 닫기">×</button>
        <label class="sr-only" for="guestbook-name">작성자</label>
        <input id="guestbook-name" name="name" placeholder="작성자.." maxlength="12" required>
        <label class="sr-only" for="guestbook-message">내용</label>
        <textarea id="guestbook-message" name="message" placeholder="내용.." rows="5" maxlength="40" required></textarea>
        <label class="sr-only" for="guestbook-password">삭제 비밀번호 (6자 이상)</label>
        <input id="guestbook-password" type="password" placeholder="삭제 비밀번호 (6자 이상)" autocomplete="new-password" minlength="6" maxlength="72" required>
        <div class="guestbook-form-buttons">
          <button class="guestbook-button" type="submit" disabled>포스팅</button>
          <button class="guestbook-button" type="reset">지우기</button>
        </div>
        <p class="guestbook-status" data-guestbook-form-status role="status"></p>
        <p class="guestbook-position-hint">크레딧을 내려가다가 붙이고 싶은 구간에서 포스팅하세요.</p>
      </form>
      <div class="guestbook-stack" role="group" aria-label="메모지 색상 선택">
        ${paperNames.map((name, index) => `<button class="guestbook-swatch" type="button" data-color="${index}" aria-label="${name} 메모지"${index === 0 ? ' hidden' : ''}></button>`).join('')}
      </div>
      <p class="sr-only" data-guestbook-paper-status role="status"></p>
    </dialog>
    <p class="sr-only" data-guestbook-announcement role="status"></p>
  </main>
`
