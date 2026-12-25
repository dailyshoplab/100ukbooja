# 「100억 부자」 독립 아카이브 (`100ukbooja.github.io`)

YouTube 채널 **「100억 부자」(@100ukbooja · 채널 ID `UCkQ4F_27GN-KFwLuIiQDciw`)** 의 영상 요약과 1차 출처를 한눈에 찾아보는 **정적(Static) 아카이브 웹사이트**입니다. 제작·운영: **더리치랩(주)**.

- 외부 프레임워크·빌드 도구 없음 — HTML/CSS/JS/JSON 파일만으로 동작하는 GitHub Pages용 사이트입니다.
- 개인정보 수집·쿠키·분석 도구 없음 (`privacy.html` 참고).
- 모든 영상 요약에는 **“이 영상은 제도 설명이며 투자·보험 가입 권유가 아닙니다.”** 고지가 포함됩니다.

---

## 1. 폴더 구조

```
archive-site/
├── index.html              # 메인 아카이브 (검색·탭·히어로·카드·모달)
├── privacy.html            # 개인정보처리방침
├── README.md               # 이 문서 (배포·업데이트 가이드)
├── .nojekyll               # GitHub Pages에서 Jekyll 처리 없이 그대로 서빙
├── data/
│   └── episodes.json       # ★ 에피소드 데이터 (이 파일만 수정하면 사이트가 갱신됨)
├── assets/
│   ├── styles.css          # 공통 스타일 (라이트/다크 모드, 모바일 반응형)
│   ├── app.js              # 데이터 로드·검색·탭·모달 로직
│   ├── thumbs/             # 에피소드 썸네일 (16:9 JPG, 1280×720)
│   │   ├── ep01.jpg … ep06.jpg
│   └── sponsors/
│       └── myfc.png        # MyFC 광고 로고 (모달 광고 표기용)
└── _preview/               # 로컬 검증용 스크린샷 — **배포 대상에서 제외**
```

### 배포 대상 (GitHub Pages에 올릴 것)

`index.html`, `privacy.html`, `README.md`, `.nojekyll`, `data/`, `assets/` — **`_preview/` 폴더는 올리지 않습니다.**
배포용 압축본 `work/100ukbooja/archive-site-100ukbooja.zip`에도 `_preview/`는 들어 있지 않습니다.

---

## 2. 로컬 미리보기

`index.html`을 더블클릭(file://)하면 브라우저 보안 정책 때문에 `data/episodes.json`을 읽지 못합니다. 아래처럼 간단한 정적 서버로 여세요.

```bash
cd work/100ukbooja/archive-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

---

## 3. GitHub Pages 배포 방법 (남은 단계)

현재 이 사이트는 **로컬 선제작 완료** 상태이며, GitHub 계정 연결 전이라 아직 푸시되지 않았습니다. 배포는 아래 순서로 진행합니다.

1. **저장소 준비** — `100ukbooja` GitHub 계정 소유의 **`100ukbooja.github.io`** 저장소(Public)를 만듭니다. (조직 계정이면 이름이 달라질 수 있으니 주소에 맞춰 조정)
2. **파일 올리기** — 배포 대상 파일(`index.html`, `privacy.html`, `README.md`, `.nojekyll`, `data/`, `assets/`)을 저장소 **루트**에 그대로 올립니다.
   - `work/100ukbooja/archive-site-100ukbooja.zip`을 압축 해제해 올려도 됩니다.
   - `.nojekyll`(빈 파일)이 루트에 있어야 GitHub Pages가 파일을 가공 없이 그대로 서빙합니다.
3. **Pages 켜기** — 저장소 **Settings → Pages → Build and deployment**
   - Source: **Deploy from a branch**
   - Branch: **main** / **/(root)** → Save
4. **확인** — 1~2분 뒤 `https://100ukbooja.github.io/` 에서
   - 첫 화면: 최신 방송 히어로 + 카드 목록이 보이고, **세부 탭은 숨겨진 상태**
   - 상위 탭(연금/건보료/세금/쇼츠) 클릭 시에만 세부 탭 표시
   - 검색창에 `임의계속가입` 입력 → Ep.04 카드 표시
   - 카드 클릭 → 모달 열림, `ESC`/배경 클릭으로 닫힘
   - `개인정보처리방침` 링크 → `privacy.html` 이동
5. (선택) 커스텀 도메인이 생기면 루트에 `CNAME` 파일을 추가하고 저장소 Settings → Pages → Custom domain에 입력합니다.

> 배포 후 검색엔진·SNS 공유 미리보기를 구분별로 세팅하려면 각 페이지 `<head>`의 `og:` 메타 태그에 배포 URL을 추가하면 됩니다(현재는 URL 미기재).

---

## 4. `data/episodes.json` 구조

최상위는 `meta`와 `episodes` 두 덩어리입니다.

### 4-1. `meta`

| 필드 | 설명 |
| --- | --- |
| `siteName`, `tagline` | 사이트 이름·한 줄 소개 |
| `channel` | `{ name, handle, id, url }` — YouTube 채널 정보 |
| `producer`, `producerFull` | `더리치랩(주)` / `더리치랩 주식회사 (The Rich Lab Corp.)` |
| `contactEmail` | 문의 메일 (`100ukbooja@gmail.com`) |
| `timezone`, `builtAt` | 기준 시간대(`Asia/Seoul`)·데이터 갱신일 |
| `notice`, `disclaimer` | 공통 고지 문구 |
| `categories` | 상위 탭 목록. `all`(전체)·`pension`(연금)·`nhis`(건보료)·`tax`(세금)·`shorts`(쇼츠). `color`는 카드 점 색 |
| `subcategories` | 세부 탭 사전. `{ key, category, label }` — 해당 카테고리에 실제 에피소드가 있는 항목만 세부 탭으로 표시됨 |
| `corners` | 코너(시리즈) 사전. `{ key, label, color }` — 쇼츠 탭의 세부 탭으로 사용 |

### 4-2. `episodes[]` — 에피소드 한 건

```jsonc
{
  "id": "ep04",                       // 고유 ID (URL 해시 #ep04 로도 열림)
  "episode": 4,                       // 회차 번호
  "kind": "short",                    // "short" (쇼츠)
  "status": "published",              // "published" | "scheduled"
  "videoId": "qe7W0qoU4oc",           // YouTube 영상 ID (11자)
  "title": "퇴직 후 건보료, …",         // YouTube 제목
  "publishedAt": "2026-12-25T14:07:13+09:00", // 공개 시각(KST). scheduled면 공개 예정 시각을 미리 넣어 둠
  "scheduledAt": null,                // 예약 공개 시각(KST). published면 null
  "youtubeSettings": { "paidPromotion": true, "aiDisclosure": true }, // 선택: 유료 프로모션·AI 콘텐츠 공개 설정 기록 (Ep.05·06부터)
  "duration": "0:58",                 // 표시용 길이 (모르면 null)
  "durationSec": 58,
  "corner": "am-numbers",             // meta.corners 의 key
  "dj": "여름",                        // 진행 DJ
  "category": "nhis",                 // meta.categories 의 key (all/shorts 제외)
  "subcategory": "nhis-retire",       // meta.subcategories 의 key
  "tags": ["건강보험료", "임의계속가입", …],     // 검색용 태그
  "summary": "카드·모달에 보여 줄 2~4문장 요약",
  "keyNumbers": [                      // 모달 ‘핵심 숫자’ 카드
    { "label": "재직 중 본인 부담", "value": "월 122,022원", "note": "건강 107,850 + 장기요양 14,172" }
  ],
  "points": ["오늘 챙길 포인트 1", "…"],      // 모달 번호 목록
  "notes": ["조건·주의 문장", "…"],          // 모달 ‘조건 · 주의’ 회색 박스
  "sources": [                         // 1차 출처 (텍스트만! URL 금지)
    { "org": "국민건강보험공단", "doc": "「임의계속가입자 가입안내」", "detail": "2026년 기준 요건…" }
  ],
  "sponsor": {                         // 광고·제작지원 (없으면 null)
    "name": "MyFC",
    "label": "광고·제작지원: MyFC(더리치랩)",
    "url": "https://myfc.co.kr",
    "domain": "myfc.co.kr",
    "logo": "assets/sponsors/myfc.png"
  },
  "youtubeUrl": "https://www.youtube.com/watch?v=qe7W0qoU4oc",
  "shortsUrl": "https://youtube.com/shorts/qe7W0qoU4oc",
  "thumb": "assets/thumbs/ep04.jpg",   // 16:9 썸네일 경로 (1280×720)
  "disclosure": [                      // 모달 하단 고지 박스
    "이 영상은 제도 설명이며 투자·보험 가입 권유가 아닙니다.",
    "실제 보험료와 자격은 소득·재산·가구 상황에 따라 개인별로 다릅니다."
  ],
  "production": "더리치랩 주식회사 (The Rich Lab Corp.) · AI 음성 아나운서 · 일러스트 캐릭터"
}
```

### 4-3. 현재 수록 에피소드 (2026-12-25 기준)

| 회차 | 상태 | videoId | 주제 | 카테고리 / 세부 | 광고 | 공개 시각(KST) |
| --- | --- | --- | --- | --- | --- | --- |
| Ep.01 | `published` | `8l3fuXGgFJI` | 국민연금 보험료 9.5%→10% (2027년) | 연금 / 보험료 | — | 2026-12-24 |
| Ep.02 | `published` | `HQav6gvTgxc` | 국민연금 20년 → 월 약 69만 원 | 연금 / 수령액 계산 | — | 2026-12-25 12:00:58 |
| Ep.03 | `published` | `CrUfTKwrEmU` | 조기수령 30% 감액 vs 연기 36% 가산 | 연금 / 조기수령·연기 | — | 2026-12-25 13:06:23 |
| Ep.04 | `published` | `qe7W0qoU4oc` | 퇴직 후 건보료 36개월 295만 원 | 건보료 / 퇴직 후 건보료 | MyFC | 2026-12-25 14:07:13 |
| Ep.05 | `scheduled` | `CBY1fYp9Khg` | 연금저축·IRP 900만 원, 최대 148.5만 원 | 세금 / 연금계좌 세액공제 | MyFC | 2026-12-28 08:00 **예약** |
| Ep.06 | `scheduled` | `VohRvPnJCUM` | ISA 일반형 29만 7,000원 vs 예금 77만 원 | 세금 / ISA·비과세 | MyFC | 2026-12-29 08:00 **예약 확정** |

- Ep.05·Ep.06은 모두 `status: "scheduled"`(예약 발행)로 수록되어 있고, `publishedAt`·`scheduledAt`에 예약 공개 시각(`2026-12-28 08:00`, `2026-12-29 08:00` KST)이 들어 있습니다. **공개 여부는 날짜가 아니라 `status`로 판정**하므로, 공개 시각이 지나면 `status`만 `"published"`로 바꿔 주세요(4번 절 참고).
- Ep.06 예약 설정: 영상 ID `VohRvPnJCUM` 확정 · `유료 프로모션 포함: ON` · `AI 사용: 예` → `youtubeSettings`에 기록(`Ep.05`는 `paidPromotion: true`, `aiDisclosure: false`).

---

## 5. 새 에피소드(Ep.07+) 추가 방법

1. **썸네일 준비** — `assets/thumbs/ep07.jpg` (16:9, 1280×720, JPG)
   - 공개된 영상은 YouTube 썸네일 `https://i.ytimg.com/vi/{VIDEO_ID}/maxresdefault.jpg`를 내려받아 쓰면 됩니다.
   - 공개 전(예약) 영상은 `render/epNN-thumb-preview.jpg`(1080×1920 세로)를 16:9로 합성해 사용합니다(이 저장소의 `ep05.jpg`, `ep06.jpg`가 같은 방식).
2. **`data/episodes.json`의 `episodes` 배열 맨 뒤에** 위 4-2 스키마대로 새 객체를 추가합니다.
   - 새 카테고리·세부 카테고리·코너가 필요하면 `meta.subcategories` / `meta.corners`에 먼저 `{ key, category, label }` 항목을 추가하세요.
   - 세부 탭은 **그 카테고리에 에피소드가 있는 항목만** 자동으로 나타납니다.
3. **예약 발행일 때** — `"status": "scheduled"`, `"publishedAt"`·`"scheduledAt"` 모두 `"2026-12-29T08:00:00+09:00"`처럼 예약 공개 시각을 넣습니다.
   - 예약 영상은 히어로(최신 방송)와 공개 목록에서 제외되고, 별도 **‘공개 예정’** 블록에 금색 배지와 함께 표시됩니다. 모달의 YouTube 버튼도 숨기고 공개 예정 시각만 보여 줍니다.
4. **공개된 뒤** —
   - `"status": "published"`로 바꾸고, `"publishedAt"`을 실제 공개 시각으로 확정(`"scheduledAt": null`)합니다. `"videoId"`·`"youtubeUrl"`·`"shortsUrl"`이 실제 값인지 확인합니다.
   - 저장하면 첫 화면 히어로가 새 에피소드로 바뀝니다(정렬은 `publishedAt` 내림차순).
5. **검증** — 로컬 서버로 열어 (a) 첫 화면 히어로·카드, (b) 해당 카테고리 탭 → 세부 탭, (c) 검색어로 새 에피소드 검색, (d) 모달 열기·고지·출처 표시를 확인합니다.

### 예약 목록 관리 체크

- 예약 공개 시각이 지났는데도 사이트에 ‘공개 예정’으로 남아 있으면 위 4번처럼 `status`를 `published`로 바꿔 주세요. (사이트는 날짜가 지나도 자동 전환하지 않습니다 — JSON의 `status`가 기준입니다.)
- 예약 영상의 썸네일은 공개 전에는 `i.ytimg.com`에서 404가 나므로 **반드시 로컬 `assets/thumbs/` 파일**을 지정하세요.

---

## 6. 반드시 지킬 규칙 (콘텐츠·링크)

- **대표자 실명 0건** — 운영 표기는 `더리치랩(주)` / `더리치랩 주식회사 (The Rich Lab Corp.)`만 사용합니다.
- **투자·보험 가입 권유 표현 0건** — 종목·상품 추천, 수익률·원금 보장, “가입하세요” 류 표현 금지. 모든 영상에 필수 고지(“이 영상은 제도 설명이며 투자·보험 가입 권유가 아닙니다.”)를 넣습니다.
- **외부 클릭 URL 원칙** — 사이트에 넣을 수 있는 링크는 다음뿐입니다.
  1. YouTube 자체 영상·채널 링크 (`https://www.youtube.com/watch?v=…`, `https://www.youtube.com/@100ukbooja`, `https://youtube.com/shorts/…`)
  2. 광고 표기와 함께 쓰는 `https://myfc.co.kr` (Ep.04부터 해당 영상 `sponsor`에만)
  3. 정책 페이지 `privacy.html`, 문의 메일 `mailto:100ukbooja@gmail.com`
  - **1차 출처는 URL 없이 기관명·문서명·기준일 텍스트로만** 표기합니다(`sources[].org/doc/detail`).
- **광고 표시** — MyFC 광고가 포함된 영상은 `sponsor` 객체를 넣어 카드의 `광고 · MyFC` 칩, 히어로·모달 상단 배지, 모달 하단 `광고·제작지원: MyFC(더리치랩)` 표기가 자동으로 붙게 합니다.

---

## 7. UI 동작 요약 (검증 기준)

- **상단 검색바** — 제목·요약·태그·핵심 숫자·포인트·조건·출처(기관/문서/상세)·코너명·DJ·광고 표기를 실시간 AND 검색 (여러 단어는 공백으로 구분).
- **1줄 상위 탭** — `전체 / 연금 / 건보료 / 세금 / 쇼츠`.
- **1줄 세부 탭** — 상위 탭을 선택했을 때만 표시. **첫 화면(`전체`)에서는 숨김.**
- **히어로** — `전체` 탭 + 검색어 없음일 때만, 공개된 에피소드 중 최신 1편. `바로 보기`(YouTube 새 창) + `요약 보기`(모달). 공개 예정 영상은 히어로에 올라오지 않습니다.
- **카드 목록** — 16:9 썸네일 카드. 예약 영상은 별도 ‘공개 예정’ 블록에 금색 `공개 예정` 배지로 표시.
- **모달** — 카드/`요약 보기` 클릭 시 열림. 핵심 숫자, 요약, 오늘 챙길 포인트, 조건·주의, 1차 출처(기관명·문서명·기준일), 고지 문구, 광고 표기, YouTube 링크. `ESC`·배경 클릭·`×`·`닫기`로 닫힘. 열린 모달은 URL 해시(`#ep04`)로도 공유 가능.
- **개인정보처리방침** — `privacy.html` (푸터 링크).

---

## 8. 갱신 이력

| 날짜 | 내용 |
| --- | --- |
| 2026-12-25 | 최초 제작 — Ep.01~04 공개, Ep.05·Ep.06 예약(공개 예정) 상태로 수록. 로컬 검증(데스크톱 1440px·모바일 390px) 완료. |
