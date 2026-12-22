# Strands Skills - React UI

현대적인 React 기반 UI로 구현된 Strands Skills 에이전트 인터페이스입니다.

## 설치 및 실행

### 사전 요구사항

- Node.js 18+
- npm 또는 yarn
- Python 3.9+ (백엔드)

### 프론트엔드 설치

```bash
cd application/web
npm install
```

### 프론트엔드 개발 서버 실행

```bash
npm run dev
```

앱이 http://localhost:5173에서 실행됩니다.

### 백엔드 설치

프로젝트 루트에서:

```bash
# Python 의존성 설치
pip install -r requirements.txt
```

### 백엔드 실행

```bash
# 애플리케이션 디렉토리에서 FastAPI 서버 실행
cd application
uvicorn api:app --reload --port 8000
```

API 서버가 http://localhost:8000에서 실행됩니다.

## 프로덕션 빌드

```bash
npm run build
```

이 명령은 `dist/` 디렉토리에 최적화된 빌드를 생성합니다.

## 프로젝트 구조

```
web/
├── src/
│   ├── components/        # React 컴포넌트
│   │   ├── Sidebar.tsx
│   │   ├── ChatContainer.tsx
│   │   ├── ChatInput.tsx
│   │   ├── MessageList.tsx
│   │   ├── ModelSelector.tsx
│   │   ├── ModeSelector.tsx
│   │   ├── SkillConfig.tsx
│   │   ├── ToolConfig.tsx
│   │   └── FileUploader.tsx
│   ├── hooks/             # Custom React 훅
│   │   ├── useChat.ts
│   │   └── useConfig.ts
│   ├── services/          # API 클라이언트 및 서비스
│   │   └── api.ts
│   ├── styles/            # CSS 스타일
│   │   └── App.css
│   ├── types.ts           # TypeScript 타입 정의
│   ├── App.tsx            # 메인 App 컴포넌트
│   ├── main.tsx           # 앱 진입점
│   └── vite-env.d.ts      # Vite 타입 정의
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## 주요 기능

### 대화 모드
- **일상적인 대화**: 대화이력을 바탕으로 일상대화
- **RAG**: Bedrock Knowledge Base를 이용한 정보 검색
- **Agent**: Strands Agent SDK를 활용한 에이전트
- **이미지 분석**: 멀티모달을 이용한 이미지 분석

### 도구 설정
- **Skills**: 사용 가능한 Skills 선택
- **MCP Tools**: 다양한 MCP 도구 선택
- **Strands Tools**: Strands 내장 도구 선택

### 모델 선택
- Claude, OpenAI, AWS Nova 등 약 30개 모델 지원

### 추가 기능
- 파일 업로드 (문서, 이미지)
- 클립보드 붙여넣기 (이미지)
- Markdown 렌더링
- 대화 초기화

## API 엔드포인트

### 설정
- `GET /api/config` - 초기 설정 로드
- `GET /api/skills` - 사용 가능한 Skills
- `GET /api/mcp-tools` - MCP 도구 목록

### 채팅
- `POST /api/chat` - 메시지 전송 (스트리밍)

### 파일
- `POST /api/file/upload` - 파일 업로드
- `POST /api/file/summarize` - 파일 요약
- `POST /api/image/analyze` - 이미지 분석

### 설정 저장
- `POST /api/settings/model` - 모델 설정 저장
- `POST /api/settings/tools` - 도구 설정 저장

### 헬스 체크
- `GET /api/health` - 서버 상태 확인

## 개발 가이드

### 새로운 컴포넌트 추가

1. `src/components/` 디렉토리에 `.tsx` 파일 생성
2. React 컴포넌트 작성
3. 필요한 props 타입 정의 (types.ts 참조)
4. App.tsx에서 import 및 사용

### API 호출 추가

1. `src/services/api.ts`에서 ApiClient 클래스에 메서드 추가
2. 필요시 `src/types.ts`에 요청/응답 타입 정의
3. 컴포넌트에서 `api` 객체를 통해 호출

### 스타일 커스터마이징

- `src/styles/App.css`에서 CSS 변수 수정
- 다크 모드는 자동으로 `prefers-color-scheme` 감지

## 트러블슈팅

### CORS 에러
- 백엔드 CORS 설정 확인
- `vite.config.ts`의 프록시 설정 확인

### 파일 업로드 실패
- S3 연결 설정 확인
- 파일 크기 제한 확인

### 메시지 스트리밍 미작동
- 백엔드 스트리밍 응답 확인
- 브라우저 콘솔에서 네트워크 탭 확인

## 성능 최적화

- React 19 최신 버전 사용
- Code splitting 및 lazy loading 지원
- 마크다운 렌더링 최적화
- 이미지 최적화

## 라이선스

기존 strands-skills 프로젝트의 라이선스를 따릅니다.

## 참고

- langgraph-skills React 아키텍처 참고
- Vite + React + TypeScript 최신 베스트 프랙티스 적용
