# 외국환업무 대면평가 문제풀이 앱

한국금융연수원 「외국환업무」 대면평가(종합) 대비 학습 웹앱입니다.
**Vite + React + TypeScript** 로 만든 실제 빌드·배포 가능한 프로젝트입니다.

- 문항: 기출 60 · 정오형(O/X) 57 · 선다형 258 = **총 315문** (계산형 20·기출변형 27 포함, 1·2·3권 목차 전 챕터 매핑)
- 기능: **예상기출 모의고사**(정오 10+선다 30·실전 동일·매번 완전 랜덤·1·2·3권 균등·생산/포괄 1문 보장·계산문제 숫자/해설 매회 자동 생성) · **시험지 PDF**(문제지+답안지+해설지 분리 인쇄/저장) · 빠른시작 · 필터 · 즉시 채점+해설 · 문제은행 · 오답노트 · 통계
- 진도·오답은 브라우저(localStorage)에 저장 — 서버 불필요
- 모바일/아이폰 사파리 최적화, PWA(홈 화면에 추가 시 전체화면)

## 기술 스택
- [Vite 5](https://vitejs.dev/) (빌드 도구)
- [React 18](https://react.dev/) + TypeScript
- 외부 UI 라이브러리 없음 (순수 CSS)

## 폴더 구조
```
oekuk-exam-quiz/
├── index.html                # Vite 진입점 (#root, PWA/폰트 메타)
├── vite.config.ts
├── tsconfig.json
├── package.json
├── public/
│   ├── icon.svg              # 앱 아이콘(外)
│   └── manifest.webmanifest  # PWA 매니페스트
└── src/
    ├── main.tsx              # React 렌더 진입
    ├── App.tsx               # 화면 라우팅 + 상단바 + 하단 네비
    ├── index.css             # 디자인 토큰/전체 스타일
    ├── types.ts              # Question 등 타입 정의
    ├── data/
    │   ├── questions.json    # 문제 324문 (편집은 여기서)
    │   └── questions.ts      # 타입 입힌 export + 메타 집계
    ├── lib/
    │   ├── quiz.ts           # 필터/출제/채점 로직
    │   └── storage.ts        # localStorage 래퍼(폴백 포함)
    └── components/
        ├── Home.tsx          # 리모컨형 첫 화면
        ├── Setup.tsx         # 직접 고르기(필터)
        ├── Quiz.tsx          # 문제 풀이
        ├── Result.tsx        # 결과/점수
        ├── Bank.tsx          # 문제은행(정답 reveal 게이팅)
        ├── Stats.tsx         # 통계/오답노트
        └── shared.tsx        # 배지·하단 네비 공용
```

## 로컬 실행
```bash
npm install      # 최초 1회 의존성 설치
npm run dev      # 개발 서버 → http://localhost:5173 (Local/Network 링크 표시)
npm run build    # 프로덕션 빌드 → dist/ 생성
npm run preview  # 빌드 결과 미리보기
npm run typecheck # 타입 검사(선택)
```

## 배포 (GitHub → Vercel)
1. 이 폴더를 Git 저장소로 올립니다.
   ```bash
   git init && git add . && git commit -m "init"
   git branch -M main
   git remote add origin <내 저장소 URL>
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) → **Add New → Project → 저장소 Import**.
3. Vercel이 **Vite를 자동 인식**합니다. 따로 설정할 것 없음
   - Build Command: `npm run build` (자동)
   - Output Directory: `dist` (자동)
4. **Deploy** 클릭 → 배포 완료. 이후 `git push` 할 때마다 자동 재배포됩니다.

> 별도 `vercel.json` 이 필요 없습니다. (프레임워크 자동 감지)

## 문제 데이터 수정
`src/data/questions.json` 의 배열을 편집하면 됩니다. 형식:
```jsonc
// 선다형
{ "id": "q1", "area": "1|2|3", "type": "mc", "src": "기출|예상",
  "q": "질문", "opts": ["①","②","③","④"], "ans": 0, "exp": "해설", "tag": "기출변형(선택)" }
// 정오형
{ "id": "q2", "area": "...", "type": "ox", "src": "...",
  "q": "문장", "ans": true, "exp": "해설" }
```
저장 후 `npm run dev` 로 즉시 확인, `npm run build` 로 배포본 생성.

## 출처
실제 기출(1·2·3차)과 교재 「외국환업무」 1~3권 주요내용, 목차, 그리고 외국환거래규정·무역금융 규정·INCOTERMS 2020 등을 검증해 제작했습니다. 세부 조문·수치는 교재 원문 대조를 권장합니다.
