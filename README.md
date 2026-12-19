# Arthur’s English Vocabulary Library

Mobile 원본에서 18개 챕터와 604개 항목을 옮겼습니다. 원본의 단원 목차, 검색·품사 필터, 문장 분석 전환, 양방향 3지선다, 오답 재시험, 브라우저 저장, 단원 인쇄를 기본으로 삼았습니다.

## 실행과 검증

english-library의 상위 폴더에서 다음 명령을 실행합니다.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

http://127.0.0.1:8765/english-library/ 를 엽니다. 파일 직접 열기는 모듈과 PWA를 지원하지 않습니다. 별도 터미널에서 프로젝트 안으로 이동하고 Node 24로 검사합니다.

```sh
node tests/check.mjs
node tests/offline.mjs
```

두 번째 검사는 가상 네트워크와 메모리 캐시를 사용합니다. 실제 브라우저 회귀 검사는 위 서버를 켜고 Playwright와 Chromium이 설치된 환경에서 실행합니다.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
```

## 학습

전체 Unit 또는 한 단원과 챕터를 고릅니다. 암기 테스트에서 열 제목이나 방향 버튼으로 전환합니다. 진행률은 선택 범위의 현재 방향 기준입니다. 오답 재시험과 범위 다시 풀기는 해당 답안만 지우며 누적 횟수를 유지합니다. 암기 여부는 해당 방향의 마지막 채점 결과입니다. 오답 후보는 전체 데이터에서 품사와 뜻 조각을 비교해 고릅니다. 유의어 판별에는 한계가 있습니다.

학습 기록 메뉴에서 단원을 선택한 상태로 인쇄합니다. 검색 조건과 관계없이 단원 전체가 대상입니다. 시험지와 정답지는 같은 탭에서 방향 변경이나 재시험 없이 연속 출력해야 번호가 일치합니다. PDF 저장 시 A4 가로와 배경 그래픽을 선택합니다.

## 기록 이전

같은 출처에 v2가 없으면 vocab-library-quiz-v1을 읽습니다. file URL과 Pages, 서로 다른 기기에서는 자동 공유되지 않습니다. 기존 HTML을 열었던 브라우저의 개발자 도구 Application → Local Storage에서 해당 키의 값만 JSON 파일로 저장하고 기록 가져오기로 읽습니다. 기존에 남은 답안만 1회씩 환산하며 날짜는 미상입니다. 가져오기는 기존 기록을 교체하므로 먼저 내보내세요.

## 단원 및 배포

[데이터 규칙](DATA_SCHEMA.md)에 따라 단원 파일과 units.json을 추가하고 검사를 실행합니다. 공개 승인 후 빈 english-library 저장소를 만들고 Settings → Pages → Source에서 GitHub Actions를 선택합니다. 저장소 주소를 origin에 연결한 뒤 main을 push합니다.

```sh
git remote add origin https://github.com/<github-username>/english-library.git
git push -u origin main
```

워크플로가 검사 후 실행 파일과 데이터만 게시하고 커밋별 캐시 버전을 부여합니다. Actions에서 성공 여부를 확인하고 https://<github-username>.github.io/english-library/ 를 엽니다. 첫 온라인 로드와 캐시 설치 후 홈 화면에 추가합니다. 새 버전 버튼으로 갱신합니다. 로컬 업데이트 시험 시 sw.js의 version도 변경합니다.
