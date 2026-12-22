import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { ChatContainer } from "./components/ChatContainer";
import { useChat } from "./hooks/useChat";
import { useConfig } from "./hooks/useConfig";
import { api } from "./services/api";
import type { ChatMode } from "./types";

const MODES: ChatMode[] = [
  "일상적인 대화",
  "RAG",
  "Agent",
  "이미지 분석",
];

const DEFAULT_MODELS = [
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
];

const DEFAULT_STRANDS_TOOLS = ["current_time", "file_read", "file_write"];

export default function App() {
  const { messages, isLoading, error, sendMessage, clearMessages } = useChat();
  const {
    config,
    configState,
    isLoading: configLoading,
    error: configError,
    updateModel,
    updateMode,
    updateSkills,
    updateMcpServers,
    updateStrandsTools,
    updateDebugMode,
  } = useConfig();

  const [availableSkills, setAvailableSkills] = useState<string[]>([]);
  const [mcpTools, setMcpTools] = useState<string[]>([]);
  const strandsTools = DEFAULT_STRANDS_TOOLS;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [skillsRes, toolsRes] = await Promise.all([
          api.getSkills(),
          api.getMcpTools(),
        ]);
        setAvailableSkills(skillsRes.skills);
        setMcpTools(toolsRes.tools);
      } catch (err) {
        console.error("Failed to load skills and tools:", err);
      }
    };
    loadData();
  }, []);

  if (configLoading) {
    return <div className="loading">설정을 불러오는 중...</div>;
  }

  if (configError) {
    return <div className="error">오류: {configError}</div>;
  }

  return (
    <div className="app">
      <Sidebar
        modes={MODES}
        currentMode={configState.mode}
        onModeChange={updateMode}
        models={config?.models || DEFAULT_MODELS}
        currentModel={configState.model}
        onModelChange={updateModel}
        availableSkills={availableSkills}
        selectedSkills={configState.skills}
        onSkillsChange={updateSkills}
        mcpTools={mcpTools}
        strandsTools={strandsTools}
        selectedMcpTools={configState.mcp_servers}
        selectedStrandsTools={configState.strands_tools}
        onMcpToolsChange={updateMcpServers}
        onStrandsToolsChange={updateStrandsTools}
        debugMode={configState.debugMode}
        onDebugModeChange={updateDebugMode}
        onClearChat={clearMessages}
      />

      <main className="main-content">
        <ChatContainer
          mode={configState.mode}
          model={configState.model}
          messages={messages}
          skills={configState.skills}
          mcp_servers={configState.mcp_servers}
          strands_tools={configState.strands_tools}
          debugMode={configState.debugMode}
          isLoading={isLoading}
          onSendMessage={sendMessage}
        />
      </main>

      {error && (
        <div className="error-notification">
          <p>오류 발생: {error}</p>
        </div>
      )}
    </div>
  );
}
