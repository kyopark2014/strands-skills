import React from "react";
import { ModeSelector } from "./ModeSelector";
import { ModelSelector } from "./ModelSelector";
import { SkillConfig } from "./SkillConfig";
import { ToolConfig } from "./ToolConfig";
import type { ChatMode } from "../types";

interface SidebarProps {
  modes: ChatMode[];
  currentMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;

  models: string[];
  currentModel: string;
  onModelChange: (model: string) => void;

  availableSkills: string[];
  selectedSkills: string[];
  onSkillsChange: (skills: string[]) => void;

  mcpTools: string[];
  strandsTools: string[];
  selectedMcpTools: string[];
  selectedStrandsTools: string[];
  onMcpToolsChange: (tools: string[]) => void;
  onStrandsToolsChange: (tools: string[]) => void;

  debugMode: boolean;
  onDebugModeChange: (debugMode: boolean) => void;

  onClearChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  modes,
  currentMode,
  onModeChange,
  models,
  currentModel,
  onModelChange,
  availableSkills,
  selectedSkills,
  onSkillsChange,
  mcpTools,
  strandsTools,
  selectedMcpTools,
  selectedStrandsTools,
  onMcpToolsChange,
  onStrandsToolsChange,
  debugMode,
  onDebugModeChange,
  onClearChat,
}) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>🔮 Menu</h1>
        <p>
          Strands Agent SDK와 Agent Skills를 이용하여 효과적인 Agent를
          구현합니다.{" "}
          <a href="https://github.com/kyopark2014/strands-skills">
            Github 참조
          </a>
        </p>
      </div>

      <div className="sidebar-content">
        <ModeSelector
          modes={modes}
          currentMode={currentMode}
          onModeChange={onModeChange}
        />

        {(currentMode === "Agent" || currentMode === "RAG") && (
          <>
            <SkillConfig
              availableSkills={availableSkills}
              selectedSkills={selectedSkills}
              onSkillsChange={onSkillsChange}
            />
            <ToolConfig
              mcpTools={mcpTools}
              strandsTools={strandsTools}
              selectedMcpTools={selectedMcpTools}
              selectedStrandsTools={selectedStrandsTools}
              onMcpToolsChange={onMcpToolsChange}
              onStrandsToolsChange={onStrandsToolsChange}
            />
          </>
        )}

        <ModelSelector
          models={models}
          currentModel={currentModel}
          onModelChange={onModelChange}
        />

        <div className="debug-section">
          <h3>🐛 Debug Mode</h3>
          <label className="debug-toggle">
            <input
              type="checkbox"
              checked={debugMode}
              onChange={(e) => onDebugModeChange(e.target.checked)}
            />
            <span>Debug Mode {debugMode ? "켜짐" : "꺼짐"}</span>
          </label>
        </div>

        <button onClick={onClearChat} className="clear-button">
          🗑️ 대화 초기화
        </button>
      </div>
    </aside>
  );
};
