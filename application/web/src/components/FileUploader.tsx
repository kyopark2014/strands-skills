import React, { useRef, useState } from "react";

interface FileUploaderProps {
  mode: string;
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const ALLOWED_TYPES: Record<string, string[]> = {
  "이미지 분석": ["image/png", "image/jpeg"],
  RAG: [
    "application/pdf",
    "text/plain",
    "text/x-python",
    "text/markdown",
    "text/csv",
    "application/json",
  ],
  Agent: [
    "application/pdf",
    "text/plain",
    "text/x-python",
    "text/markdown",
    "text/csv",
    "application/json",
  ],
};

export const FileUploader: React.FC<FileUploaderProps> = ({
  mode,
  onFileSelect,
  disabled,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ALLOWED_TYPES[mode] || [];
    if (!allowedTypes.includes(file.type)) {
      alert(
        `이 모드에서는 지원하지 않는 파일 형식입니다. 허용된 형식: ${allowedTypes.join(", ")}`
      );
      return;
    }

    if (mode === "이미지 분석") {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    onFileSelect(file);
  };

  const handlePaste = async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === "file" && items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setPreview(event.target?.result as string);
          };
          reader.readAsDataURL(file);
          onFileSelect(file);
        }
        break;
      }
    }
  };

  React.useEffect(() => {
    if (mode === "이미지 분석") {
      document.addEventListener(
        "paste",
        handlePaste as unknown as EventListener
      );
      return () => {
        document.removeEventListener(
          "paste",
          handlePaste as unknown as EventListener
        );
      };
    }
  }, [mode]);

  return (
    <div className="file-uploader">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        disabled={disabled}
        style={{ display: "none" }}
        accept={ALLOWED_TYPES[mode]?.join(",") || "*"}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="file-upload-btn"
      >
        📎 파일 선택
      </button>
      {mode === "이미지 분석" && (
        <div className="paste-hint">또는 Ctrl+V로 클립보드에서 붙여넣기</div>
      )}
      {preview && mode === "이미지 분석" && (
        <div className="file-preview">
          <img src={preview} alt="Preview" className="preview-image" />
        </div>
      )}
    </div>
  );
};
