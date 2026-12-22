import React, { useState } from "react";

interface ToolConfigProps {
  mcpTools: string[];
  strandsTools: string[];
  selectedMcpTools: string[];
  selectedStrandsTools: string[];
  onMcpToolsChange: (tools: string[]) => void;
  onStrandsToolsChange: (tools: string[]) => void;
}

export const ToolConfig: React.FC<ToolConfigProps> = ({
  mcpTools,
  strandsTools,
  selectedMcpTools,
  selectedStrandsTools,
  onMcpToolsChange,
  onStrandsToolsChange,
}) => {
  const [expandedMcp, setExpandedMcp] = useState(false);
  const [expandedStrands, setExpandedStrands] = useState(false);

  const handleMcpToolChange = (tool: string, checked: boolean) => {
    if (checked) {
      onMcpToolsChange([...selectedMcpTools, tool]);
    } else {
      onMcpToolsChange(selectedMcpTools.filter((t) => t !== tool));
    }
  };

  const handleStrandsToolChange = (tool: string, checked: boolean) => {
    if (checked) {
      onStrandsToolsChange([...selectedStrandsTools, tool]);
    } else {
      onStrandsToolsChange(selectedStrandsTools.filter((t) => t !== tool));
    }
  };

  return (
    <div className="tool-config">
      {/* MCP Tools */}
      <div className="tool-section">
        <h3>⚙️ MCP Config</h3>
        <div
          className="expander"
          onClick={() => setExpandedMcp(!expandedMcp)}
        >
          <span className="expander-title">MCP 옵션 선택</span>
          <span className="expander-icon">{expandedMcp ? "▼" : "▶"}</span>
        </div>
        {expandedMcp && (
          <div className="tool-list">
            {mcpTools.map((tool) => (
              <label key={tool} className="tool-item">
                <input
                  type="checkbox"
                  checked={selectedMcpTools.includes(tool)}
                  onChange={(e) => handleMcpToolChange(tool, e.target.checked)}
                />
                <span>{tool}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Strands Tools */}
      <div className="tool-section">
        <h3>⚙️ Strands Tool Config</h3>
        <div
          className="expander"
          onClick={() => setExpandedStrands(!expandedStrands)}
        >
          <span className="expander-title">Strands Tool 옵션 선택</span>
          <span className="expander-icon">
            {expandedStrands ? "▼" : "▶"}
          </span>
        </div>
        {expandedStrands && (
          <div className="tool-list">
            {strandsTools.map((tool) => (
              <label key={tool} className="tool-item">
                <input
                  type="checkbox"
                  checked={selectedStrandsTools.includes(tool)}
                  onChange={(e) =>
                    handleStrandsToolChange(tool, e.target.checked)
                  }
                />
                <span>{tool}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
