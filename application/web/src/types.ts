export type ChatMode = "일상적인 대화" | "RAG" | "Agent" | "이미지 분석";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  images?: string[];
  timestamp: number;
}

export interface AppConfig {
  models: string[];
  currentModel: string;
  defaultMode: ChatMode;
  debugMode: boolean;
  skills: SkillInfo[];
  mcp_tools: string[];
  strands_tools: string[];
}

export interface SkillInfo {
  name: string;
  description: string;
}

export interface ChatRequest {
  message: string;
  mode: ChatMode;
  model: string;
  skills: string[];
  mcp_servers: string[];
  strands_tools: string[];
  debugMode: boolean;
  files?: string[];
}

export interface ChatResponse {
  response: string;
  images?: string[];
  error?: string;
}

export interface FileUploadResponse {
  url: string;
  name: string;
  size: number;
}

export interface SummarizeFileRequest {
  fileUrl: string;
  fileName: string;
  mode: ChatMode;
}

export interface SummarizeFileResponse {
  summary: string;
  error?: string;
}
