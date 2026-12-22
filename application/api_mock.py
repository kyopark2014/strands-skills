"""
모의 API 서버 - 테스트용
실제 chat.py, strands_agent.py 없이도 프론트엔드를 테스트할 수 있습니다.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
from typing import AsyncGenerator

app = FastAPI(title="Strands Skills Mock API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 모의 데이터
MOCK_SKILLS = ["web_search", "code_interpreter", "file_processing", "data_analysis"]
MOCK_MCP_TOOLS = ["use_aws", "knowledge_base", "tavily", "code_interpreter"]
MOCK_MODELS = [
    "Claude 5.6 Opus",
    "Claude 5.6 Sonnet",
    "Claude 5.5 Opus",
    "Claude Fable 5",
    "OpenAI GPT 6.3 Astra",
    "Nova Premier",
]


@app.get("/api/health")
async def health_check():
    """헬스 체크"""
    return {"status": "ok", "mode": "mock"}


@app.get("/api/config")
async def get_config():
    """초기 설정"""
    return {
        "models": MOCK_MODELS,
        "currentModel": "Claude 5.6 Opus",
        "defaultMode": "Agent",
        "skills": MOCK_SKILLS,
        "mcp_tools": MOCK_MCP_TOOLS,
        "strands_tools": ["current_time", "file_read", "file_write"],
        "debugMode": False,
    }


@app.get("/api/skills")
async def get_skills():
    """사용 가능한 Skills"""
    return {"skills": MOCK_SKILLS}


@app.get("/api/mcp-tools")
async def get_mcp_tools():
    """MCP 도구 목록"""
    return {"tools": MOCK_MCP_TOOLS}


@app.post("/api/settings/model")
async def save_model(data: dict):
    """모델 설정 저장"""
    model = data.get("model")
    if not model:
        raise HTTPException(status_code=400, detail="Model name required")
    return {"success": True, "model": model}


@app.post("/api/settings/tools")
async def save_tools(data: dict):
    """도구 설정 저장"""
    return {"success": True}


async def generate_mock_response(message: str, mode: str) -> AsyncGenerator[str, None]:
    """모의 응답 생성"""
    # 모드별 응답 생성
    responses = {
        "일상적인 대화": f"일상 대화 모드 응답: '{message}'에 대해 아는 정보를 공유하겠습니다.",
        "RAG": f"RAG 검색 결과: '{message}'와 관련된 문서에서 발견된 정보입니다.",
        "Agent": f"Agent가 처리 중입니다. 질문: '{message}'\n\n# 처리 단계\n1. 도구 선택\n2. 실행\n3. 결과 분석\n4. 최종 답변 생성",
        "이미지 분석": f"이미지 분석: '{message}'에 대한 시각적 분석입니다.",
    }

    response_text = responses.get(mode, f"응답: {message}")

    # 스트리밍 시뮬레이션 (한 글자씩 천천히)
    for char in response_text:
        yield char
        await asyncio.sleep(0.01)  # 10ms 지연


@app.post("/api/chat")
async def send_chat_message(data: dict):
    """채팅 메시지 처리"""
    message = data.get("message", "")
    mode = data.get("mode", "일상적인 대화")

    if not message:
        raise HTTPException(status_code=400, detail="Message is required")

    return StreamingResponse(
        generate_mock_response(message, mode),
        media_type="text/event-stream",
    )


@app.post("/api/file/upload")
async def upload_file(file: UploadFile = File(...)):
    """파일 업로드"""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    contents = await file.read()
    return {
        "url": f"https://example.com/files/{file.filename}",
        "name": file.filename,
        "size": len(contents),
    }


@app.post("/api/file/summarize")
async def summarize_file(data: dict):
    """파일 요약"""
    file_name = data.get("fileName", "")
    if not file_name:
        raise HTTPException(status_code=400, detail="fileName is required")

    return {
        "summary": f"# {file_name} 요약\n\n파일 '{file_name}'의 주요 내용을 요약하면:\n\n- 첫 번째 주요 포인트\n- 두 번째 주요 포인트\n- 세 번째 주요 포인트\n\n이 문서는 약 10,000단어로 구성되어 있습니다."
    }


@app.post("/api/image/analyze")
async def analyze_image(data: dict):
    """이미지 분석"""
    prompt = data.get("prompt", "")
    if not data.get("imageData"):
        raise HTTPException(status_code=400, detail="imageData is required")

    return {
        "response": f"# 이미지 분석 결과\n\n프롬프트: '{prompt}'\n\n이 이미지에서 발견된 주요 요소:\n1. 사물 인식\n2. 텍스트 인식\n3. 장면 분석\n4. 객체 위치 파악\n\n분석 신뢰도: 95%"
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
