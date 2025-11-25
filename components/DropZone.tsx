import React, { useCallback } from 'react';
import { UploadCloud } from 'lucide-react';

interface DropZoneProps {
  onFilesDropped: (files: File[]) => void;
}

const DropZone: React.FC<DropZoneProps> = ({ onFilesDropped }) => {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Cast Array.from result to File[] to ensure 'f' has correct type in filter
    const droppedFiles = (Array.from(e.dataTransfer.files) as File[]).filter(f => f.type === 'image/png');
    if (droppedFiles.length > 0) {
      onFilesDropped(droppedFiles);
    }
  }, [onFilesDropped]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Cast Array.from result to File[] to ensure 'f' has correct type in filter
      const selectedFiles = (Array.from(e.target.files) as File[]).filter(f => f.type === 'image/png');
      if (selectedFiles.length > 0) {
        onFilesDropped(selectedFiles);
      }
    }
  }, [onFilesDropped]);

  return (
    <div 
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); }}
      className="border-2 border-dashed border-surfaceHighlight rounded-xl p-8 flex flex-col items-center justify-center text-textMuted hover:border-primary hover:bg-surfaceHighlight/20 transition-all cursor-pointer group"
    >
      <input 
        type="file" 
        multiple 
        accept="image/png" 
        className="hidden" 
        id="file-upload"
        onChange={handleFileInput}
      />
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer w-full h-full">
        <UploadCloud className="w-12 h-12 mb-4 group-hover:text-primary transition-colors" />
        <p className="text-lg font-medium text-textMain">Drag & Drop PNGs here</p>
        <p className="text-sm mt-2">or click to browse files</p>
        <p className="text-xs mt-4 text-textMuted">Only .png files with SD parameters supported</p>
      </label>
    </div>
  );
};

export default DropZone;