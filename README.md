# 청년 주거·지원금 오늘의 요약 (youth-brief)

매일 오전 자동으로 갱신되는 청년 브리핑 매거진 정적 웹사이트입니다. 빌드 도구 없이 `index.html`이 같은 폴더의 `data.json`을 불러와 렌더링합니다.

- **배포 주소**: https://insa101985-dev.github.io/sokun-s-room/
- **저장소**: https://github.com/insa101985-dev/sokun-s-room (public, GitHub Pages · main 브랜치 루트)

## 폴더 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 매거진 UI(카테고리 필터·마감임박순/최신순·키워드 검색·반응형), SEO 메타·JSON-LD, 광고/제휴 슬롯, `data.json` 렌더링 스크립트 |
| `data.json` | 기사(항목) 데이터. **매일 이 파일만 갱신해 커밋·푸시하면 사이트가 자동 업데이트됩니다.** |
| `robots.txt` | 크롤링 허용 + AdSense 크롤러 허용 + sitemap 위치 |
| `sitemap.xml` | 검색엔진용 사이트맵 (`lastmod`를 갱신일로 바꿔 주세요) |

## 매일 갱신 방법

1. `data.json`의 `meta.updatedAt` / `meta.updatedLabel` / `meta.asOfDate`를 오늘 날짜(KST)로 바꿉니다.
2. `items` 배열에서 끝난 항목은 지우고(또는 `status`를 `"closed"`로), 새 공고·지원금·금융상품을 추가합니다.
3. `sitemap.xml`의 `<lastmod>`도 오늘 날짜로 바꿉니다.
4. 커밋·푸시하면 1~2분 안에 GitHub Pages에 반영됩니다.

```bash
cd sites/youth-brief
python3 -m json.tool data.json > /dev/null && echo "JSON OK"
git add . && git commit -m "data: 2026-12-20 갱신" && git push
```

### 항목(item) 스키마

```json
{
  "id": "고유-영문-id",
  "category": "housing | support | finance",
  "kind": "청년안심주택 | 월세 지원 | 파킹통장 ... (카드 상단 작은 배지)",
  "title": "제목",
  "subtitle": "부제(핵심 조건 한 줄)",
  "org": "주관 기관",
  "location": "지역·위치 (선택)",
  "summary": "2~3문장 요약",
  "status": "open | upcoming | always | closed",
  "statusLabel": "접수 중 | 접수 예정 | 연중 접수 중 | 상시 ...",
  "applyStart": "2026-12-21T10:00:00+09:00 또는 null",
  "applyEnd": "2026-12-21T16:00:00+09:00 또는 null",
  "applyPeriod": "화면에 표시할 신청 기간 문구",
  "postedAt": "2026-12-17T10:00:00+09:00 (최신순 정렬 기준)",
  "postedLabel": "공고 2026-12-17",
  "facts": [{ "label": "위치", "value": "..." }],
  "note": "참고·유의사항 (선택)",
  "links": [
    { "label": "청약 신청", "url": "https://...", "kind": "apply" },
    { "label": "공식 공고문", "url": "https://...", "kind": "official" }
  ],
  "tags": ["아차산역", "광진구"]
}
```

- `applyEnd`가 있으면 브라우저에서 자동으로 **D-day 배지**가 계산되고, `status`가 `open`/`upcoming`이어도 마감 시각이 지나면 자동으로 `마감`으로 표시됩니다.
- `open`이면서 마감 3일 이내인 항목과 3일 안에 시작하는 `upcoming` 항목은 상단 **"⏰ 이번 주 마감·접수 임박"** 박스에 자동으로 모입니다.
- `마감임박순`: 접수 중(마감 빠른 순) → 접수 예정(시작 빠른 순) → 상시 → 날짜 미정 → 마감.
- `최신순`: `postedAt` 내림차순.

## 광고(AdSense)·제휴 배너 넣는 곳

`index.html` 안에 주석으로 표시된 3개 슬롯이 있습니다.

| 슬롯 | 위치 | 찾는 법 |
| --- | --- | --- |
| A · 상단 리더보드 | masthead 아래 | `data-ad-slot="top-leaderboard"` (`<!-- [광고 슬롯 A] ... -->`) |
| B · 인피드 | 카드 6장 뒤 자동 삽입 | JS의 `infeedAdHTML()` 함수 안 (`[광고 슬롯 B]`) |
| C · 제휴 배너 | 목록 하단 | `data-ad-slot="affiliate-bottom"` (`[광고 슬롯 C · 제휴 마케팅]`) |

AdSense 승인 후:
1. `<head>`의 `[광고 슬롯 안내]` 주석 블록을 해제하고 `ca-pub-XXXXXXXXXXXXXXXX`를 본인 게시자 ID로 바꿉니다.
2. A·B 슬롯의 `<aside>`/placeholder 내용을 AdSense에서 발급받은 `<ins class="adsbygoogle" ...>` 코드로 교체합니다.
3. 제휴 배너는 C 슬롯에 넣고 링크에 `rel="sponsored nofollow"`와 `AD/제휴` 표기를 유지합니다.
4. AdSense에서 `ads.txt`를 요구하면 저장소 루트에 `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` 내용의 `ads.txt`를 추가하세요.

## 로컬 미리보기

```bash
cd sites/youth-brief
python3 -m http.server 8000   # http://localhost:8000
```

`file://`로 직접 열면 브라우저 보안 정책 때문에 `fetch(data.json)`이 막히므로 반드시 로컬 서버로 확인하세요.

## 데이터 출처·주의

- 서울시 청년안심주택(`soco.seoul.go.kr`), LH 청약플러스(`apply.lh.or.kr`), 국세청, 금융위원회·서민금융진흥원, 보건복지부·복지로, 서울주거포털, HUG 안심전세포털, 국토교통부 K-패스, 금융감독원 금융상품통합비교공시 기준으로 정리했습니다.
- 금리·일정·자격은 바뀔 수 있으므로 신청·가입 전 각 기관 공식 공고문과 약관을 확인하세요.
