import type {
  AppConfig,
  ChatRequest,
  ChatResponse,
  FileUploadResponse,
  SummarizeFileRequest,
  SummarizeFileResponse,
} from "../types";

const API_BASE = "/api";

class ApiClient {
  async getConfig(): Promise<AppConfig> {
    const response = await fetch(`${API_BASE}/config`);
    if (!response.ok) throw new Error("Failed to load config");
    return response.json();
  }

  async getSkills(): Promise<{ skills: string[] }> {
    const response = await fetch(`${API_BASE}/skills`);
    if (!response.ok) throw new Error("Failed to load skills");
    return response.json();
  }

  async getMcpTools(): Promise<{ tools: string[] }> {
    const response = await fetch(`${API_BASE}/mcp-tools`);
    if (!response.ok) throw new Error("Failed to load MCP tools");
    return response.json();
  }

  async saveModel(model: string): Promise<{ success: boolean }> {
    const response = await fetch(`${API_BASE}/settings/model`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model }),
    });
    if (!response.ok) throw new Error("Failed to save model");
    return response.json();
  }

  async saveTools(
    skills: string[],
    mcp_servers: string[],
    strands_tools: string[]
  ): Promise<{ success: boolean }> {
    const response = await fetch(`${API_BASE}/settings/tools`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills, mcp_servers, strands_tools }),
    });
    if (!response.ok) throw new Error("Failed to save tools");
    return response.json();
  }

  async *sendMessage(request: ChatRequest): AsyncGenerator<string> {
    const response = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to send message");
    }

    if (!response.body) throw new Error("No response body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        yield decoder.decode(value, { stream: true });
      }
      yield decoder.decode(); // Flush
    } finally {
      reader.releaseLock();
    }
  }

  async uploadFile(file: File): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/file/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Failed to upload file");
    return response.json();
  }

  async summarizeFile(
    request: SummarizeFileRequest
  ): Promise<SummarizeFileResponse> {
    const response = await fetch(`${API_BASE}/file/summarize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to summarize file");
    }

    return response.json();
  }

  async analyzeImage(
    imageData: string,
    prompt: string
  ): Promise<ChatResponse> {
    const response = await fetch(`${API_BASE}/image/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageData, prompt }),
    });

    if (!response.ok) throw new Error("Failed to analyze image");
    return response.json();
  }
}

export const api = new ApiClient();
