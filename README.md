# TIL Bot

git commit / diff 기반으로 Today I Learned 문서를 자동 생성하여 Obsidian Vault에 저장하는 자동화 도구입니다.

AI가 오늘 작업한 commit 흐름과 코드 변경사항을 분석하여 기술 회고를 markdown 형태로 생성합니다.

---

## Features

- 오늘 작업한 commit 자동 수집
- git diff 기반 기술 회고 생성
- OpenAI API 기반 TIL 작성
- Obsidian Vault 자동 저장
- YAML frontmatter 태그 자동 생성
- 토큰 절약 로직 적용
- 중요 파일만 선택 분석
- 불필요한 build/image 파일 자동 제외

---

## Tech Stack

- Node.js
- TypeScript
- OpenAI API
- simple-git
- Obsidian

---

## 사전 요구사항

- Node.js 18+
- pnpm (또는 npm)
- OpenAI API Key
- Git 저장소 (분석 대상 프로젝트)
- Obsidian Vault (TIL 저장 경로)

---

## 설치

```bash
pnpm install
```

---

## 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 아래 변수를 설정합니다.

```env
OPENAI_API_KEY=your-openai-api-key
PROJECT_PATH=D:/path/to/your-project
OBSIDIAN_PATH=D:/Obsidian/TIL
```

| 변수             | 설명                                                                            |
| ---------------- | ------------------------------------------------------------------------------- |
| `OPENAI_API_KEY` | OpenAI API 키. [OpenAI Platform](https://platform.openai.com/api-keys)에서 발급 |
| `PROJECT_PATH`   | commit / diff를 수집할 **대상 프로젝트**의 절대 경로                            |
| `OBSIDIAN_PATH`  | TIL 마크다운을 저장할 **Obsidian Vault** 루트 경로                              |

### 경로 작성 팁

- Windows에서는 슬래시(`/`) 사용을 권장합니다.  
  예: `D:/Project/my-app`
- `PROJECT_PATH`는 Git 저장소 루트를 가리켜야 합니다.
- `OBSIDIAN_PATH` 아래에 `YYYY/MM/YYYY-MM-DD.md` 형태로 저장됩니다.

> `.env`는 `.gitignore`에 포함되어 Git에 커밋되지 않습니다. API Key는 절대 공유하거나 커밋하지 마세요.

---

## 사용 방법

1. **대상 프로젝트**에서 오늘 작업한 commit을 push합니다.

```bash
cd D:/path/to/your-project
git add .
git commit -m "작업 내용"
```

2. TIL 생성 스크립트를 실행합니다.

```bash
pnpm til
```

3. 성공 시 Obsidian Vault에 TIL 파일이 생성됩니다.

```
오늘 작업 내역 수집 중...
AI가 TIL 생성 중...

TIL 저장 완료
D:/Obsidian/TIL/2026/05/2026-05-25.md
```

오늘 commit이 없으면 아래 메시지 후 종료됩니다.

```
오늘 commit이 없습니다.
```

---

## 동작 방식

1. `PROJECT_PATH` 저장소에서 **오늘 00:00 이후** commit 목록을 수집
2. 각 commit의 변경 파일 목록과 diff patch를 분석
3. `prompts/til.txt` 프롬프트와 함께 OpenAI API로 TIL 생성
4. `OBSIDIAN_PATH/YYYY/MM/YYYY-MM-DD.md` 경로에 저장

### 토큰 절약 로직

- `src/`, `app/`, `components/` 등 **중요 경로**의 파일만 diff patch 포함
- lock 파일, build 산출물, 이미지 파일 자동 제외
- 파일별 patch 4,000자, 전체 작업 로그 30,000자로 제한

---

## TIL 문서 형식

생성되는 TIL은 YAML frontmatter와 아래 섹션을 포함합니다.

- 오늘 작업 요약
- 핵심 문제 해결 (문제 / 원인 / 해결 / 배운 점)
- 추가 인사이트

태그는 작업 내용을 기반으로 한국어 kebab-case로 자동 생성됩니다. 상세 규칙은 `prompts/til.txt`를 참고하세요.

---

## Folder Structure

```text
til-bot/
 ├─ scripts/
 │   ├─ generate-till.ts   # 메인 진입점
 │   ├─ get-today-work.ts  # 오늘 commit / diff 수집
 │   └─ save-obsidian.ts  # Obsidian 파일 저장
 ├─ prompts/
 │   └─ til.txt               # TIL 생성 프롬프트
 ├─ .env                      # 환경 변수 (로컬 전용)
 ├─ package.json
 └─ tsconfig.json
```

---

## 주의사항

- **오늘 commit된 내용만** 분석합니다. stage만 되어 있고 commit되지 않은 변경은 포함되지 않습니다.
- 같은 날짜에 다시 실행하면 기존 TIL 파일을 **덮어씁니다**.
- OpenAI API 사용량에 따라 비용이 발생합니다.
