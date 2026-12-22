import React, { useState } from "react";

interface SkillConfigProps {
  availableSkills: string[];
  selectedSkills: string[];
  onSkillsChange: (skills: string[]) => void;
}

export const SkillConfig: React.FC<SkillConfigProps> = ({
  availableSkills,
  selectedSkills,
  onSkillsChange,
}) => {
  const [expanded, setExpanded] = useState(false);

  const handleSkillChange = (skill: string, checked: boolean) => {
    if (checked) {
      onSkillsChange([...selectedSkills, skill]);
    } else {
      onSkillsChange(selectedSkills.filter((s) => s !== skill));
    }
  };

  return (
    <div className="skill-config">
      <h3>⚙️ Skill Config</h3>
      <div
        className="expander"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="expander-title">Skill 옵션 선택</span>
        <span className="expander-icon">{expanded ? "▼" : "▶"}</span>
      </div>
      {expanded && (
        <div className="skill-list">
          {availableSkills.map((skill) => (
            <label key={skill} className="skill-item">
              <input
                type="checkbox"
                checked={selectedSkills.includes(skill)}
                onChange={(e) => handleSkillChange(skill, e.target.checked)}
              />
              <span>{skill}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};
