from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import logging
from typing import AsyncGenerator

import chat
import strands_agent
import utils

app = FastAPI(title="Strands Skills API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger = logging.getLogger(__name__)
config = utils.load_config()


@app.get("/api/config")
async def get_config():
    """Get initial application configuration"""
    try:
        skills_info = strands_agent.available_skills()
        skill_names = [s["name"] for s in skills_info]

        return {
            "models": [
                "Claude 5.6 Opus",
                "Claude 5.6 Sonnet",
                "Claude 5.5 Opus",
                "Claude 5.5 Sonnet",
                "Claude 5.0 Sonnet",
                "Claude 5.0 Opus",
                "Claude 4.6 Sonnet",
                "Claude Fable 5",
                "Claude Fable 5.1",
                "Claude 4.7 Opus",
                "Claude 4.6 Opus",
                "Claude 4.5 Haiku",
                "Claude 4.5 Sonnet",
                "Claude 4.5 Opus",
                "OpenAI GPT 5.4",
                "OpenAI GPT 5.5",
                "OpenAI GPT 6.3 Astra",
                "OpenAI GPT 6.2 Astra",
                "OpenAI GPT 6.2 Sol",
                "OpenAI GPT 6 Astra",
                "OpenAI GPT 6.1 Sol",
                "OpenAI GPT 6 Sol",
                "OpenAI GPT 6 Luna",
                "OpenAI GPT 5.6 Sol",
                "OpenAI GPT 5.6 Terra",
                "OpenAI GPT 5.6 Luna",
                "OpenAI OSS 120B",
                "OpenAI OSS 20B",
                "Amazon Ergo",
                "Nova 2 Lite",
                "Nova Premier",
                "Nova Pro",
                "Nova Lite",
                "Nova Micro",
            ],
            "currentModel": config.get("currentModel", "Claude 5.6 Opus"),
            "defaultMode": config.get("defaultMode", "Agent"),
            "skills": skill_names,
            "mcp_tools": [
                "use_aws",
                "knowledge base",
                "aws_documentation",
                "tavily",
                "trade_info",
                "code interpreter",
                "web_fetch",
                "websearch",
                "drawio",
                "text_extraction",
                "slack",
                "notion",
                "gog",
                "korea_weather",
                "obsidian",
                "AWS Sentral (Employee)",
                "AWS Outlook (Employee)",
            ],
            "strands_tools": ["current_time", "file_read", "file_write", "http_request"],
            "debugMode": False,
        }
    except Exception as e:
        logger.error(f"Failed to get config: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/skills")
async def get_skills():
    """Get available skills"""
    try:
        skills = strands_agent.available_skills()
        return {"skills": [s["name"] for s in skills]}
    except Exception as e:
        logger.error(f"Failed to get skills: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/mcp-tools")
async def get_mcp_tools():
    """Get available MCP tools"""
    try:
        return {
            "tools": [
                "use_aws",
                "knowledge base",
                "aws_documentation",
                "tavily",
                "trade_info",
                "code interpreter",
                "web_fetch",
                "websearch",
                "drawio",
                "text_extraction",
                "slack",
                "notion",
                "gog",
                "korea_weather",
                "obsidian",
                "AWS Sentral (Employee)",
                "AWS Outlook (Employee)",
            ]
        }
    except Exception as e:
        logger.error(f"Failed to get MCP tools: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/settings/model")
async def save_model(model: dict):
    """Save selected model"""
    try:
        config["currentModel"] = model.get("model", "Claude 5.6 Opus")
        with open(utils.config_path, "w", encoding="utf-8") as f:
            json.dump(config, f, ensure_ascii=False, indent=4)

        chat.update(config["currentModel"], "Disable", "Disable")
        return {"success": True}
    except Exception as e:
        logger.error(f"Failed to save model: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/settings/tools")
async def save_tools(tools: dict):
    """Save selected tools"""
    try:
        config["selectedSkills"] = tools.get("skills", [])
        config["selectedMcpTools"] = tools.get("mcp_servers", [])
        config["selectedStrandsTools"] = tools.get("strands_tools", [])

        with open(utils.config_path, "w", encoding="utf-8") as f:
            json.dump(config, f, ensure_ascii=False, indent=4)

        return {"success": True}
    except Exception as e:
        logger.error(f"Failed to save tools: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def generate_chat_response(
    message: str,
    mode: str,
    model: str,
    skills: list,
    mcp_servers: list,
    strands_tools: list,
    debug_mode: bool,
) -> AsyncGenerator[str, None]:
    """Generate chat response based on mode"""
    try:
        if mode == "일상적인 대화":
            stream = chat.general_conversation(message, None)
            for chunk in stream:
                yield chunk
                await asyncio.sleep(0)  # Allow other tasks to run

        elif mode == "RAG":
            response = chat.run_rag_with_knowledge_base(message, None)
            yield response

        elif mode == "Agent":
            chat.update(model, "Disable", "Enable" if debug_mode else "Disable")
            response, image_urls = await asyncio.to_thread(
                strands_agent.run_strands_agent,
                message,
                strands_tools,
                mcp_servers,
                skills,
                None,
            )
            yield response

        elif mode == "이미지 분석":
            yield "이미지 분석은 파일 업로드가 필요합니다."

        else:
            yield f"Unknown mode: {mode}"

    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        yield f"Error: {str(e)}"


@app.post("/api/chat")
async def send_chat_message(request: dict):
    """Send chat message and get streaming response"""
    try:
        message = request.get("message", "")
        mode = request.get("mode", "일상적인 대화")
        model = request.get("model", "Claude 5.6 Opus")
        skills = request.get("skills", [])
        mcp_servers = request.get("mcp_servers", [])
        strands_tools = request.get("strands_tools", [])
        debug_mode = request.get("debugMode", False)

        if not message:
            raise HTTPException(status_code=400, detail="Message is required")

        # Save chat history
        chat.update(model, "Disable", "Enable" if debug_mode else "Disable")

        return StreamingResponse(
            generate_chat_response(
                message,
                mode,
                model,
                skills,
                mcp_servers,
                strands_tools,
                debug_mode,
            ),
            media_type="text/event-stream",
        )
    except Exception as e:
        logger.error(f"Failed to send chat message: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/file/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a file"""
    try:
        if not file.filename:
            raise HTTPException(status_code=400, detail="Filename is required")

        contents = await file.read()
        file_url = chat.upload_to_s3(contents, file.filename)

        return {
            "url": file_url,
            "name": file.filename,
            "size": len(contents),
        }
    except Exception as e:
        logger.error(f"Failed to upload file: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/file/summarize")
async def summarize_file(request: dict):
    """Summarize uploaded file"""
    try:
        file_url = request.get("fileUrl", "")
        file_name = request.get("fileName", "")
        mode = request.get("mode", "RAG")

        if not file_url or not file_name:
            raise HTTPException(status_code=400, detail="fileUrl and fileName required")

        # Assuming chat module has a summarize function
        # This is a placeholder - adjust based on your actual chat.py implementation
        summary = await asyncio.to_thread(
            chat.get_summary_of_uploaded_file,
            file_name,
            None,
        )

        return {"summary": summary}
    except Exception as e:
        logger.error(f"Failed to summarize file: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/image/analyze")
async def analyze_image(request: dict):
    """Analyze image"""
    try:
        image_data = request.get("imageData", "")
        prompt = request.get("prompt", "")

        if not image_data:
            raise HTTPException(status_code=400, detail="imageData is required")

        # Decode base64 and analyze
        import base64
        image_bytes = base64.b64decode(image_data.split(",")[1] if "," in image_data else image_data)

        response = chat.summarize_image(image_bytes, prompt, None)

        return {"response": response}
    except Exception as e:
        logger.error(f"Failed to analyze image: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
