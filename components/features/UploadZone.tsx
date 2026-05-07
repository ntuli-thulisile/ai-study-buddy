'use client';

import React, { useState, useRef } from 'react';
import { Upload, File, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onUploadSuccess?: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onUploadSuccess }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<{message: string, code?: string} | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError(null);
      setSuccess(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError({ message: data.error || 'Upload failed', code: data.code });
        return;
      }

      setSuccess(true);
      setFile(null);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err: any) {
      setError({ message: err.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-12 transition-all cursor-pointer flex flex-col items-center justify-center space-y-4",
          isDragging ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary hover:bg-gray-50",
          success && "border-secondary bg-secondary/5",
          error?.code === 'LIMIT_REACHED' && "border-accent bg-accent/5"
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          accept=".pdf,.docx,.txt,.pptx,image/*"
        />
        
        {success ? (
          <CheckCircle className="h-12 w-12 text-secondary animate-in zoom-in duration-300" />
        ) : error?.code === 'LIMIT_REACHED' ? (
          <div className="p-3 bg-accent/20 rounded-full">
            <X className="h-8 w-8 text-accent" />
          </div>
        ) : (
          <Upload className={cn("h-12 w-12 text-text-muted", isDragging && "text-primary")} />
        )}
        
        <div className="text-center">
          <p className="text-lg font-medium text-text-primary">
            {file ? file.name : (success ? "Upload Complete!" : error?.code === 'LIMIT_REACHED' ? "Upload Limit Reached" : "Drag & drop or click to upload")}
          </p>
          <p className="text-sm text-text-muted mt-1">
            {error?.code === 'LIMIT_REACHED' ? "Please upgrade to Premium for unlimited uploads." : "Support for PDF, DOCX, TXT, PPTX (Max 25MB)"}
          </p>
        </div>

        {file && !uploading && !error?.code && (
          <div className="flex items-center space-x-2 bg-white px-3 py-1 rounded-full border shadow-sm">
            <File className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Ready to upload</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
              className="p-1 hover:bg-gray-100 rounded-full"
            >
              <X className="h-4 w-4 text-text-muted" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className={cn(
          "p-4 rounded-lg flex items-center justify-between",
          error.code === 'LIMIT_REACHED' ? "bg-accent/10 border border-accent/20" : "bg-error/10 border border-error/20"
        )}>
          <p className={cn("text-sm font-medium", error.code === 'LIMIT_REACHED' ? "text-text-primary" : "text-error")}>
            {error.message}
          </p>
          {error.code === 'LIMIT_REACHED' && (
            <Button variant="secondary" onClick={(e) => { e.stopPropagation(); window.location.href = '/premium' }} className="h-8 py-0 px-3 text-xs">
              Upgrade
            </Button>
          )}
        </div>
      )}

      {file && !error?.code && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleUpload();
          }}
          className="w-full"
          isLoading={uploading}
        >
          Upload Material
        </Button>
      )}
    </div>
  );
};
