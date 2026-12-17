# 검색 설정 및 등록 안내

2026-12-17 승인: 제목 **하영의 게임방**, 설명 **다양한 게임들을 한번에 만나보세요! 앞으로도 다양한 게임이 추가됩니다.**

## 적용 범위

- `index.html`: 한국어, 제목·설명, 검색 허용, 대표 URL, 사이트맵 안내, 파비콘, WebSite 구조화 데이터, JavaScript 미사용 시 안내. 기존 OG·GA4 유지.
- `src/pages.ts`: 홈페이지와 게임 목록의 브라우저 제목에서 이전 사이트 이름을 승인된 이름으로 교체. 화면 본문·게임 조작·주소 구조는 유지.
- `public/sitemap.xml`: 실제 공개 문서인 홈페이지 한 개를 등록. `#games` 등은 같은 HTML을 사용하는 해시 화면이므로 개별 URL로 넣지 않는다.
- JavaScript 없이 모든 게임을 검색 가능한 개별 페이지로 만드는 작업은 하지 않았다. 개별 게임의 독립 색인에는 별도 공개 페이지 구조가 필요하다.
- 검색엔진은 제목·설명을 재작성할 수 있으며 검색 반영 시점·순위는 보장되지 않는다.

사이트: https://hayoungch00i.github.io/noteFolio_practice/

사이트맵: https://hayoungch00i.github.io/noteFolio_practice/sitemap.xml

## Google: 이 프로젝트 주소로 등록

1. https://search.google.com/search-console/ 에 Google 계정으로 로그인한다.
2. 속성 추가에서 **URL 접두어**를 선택한다. 도메인 방식은 GitHub의 DNS 소유권을 요구하므로 사용하지 않는다.
3. `https://hayoungch00i.github.io/noteFolio_practice/` 를 입력한다.
4. 소유권 확인에서 **HTML 태그**를 선택해 표시되는 `<meta name="google-site-verification" ...>` 한 줄을 복사하여 Codex에 전달한다. 비밀번호는 전달하지 않는다.
5. Codex가 `index.html`의 head에 정확한 태그를 추가하고 배포하면 Search Console로 돌아가 **확인**을 누른다. 확인 태그는 이후에도 유지한다.
6. 왼쪽 **Sitemaps**에서 `sitemap.xml`을 입력하고 제출한다. 전체 주소를 요구하면 위 사이트맵 주소를 넣는다.
7. 위쪽 **URL 검사**에 사이트 전체 주소를 넣는다. 필요하면 **실제 URL 테스트** 후 **색인 생성 요청**을 누른다.
8. 나중에 URL 검사와 페이지 색인 생성 보고서에서 처리 상태를 확인한다. 신청 직후 검색 결과에 뜨는 것은 보장되지 않는다.

공식 안내: https://support.google.com/webmasters/answer/34592 및 https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl

## 네이버: 루트 사이트 소유 확인이 먼저 필요할 수 있음

네이버 웹마스터도구는 호스트 단위 등록을 사용한다. 현재 프로젝트는 `/noteFolio_practice/` 하위 경로이고, `https://hayoungch00i.github.io/`는 현재 404다. 따라서 이 프로젝트에 태그만 넣고 네이버 소유 확인이 완료된다고 안내하면 안 된다.

1. https://searchadvisor.naver.com/ 에 네이버 계정으로 로그인하고 **웹마스터 도구**를 연다. 약관 동의가 나오면 직접 읽고 결정한다.
2. 사이트 등록에 `https://hayoungch00i.github.io` 를 입력한다. 프로젝트 하위 경로를 별도 사이트로 등록하는 방식은 사용하지 않는다.
3. 소유 확인 화면의 **HTML 태그**를 선택하고 `<meta name="naver-site-verification" ...>` 한 줄을 복사하여 Codex에 전달한다.
4. 루트 주소용 GitHub Pages 저장소 `HayoungCH00I.github.io`가 있는지 확인하고, 해당 루트 홈페이지에 확인 태그를 배포해야 한다. 현재 프로젝트 배포만으로는 루트가 바뀌지 않는다. 루트 저장소 생성·페이지 공개는 별도 작업으로 진행한다.
5. 루트 배포가 완료된 뒤 네이버에서 **소유 확인**을 누른다.
6. 등록한 사이트를 열어 **요청 → 사이트맵 제출**에서 `https://hayoungch00i.github.io/noteFolio_practice/sitemap.xml`을 제출한다.
7. **요청 → 웹 페이지 수집**에서 프로젝트 전체 주소를 입력하고 확인을 누른다.
8. 이후 수집·색인 현황에서 처리 상태를 확인한다. 메뉴 이름은 서비스 개편에 따라 달라질 수 있다.

공식 안내: https://searchadvisor.naver.com/guide/faq-start-register 및 https://searchadvisor.naver.com/guide/seo-basic-intro

## robots.txt 위치 제한

검색로봇은 `https://hayoungch00i.github.io/robots.txt`를 읽는다. 이 저장소의 `public/robots.txt`는 `/noteFolio_practice/robots.txt`로 배포돼 유효한 호스트 규칙이 되지 않으므로 추가하지 않았다. 확인 당시 루트 robots.txt는 HTTP 404였고 Google은 이 상태를 수집 차단으로 취급하지 않는다.

향후 루트 사이트를 운영할 때 아래 내용을 루트의 robots.txt로 배포할 수 있다. 호스트의 다른 프로젝트에도 영향을 주므로 기존 규칙을 먼저 확인한다.

```text
User-agent: *
Allow: /
Sitemap: https://hayoungch00i.github.io/noteFolio_practice/sitemap.xml
```

공식 안내: https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt 및 https://support.google.com/webmasters/answer/9679690
