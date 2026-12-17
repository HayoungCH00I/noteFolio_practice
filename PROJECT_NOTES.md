# 페이지 구성 기준

- 사용자가 별도로 변경을 요청하기 전까지 새 작업은 모두 3주차에 추가한다.
- 1주차: 기존 다섯 페이지 (`first`~`fifth`).
- 2주차: 글자 비 게임 (`sixth`), 인형뽑기 (`seventh`), 회사 (`eighth`).
- 3주차: 예제 08 Ninja Fruit Slash (`ninth`), 예제 09 Snow (`tenth`), 자유 예제 합창단 (`eleventh`).
- 4주차: 고무 인간 (`twelfth`), MineCraft (`thirteenth`), 포켓몬스터 : 트레이너들의 역습 (`fourteenth`), 자세 통과 (`fifteenth`).
- 사용자가 요청하기 전까지 개발 서버를 실행하지 않는다. 검증은 빌드와 서버가 필요 없는 테스트로 진행한다.

- 회사 멀티플레이는 GitHub Pages에서 Supabase Realtime Presence·Broadcast로 접속한다. 최대 4명, 동료가 있을 때만 250ms 간격으로 위치를 공유한다. 예전 `npm run company` 서버는 이전 로컬 실험용으로 남겨 두었다.
- `npm run dev`는 `.certs/`의 mkcert 인증서를 사용해 LAN HTTPS(기본 5173 포트)로 실행한다. 인증서·키는 public 밖에 보관하고 Git과 Vite 파일 제공에서 제외한다. IP가 바뀌면 `npm run certs`로 재발급한다. 접속 기기의 루트 인증서 신뢰 등록과 카메라 권한은 `HTTPS_DEV.md`를 참고한다.

- 작업 폴더는 `/Users/choihayoung/Documents/notefolio/noteFolio_practice`로 변경했다. GitHub 비공개 저장소는 `HayoungCH00I/noteFolio_practice`, 기본 브랜치는 `main`이다. 이전 `vs code` 경로를 사용하지 않는다.

## 최종 QA 대기

- 회사 페이지는 Supabase 연결 전환 후 두 브라우저에서 동시 출근·이동·네 자리 행동·퇴장·재접속, 모바일 조이스틱, 4인 제한을 검증한다. Realtime 무료 플랜의 메시지 사용량도 확인한다.
- 기존 비밀번호 없는 방명록에도 수정·삭제 메뉴를 표시하고, 메뉴 버튼을 메모지 중앙에 배치했다. 운영 글 #1에 비밀번호 등록 후 두 메모의 메뉴 열기·닫기, 수정·삭제를 실제 화면에서 확인한다.
- 2026-12-17 Supabase 운영 DB에 방명록 비밀번호 및 수정 SQL을 직접 적용했다. 기존 글 1개 보존, 비공개 비밀번호 테이블 RLS 활성화, `anon`의 세 RPC 실행 권한과 비공개 스키마 접근 차단을 확인했다. 실제 브라우저 작성·수정·삭제 흐름은 최종 QA에서 확인한다.
- 방명록의 문서·작성 창 스크롤바 숨김, 정사각형 메모지와 12자 작성자·40자 내용 제한, 네 색상 순서 전환, 비밀번호 수정·삭제 및 두 탭 UPDATE 동기화를 화면과 실 DB에서 확인한다. Figma 커넥터 재인증 후 추가 색상 프레임과 06~08을 대조한다.
- 방명록 최종 QA에서 모바일 크레딧 전환과 포스트잇 배치, 키보드로 열기·닫기, 실제 저장 후 새로고침, 서로 다른 두 탭에서 추가·삭제 동기화를 확인한다. 기존 전체 기능과 화면의 통합 검증도 최종 QA에 포함한다.
- 방명록 배경음악은 아이폰·갤럭시에서 메인 버튼으로 진입할 때의 재생, 직접 링크의 자동 재생 제한, 음소거 버튼과 페이지 이동 시 정지를 확인한다.
- 방명록 최종 QA에서 다양한 화면 폭의 2열 크레딧, 메모 25개 이상의 자동 이어 불러오기와 스크롤 일시정지, 색상 선택 시 세로 이동과 다른 브라우저에서 같은 색상으로 보이는지 확인한다.
- 자세 통과를 4주차로 옮긴 뒤 전체 테스트와 브라우저 메뉴 진입 검증을 보류했다.
- 자세 통과 전·후면 카메라 전환 후 전체 테스트, 브라우저 화면 검증, 아이폰·갤럭시 실기기 전환 검증을 보류했다.
- 자세 통과의 사진 참고 랜덤 자세와 1·2인 모드 적용 후, 브라우저 화면과 실제 전신 판정·2인 협동 플레이 검증을 보류했다.
- 자세 통과의 반투명 벽, 3D 안내 캐릭터, 인식 재시도 적용 후 전체 브라우저 및 실기기 QA를 보류했다. 휴대폰 전·후면 실영상으로 인물 윤곽과 구멍의 합성, 2인 상태색과 판정, 연습 후 점수 반영을 확인한다.
- 자세 통과 안내 마네킹을 Spline에서 모델링하고 게임에 단일 변형 메시로 연결했다. 전신 아홉 자세의 브라우저 모션 검증과 모바일 실제 플레이를 최종 QA에서 확인한다.
- 자세 통과 안내 캐릭터를 MakeHuman의 CC0 hm08 성인 남성형 비율을 바탕으로 교체했다. 흉곽과 골반 앞면은 중성적인 실루엣이 되도록 평탄화했다. [기본 메시](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)와 [공식 관절 가중치](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/rigs/default_weights.mhw)를 게임용 14개 관절로 정리한 에셋은 `src/assets/pose-wall-human.glb`에 있다. 게임 브라우저에서 자세별 손발 모양과 상태색 가독성을 최종 QA에서 확인한다.
- 5주차 우리 동네 걷기(`#sixteenth`)의 최종 QA에서 아이폰·갤럭시의 실제 셀피 방향과 스킨 배치, 권한 거부 후 재시도, 터치로 주민 선택과 방향 조작, 밀집 지역의 프레임 속도, 구의 밑면에서 앞·뒤 시점 전환과 터치 회전 감각을 확인한다.

## 5주차 지도와 캐릭터

- 기본 동네는 서울 청계천 일대다. 주소 선택 시 [Photon](https://photon.komoot.io/)에서 대한민국 검색 결과를 조회하고 [OpenFreeMap](https://openfreemap.org/quick_start/)의 OpenMapTiles 벡터 타일로 주변 약 150m를 구성한다. 청계천 기본 데이터도 같은 방식으로 추출했다. 지도 원자료는 [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)이다.
- 모든 주민이 자세 통과의 인체 파일을 공유한다. [Quaternius의 RobotExpressive 모델](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive)의 CC0 Walking 클립에서 한 주기를 32번 샘플링한 팔·다리 각도가 `src/assets/habitat-walk.json`에 있다. 관절과 스킨 텍스처는 주민마다 따로 관리한다.

- 동네 지도는 구 전체에 투영한다. 주민의 발 방향과 건물·식생의 수직축은 그 위치의 표면 법선을 따른다. 구면 축척 변경 후 청계천에서 시작점과 176도 이상 떨어진 지점까지 통행 가능한 경로를 확인했다.

- 5주차 계절 전환과 4배 확대 후 모바일에서 주민 머리 위 메뉴, 넓어진 다리의 보행 경계, 계절별 화면 가독성을 최종 QA에서 확인한다.
