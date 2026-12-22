import React from "react";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import type { Message, ChatMode, ChatRequest } from "../types";

interface ChatContainerProps {
  mode: ChatMode;
  model: string;
  messages: Message[];
  skills: string[];
  mcp_servers: string[];
  strands_tools: string[];
  debugMode: boolean;
  isLoading: boolean;
  onSendMessage: (request: ChatRequest) => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  mode,
  model,
  messages,
  skills,
  mcp_servers,
  strands_tools,
  debugMode,
  isLoading,
  onSendMessage,
}) => {
  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>🔮 {mode}</h1>
      </div>
      <MessageList messages={messages} isLoading={isLoading} />
      <ChatInput
        mode={mode}
        model={model}
        skills={skills}
        mcp_servers={mcp_servers}
        strands_tools={strands_tools}
        debugMode={debugMode}
        onSendMessage={onSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};
