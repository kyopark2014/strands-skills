import React, { useState, useRef, useEffect } from "react";
import { FileUploader } from "./FileUploader";
import type { ChatRequest, ChatMode } from "../types";

interface ChatInputProps {
  mode: ChatMode;
  model: string;
  skills: string[];
  mcp_servers: string[];
  strands_tools: string[];
  debugMode: boolean;
  onSendMessage: (request: ChatRequest) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  mode,
  model,
  skills,
  mcp_servers,
  strands_tools,
  debugMode,
  onSendMessage,
  isLoading,
  disabled,
}) => {
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(
        textareaRef.current.scrollHeight,
        150
      ) + "px";
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  const handleSendMessage = () => {
    if (!message.trim() || isLoading || disabled) return;

    const request: ChatRequest = {
      message,
      mode,
      model,
      skills,
      mcp_servers,
      strands_tools,
      debugMode,
      files: selectedFile ? [selectedFile.name] : undefined,
    };

    onSendMessage(request);
    setMessage("");
    setSelectedFile(null);
    adjustTextareaHeight();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleSendMessage();
    }
  };

  return (
    <div className="chat-input">
      <div className="input-toolbar">
        <FileUploader
          mode={mode}
          onFileSelect={setSelectedFile}
          disabled={isLoading || disabled}
        />
        {selectedFile && (
          <div className="selected-file">
            📄 {selectedFile.name}
            <button
              onClick={() => setSelectedFile(null)}
              className="file-remove-btn"
            >
              ✕
            </button>
          </div>
        )}
      </div>
      <div className="input-container">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="메시지를 입력하세요. (Ctrl+Enter로 전송)"
          disabled={isLoading || disabled}
          className="message-input"
        />
        <button
          onClick={handleSendMessage}
          disabled={!message.trim() || isLoading || disabled}
          className="send-button"
        >
          {isLoading ? "⏳ 전송 중..." : "📤 전송"}
        </button>
      </div>
    </div>
  );
};
