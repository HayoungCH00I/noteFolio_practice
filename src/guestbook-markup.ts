export const guestbookMarkup = `
  <main id="page-guestbook" class="guestbook-page app-page" aria-labelledby="guestbook-title" hidden>
    <header class="guestbook-header">
      <a class="guestbook-link" href="#first"><span aria-hidden="true">←</span> 하늘 작업실</a>
    </header>
    <div class="guestbook-content">
      <h1 id="guestbook-title" tabindex="-1">방명록</h1>
      <div class="guestbook-layout">
        <form class="guestbook-form" aria-labelledby="guestbook-form-title">
          <h2 id="guestbook-form-title">한마디 남기기</h2>
          <label for="guestbook-name">이름</label>
          <input id="guestbook-name" name="name" placeholder="이름 또는 닉네임" maxlength="30" required>
          <label for="guestbook-message">하고 싶은 말</label>
          <textarea id="guestbook-message" name="message" placeholder="작업실에 남기고 싶은 말을 적어 주세요." rows="5" maxlength="300" required></textarea>
          <button class="guestbook-button" type="submit" disabled>작성하기</button>
          <p class="guestbook-status" data-guestbook-form-status role="status"></p>
        </form>
        <section class="guestbook-wall" aria-labelledby="guestbook-wall-title">
          <h2 id="guestbook-wall-title">붙여 둔 포스트잇</h2>
          <p class="guestbook-status" data-guestbook-list-status role="status"></p>
          <ul class="guestbook-notes" role="list"></ul>
          <button class="guestbook-button guestbook-more" type="button" hidden>이전 방명록 더 보기</button>
        </section>
      </div>
    </div>
  </main>
`
