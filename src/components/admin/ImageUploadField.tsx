import React, { useState, useRef } from 'react';
import { uploadImage } from '../../services/catalogApi';
import { Upload, X, CheckCircle, AlertCircle, Loader2, Image as ImageIcon } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: 'banners' | 'products' | 'categories';
  isCircular?: boolean;
  aspectRatioLabel?: string;
  helpText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder = 'products',
  isCircular = false,
  aspectRatioLabel,
  helpText
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;
    setError(null);
    setIsUploading(true);
    setProgress(0);

    try {
      setProgress(30);
      const url = await uploadImage(file);
      setProgress(100);
      onChange(url);
    } catch (err: any) {
      console.error('Upload Error:', err);
      // Fallback: If Storage bucket is not yet created in Firebase console, convert to base64 data URL so user can still test & view
      if (err.message && (err.message.includes('404') || err.message.includes('bucket') || err.code === 'storage/unknown')) {
        console.warn('Storage bucket not yet provisioned. Falling back to local data preview.');
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            onChange(e.target.result as string);
          }
        };
        reader.readAsDataURL(file);
        setError('Storage bucket not initialized on Firebase yet. Image loaded locally for testing.');
      } else {
        setError(err.message || 'Failed to upload image. Please check file and network connection.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-semibold text-stone-700 uppercase tracking-wider">
          {label}
        </label>
        {aspectRatioLabel && (
          <span className="text-[10px] text-[#0D3B4E] font-medium bg-[#F2E9DC] px-2 py-0.5 rounded-md border border-[#C85A3E]/40">
            {aspectRatioLabel}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Preview Container */}
        <div
          className={`relative shrink-0 overflow-hidden bg-[#E6D7C3] border border-[#C85A3E]/60 shadow-2xs ${
            isCircular
              ? 'w-20 h-20 rounded-full'
              : 'w-24 h-24 rounded-2xl'
          } flex items-center justify-center`}
        >
          {value ? (
            <>
              <img
                src={value}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute top-1 right-1 p-1 bg-[#5A6B44]/90 hover:bg-rose-900 text-white rounded-full transition-colors"
                title="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-8 h-8 text-stone-300" />
          )}

          {isUploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-2xs flex flex-col items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin text-[#C85A3E]" />
              <span className="text-[9px] font-bold mt-1">{progress}%</span>
            </div>
          )}
        </div>

        {/* Upload & Drag Drop Dropzone */}
        <div className="flex-1 w-full space-y-2">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`p-3.5 border-2 border-dashed rounded-xl cursor-pointer text-center transition-all ${
              dragActive
                ? 'border-[#C85A3E] bg-[#F2E9DC]'
                : 'border-[#C85A3E]/60 hover:border-[#C85A3E] bg-[#F2E9DC] hover:bg-[#E6D7C3]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-stone-800">
              <Upload className="w-4 h-4 text-[#0D3B4E]" />
              <span>Click to Upload or Drag &amp; Drop Image</span>
            </div>
            <p className="text-[10px] text-stone-500 mt-1">
              Supports JPG, PNG, WebP up to 10MB
            </p>
          </div>

          {/* Advanced / Alternative direct URL input */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase text-stone-400 shrink-0">or URL:</span>
            <input
              type="url"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="flex-1 px-3 py-1.5 bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-lg text-xs text-stone-800 focus:outline-hidden focus:border-[#5A6B44]"
            />
          </div>
        </div>
      </div>

      {helpText && <p className="text-[11px] text-stone-500 italic">{helpText}</p>}

      {error && (
        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-[11px] text-amber-900">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
