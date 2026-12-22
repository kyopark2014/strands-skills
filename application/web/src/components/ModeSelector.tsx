import React from "react";
import type { ChatMode } from "../types";

interface ModeSelectorProps {
  modes: ChatMode[];
  currentMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const modeDescriptions: Record<ChatMode, string> = {
  "일상적인 대화":
    "대화이력을 바탕으로 챗봇과 일상의 대화를 편안히 즐길수 있습니다.",
  RAG: "Bedrock Knowledge Base를 이용해 구현한 RAG로 필요한 정보를 검색합니다.",
  Agent: "Strands Agent SDK를 활용한 Agent를 이용합니다.",
  "이미지 분석": "이미지를 선택하여 멀티모달을 이용하여 분석합니다.",
};

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  modes,
  currentMode,
  onModeChange,
}) => {
  return (
    <div className="mode-selector">
      <h3>🐱 대화 형태</h3>
      <div className="mode-options">
        {modes.map((mode) => (
          <label key={mode} className="mode-option">
            <input
              type="radio"
              name="mode"
              value={mode}
              checked={currentMode === mode}
              onChange={() => onModeChange(mode)}
            />
            <span>{mode}</span>
          </label>
        ))}
      </div>
      <div className="mode-description">
        {modeDescriptions[currentMode]}
      </div>
    </div>
  );
};
