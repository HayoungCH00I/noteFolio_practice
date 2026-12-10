import guestbookMusicUrl from './assets/guestbook-jingle-bells.mp3'

export const guestbookMarkup = `
  <main id="page-guestbook" class="guestbook-page app-page" aria-labelledby="guestbook-title" hidden>
    <header class="guestbook-header">
      <a class="guestbook-link" href="#first"><span aria-hidden="true">←</span> 하늘 작업실</a>
      <button class="guestbook-link guestbook-music-toggle" type="button" aria-label="방명록 배경음악" aria-pressed="false"><span aria-hidden="true">♪</span> <span data-guestbook-music-label>음악 켜기</span></button>
    </header>
    <audio class="guestbook-music" src="${guestbookMusicUrl}" preload="none"></audio>
    <div class="guestbook-content">
      <h1 id="guestbook-title" tabindex="-1">workshop<span class="sr-only"> 방명록</span></h1>
      <div class="guestbook-signature">
        <span class="guestbook-glasses" aria-hidden="true"></span>
        <p>made by <strong>Hayoung CHOI</strong></p>
      </div>
      <section class="guestbook-wall" aria-labelledby="guestbook-wall-title">
        <h2 id="guestbook-wall-title" class="sr-only">붙여 둔 포스트잇</h2>
        <p class="guestbook-status" data-guestbook-list-status role="status"></p>
        <ul class="guestbook-notes" role="list"></ul>
        <button class="guestbook-button guestbook-more" type="button" hidden>이전 방명록 더 보기</button>
      </section>
    </div>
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
      <div class="guestbook-stack" aria-hidden="true"></div>
    </dialog>
    <p class="sr-only" data-guestbook-announcement role="status"></p>
    <dialog class="guestbook-farewell" aria-labelledby="guestbook-farewell-title">
      <h2 id="guestbook-farewell-title">Thanks for visiting</h2>
    </dialog>
  </main>
`
