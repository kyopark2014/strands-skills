import React from "react";

interface ModelSelectorProps {
  models: string[];
  currentModel: string;
  onModelChange: (model: string) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  models,
  currentModel,
  onModelChange,
}) => {
  return (
    <div className="model-selector">
      <h3>🖊️ 사용 모델을 선택하세요</h3>
      <select
        value={currentModel}
        onChange={(e) => onModelChange(e.target.value)}
        className="model-select"
      >
        {models.map((model) => (
          <option key={model} value={model}>
            {model}
          </option>
        ))}
      </select>
      <div className="success-message">💚 Connected to {currentModel}</div>
    </div>
  );
};
