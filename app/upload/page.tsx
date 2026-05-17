"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [chunkCount, setChunkCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile);
      setStatus("idle");
      setMessage("");
    } else {
      setStatus("error");
      setMessage("Please drop a valid PDF file.");
    }
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        if (selectedFile.type === "application/pdf") {
          setFile(selectedFile);
          setStatus("idle");
          setMessage("");
        } else {
          setStatus("error");
          setMessage("Please select a valid PDF file.");
        }
      }
    },
    [],
  );

  const handleUpload = useCallback(async () => {
    if (!file) return;

    setIsUploading(true);
    setStatus("idle");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setStatus("success");
      setChunkCount(data.chunkCount);
      setMessage(`"${data.fileName}" uploaded successfully!`);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }, [file]);

  const resetForm = useCallback(() => {
    setFile(null);
    setStatus("idle");
    setMessage("");
    setChunkCount(0);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Upload PDF</h1>
          <p className="mt-2 text-zinc-500">
            Upload a PDF to add to your knowledge base
          </p>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
            isDragging
              ? "border-zinc-800 bg-zinc-800/5 dark:border-zinc-200 dark:bg-zinc-200/10"
              : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileSelect}
            className="hidden"
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileText className="h-10 w-10 text-zinc-800 dark:text-zinc-200" />
              <span className="font-medium">{file.name}</span>
              <span className="text-sm text-zinc-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-10 w-10 text-zinc-400 dark:text-zinc-500" />
              <span className="font-medium">
                {isDragging ? "Drop PDF here" : "Drag & drop PDF here"}
              </span>
              <span className="text-sm text-zinc-500">or click to browse</span>
            </div>
          )}
        </div>

        {/* Status messages */}
        {status === "success" && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>
              {message} Processed into {chunkCount} chunks.
            </span>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          {file && status !== "success" && (
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload & Process
                </>
              )}
            </button>
          )}

          {status === "success" && (
            <>
              <button
                onClick={() => router.push("/chat")}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Go to Chat
              </button>
              <button
                onClick={resetForm}
                className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Upload Another
              </button>
            </>
          )}
        </div>

        {status === "idle" && file && (
          <p className="text-center text-xs text-zinc-500">
            Click the button above to process this PDF
          </p>
        )}
      </div>
    </div>
  );
}
