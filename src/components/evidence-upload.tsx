"use client";

import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { EvidenceFileDoc } from "@/lib/convex-types";
import { Paperclip, X, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EvidenceUploadProps {
  userId: Id<"users">;
  auditId: Id<"audits">;
  questionId: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EvidenceUpload({ userId, auditId, questionId }: EvidenceUploadProps) {
  const files = useQuery(api.evidence.getByQuestion, { auditId, questionId }) as EvidenceFileDoc[] | undefined;
  const generateUrl = useMutation(api.evidence.generateUploadUrl);
  const saveFile = useMutation(api.evidence.saveFile);
  const removeFile = useMutation(api.evidence.remove);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadUrl = await generateUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();

      await saveFile({
        userId,
        auditId,
        questionId,
        storageId,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      });
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif"
          onChange={handleUpload}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="text-xs"
        >
          {uploading ? (
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
          ) : (
            <Paperclip className="mr-1 h-3 w-3" />
          )}
          {uploading ? "Uploading..." : "Attach Evidence"}
        </Button>
      </div>
      {files && files.length > 0 && (
        <div className="space-y-1">
          {files.map((f) => (
            <div
              key={f._id}
              className="flex items-center gap-2 rounded bg-muted/50 px-2 py-1 text-xs"
            >
              <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />
              {f.url ? (
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 truncate text-blue-600 hover:underline"
                >
                  {f.fileName}
                </a>
              ) : (
                <span className="flex-1 truncate">{f.fileName}</span>
              )}
              <span className="shrink-0 text-muted-foreground">
                {formatFileSize(f.fileSize)}
              </span>
              <button
                onClick={() => removeFile({ fileId: f._id as any })}
                className="shrink-0 text-muted-foreground hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
