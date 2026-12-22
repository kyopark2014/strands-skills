import React, { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "../types";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="greeting">
          <h2>🔮 Strands Skills</h2>
          <p>
            아마존 베드락을 이용하여 주셔서 감사합니다. 편안한 대화를 즐기실수
            있으며, 파일을 업로드하면 요약을 할 수 있습니다.
          </p>
        </div>
      ) : (
        messages.map((message) => (
          <div key={message.id} className={`message message-${message.role}`}>
            <div className="message-avatar">
              {message.role === "user" ? "👤" : "🤖"}
            </div>
            <div className="message-content">
              {message.role === "assistant" ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              ) : (
                <p>{message.content}</p>
              )}
              {message.images && message.images.length > 0 && (
                <div className="message-images">
                  {message.images.map((image, idx) => (
                    <img
                      key={idx}
                      src={image}
                      alt={`Attached image ${idx + 1}`}
                      className="message-image"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      )}
      {isLoading && (
        <div className="message message-assistant thinking">
          <div className="message-avatar">🤖</div>
          <div className="message-content">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};
