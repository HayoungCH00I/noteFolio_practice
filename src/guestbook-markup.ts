import guestbookMusicUrl from './assets/guestbook-jingle-bells.mp3'
import { paperNames } from './guestbook-papers.ts'

export const guestbookMarkup = `
  <main id="page-guestbook" class="guestbook-page app-page" aria-labelledby="guestbook-title" hidden>
    <header class="guestbook-header">
      <a class="guestbook-link" href="#first"><span aria-hidden="true">←</span> 하늘 작업실</a>
      <button class="guestbook-link guestbook-music-toggle" type="button" aria-label="방명록 배경음악" aria-pressed="false"><span aria-hidden="true">♪</span> <span data-guestbook-music-label>음악 켜기</span></button>
    </header>
    <audio class="guestbook-music" src="${guestbookMusicUrl}" preload="none"></audio>
    <div class="guestbook-content">
      <section class="guestbook-credits" aria-labelledby="guestbook-title">
        <h1 id="guestbook-title" tabindex="-1">workshop<span class="sr-only"> 방명록</span></h1>
        <div class="guestbook-signature">
          <span class="guestbook-glasses" aria-hidden="true"></span>
          <p class="guestbook-credit-row"><span>made by</span><strong>Hayoung CHOI</strong></p>
        </div>
      </section>
      <section class="guestbook-wall" aria-labelledby="guestbook-wall-title">
        <h2 id="guestbook-wall-title" class="sr-only">붙여 둔 포스트잇</h2>
        <p class="guestbook-status" data-guestbook-list-status role="status"></p>
        <ul class="guestbook-notes" role="list"></ul>
        <button class="guestbook-button guestbook-more" type="button" hidden>이전 방명록 더 보기</button>
      </section>
      <footer class="guestbook-farewell">
        <h2>Thanks for visiting</h2>
      </footer>
    </div>
    <button class="guestbook-link guestbook-scroll-toggle" type="button" aria-label="방명록 자동 스크롤" aria-pressed="true">스크롤 일시정지</button>
    <button class="guestbook-start" type="button" aria-label="방명록 작성하기" aria-haspopup="dialog">click and<br>say hello :)</button>
    <dialog class="guestbook-compose" aria-labelledby="guestbook-form-title">
      <form class="guestbook-form">
        <h2 id="guestbook-form-title" class="sr-only">방명록 작성하기</h2>
        <button class="guestbook-close" type="button" aria-label="작성 화면 닫기">×</button>
        <label class="sr-only" for="guestbook-name">작성자</label>
        <input id="guestbook-name" name="name" placeholder="작성자.." maxlength="30" required>
        <label class="sr-only" for="guestbook-message">내용</label>
        <textarea id="guestbook-message" name="message" placeholder="내용.." rows="5" maxlength="300" required></textarea>
        <label class="sr-only" for="guestbook-password">삭제 비밀번호 (6자 이상)</label>
        <input id="guestbook-password" type="password" placeholder="삭제 비밀번호 (6자 이상)" autocomplete="new-password" minlength="6" maxlength="72" required>
        <div class="guestbook-form-buttons">
          <button class="guestbook-button" type="submit" disabled>포스팅</button>
          <button class="guestbook-button" type="reset">지우기</button>
        </div>
        <p class="guestbook-status" data-guestbook-form-status role="status"></p>
      </form>
      <div class="guestbook-stack" role="group" aria-label="메모지 색상 선택">
        ${paperNames.map((name, index) => `<button class="guestbook-swatch" type="button" data-color="${index}" aria-label="${name} 메모지"${index === 0 ? ' hidden' : ''}></button>`).join('')}
      </div>
      <p class="sr-only" data-guestbook-paper-status role="status"></p>
    </dialog>
    <p class="sr-only" data-guestbook-announcement role="status"></p>
  </main>
`
