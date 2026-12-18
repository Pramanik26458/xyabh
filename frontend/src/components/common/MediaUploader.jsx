import React, { useRef, useState } from 'react';
import { UploadCloud, X, FileText, Film, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { mediaApi } from '../../services/mediaApi';

export const MediaUploader = ({ media = [], onMediaChange }) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState({});
  const [uploadError, setUploadError] = useState(null);

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    const fileList = Array.from(files);

    for (const file of fileList) {
      const isVideo = file.type.startsWith('video/');
      const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;

      if (file.size > maxSize) {
        setUploadError(
          `File "${file.name}" exceeds the maximum allowed size of ${isVideo ? '50MB' : '10MB'}.`
        );
        continue;
      }

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      setUploadingFiles((prev) => ({
        ...prev,
        [tempId]: { name: file.name, progress: 0 },
      }));

      try {
        const response = await mediaApi.uploadMedia(file, (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadingFiles((prev) => ({
              ...prev,
              [tempId]: { ...prev[tempId], progress: pct },
            }));
          }
        });

        const asset = response.data?.mediaAsset || response.data;
        if (asset) {
          const newMediaItem = {
            id: asset.id,
            mediaAssetId: asset.id,
            name: asset.originalFilename || file.name,
            type: asset.mediaType?.toLowerCase() || (isVideo ? 'video' : 'image'),
            size: asset.sizeFormatted || `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            url: asset.secureUrl || asset.url,
            secureUrl: asset.secureUrl || asset.url,
          };

          onMediaChange((prev) => [...prev, newMediaItem]);
        }
      } catch (err) {
        console.error('Failed to upload file to Cloudinary:', err);
        setUploadError(
          err.response?.data?.error?.message ||
            err.userMessage ||
            `Failed to upload "${file.name}". Please ensure backend and Cloudinary are reachable.`
        );
      } finally {
        setUploadingFiles((prev) => {
          const updated = { ...prev };
          delete updated[tempId];
          return updated;
        });
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = (id) => {
    onMediaChange(media.filter((item) => (item.id || item.mediaAssetId) !== id));
  };

  const isUploading = Object.keys(uploadingFiles).length > 0;

  return (
    <div className="space-y-3.5">
      {uploadError && (
        <div className="flex items-start gap-2.5 p-3 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">{uploadError}</div>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-rose-500 hover:text-rose-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`border border-dashed rounded-lg p-5 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-900/20'
            : isUploading
            ? 'border-slate-300 dark:border-slate-700 opacity-70 cursor-not-allowed bg-slate-50 dark:bg-navy-900/50'
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 dark:hover:border-slate-600 bg-slate-50/60 dark:bg-navy-900/40'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          disabled={isUploading}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="w-10 h-10 mx-auto rounded-md bg-white dark:bg-navy-850 border border-slate-200/80 dark:border-slate-700 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-2.5 shadow-surface">
          {isUploading ? (
            <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
          ) : (
            <UploadCloud className="w-5 h-5" />
          )}
        </div>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {isUploading ? 'Uploading to Cloudinary CDN...' : 'Click to upload media or drag and drop'}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          PNG, JPG, WebP (max 10MB) · MP4, MOV (max 50MB)
        </p>
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="space-y-2">
          {Object.entries(uploadingFiles).map(([tempId, info]) => (
            <div
              key={tempId}
              className="p-2.5 bg-slate-50 dark:bg-navy-900 rounded-md border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between font-medium">
                <span className="truncate pr-2 text-slate-700 dark:text-slate-200">
                  {info.name}
                </span>
                <span className="text-brand-600 dark:text-brand-400 font-semibold tabular-nums">
                  {info.progress}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all duration-200"
                  style={{ width: `${info.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Previews */}
      {media.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {media.map((item) => {
            const itemId = item.id || item.mediaAssetId;
            const itemUrl = item.secureUrl || item.url;
            return (
              <div
                key={itemId}
                className="group relative bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-surface"
              >
                <div className="relative aspect-video bg-slate-100 dark:bg-navy-950 flex items-center justify-center overflow-hidden">
                  {item.type === 'image' ? (
                    <img
                      src={itemUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : item.type === 'video' ? (
                    <video
                      src={itemUrl}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-slate-400" />
                  )}

                  <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-900/75 text-white flex items-center gap-1">
                    {item.type === 'image' ? (
                      <ImageIcon className="w-3 h-3" />
                    ) : (
                      <Film className="w-3 h-3" />
                    )}
                    <span className="capitalize">{item.type}</span>
                  </div>
                </div>

                <div className="p-2.5 flex items-center justify-between text-xs border-t border-slate-100 dark:border-slate-800">
                  <div className="truncate pr-2">
                    <p
                      className="font-medium text-slate-800 dark:text-slate-200 truncate"
                      title={item.name}
                    >
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">
                      {item.size || 'CDN Asset'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(itemId);
                    }}
                    title="Remove media"
                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
