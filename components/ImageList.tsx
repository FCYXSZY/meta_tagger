import React from 'react';
import { ProcessedImage } from '../types';
import { Check, AlertCircle } from 'lucide-react';

interface ImageListProps {
  images: ProcessedImage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

const ImageList: React.FC<ImageListProps> = ({ images, selectedId, onSelect, onRemove }) => {
  if (images.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 p-4 h-full overflow-y-auto">
      {images.map((img) => (
        <div 
          key={img.id}
          onClick={() => onSelect(img.id)}
          className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors border ${
            selectedId === img.id 
              ? 'bg-primary/20 border-primary' 
              : 'bg-surface border-transparent hover:bg-surfaceHighlight'
          }`}
        >
          <div className="w-12 h-12 rounded bg-black flex-shrink-0 overflow-hidden relative">
            <img src={img.thumbnailUrl} alt={img.name} className="w-full h-full object-cover" />
            {img.status === 'error' && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-red-500">
                <AlertCircle size={16} />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-textMain" title={img.name}>
              {img.name}
            </p>
            <p className="text-xs text-textMuted flex items-center gap-1">
              {img.tags.length} tags
              {img.tags.length > 0 && <Check size={10} className="text-green-500" />}
            </p>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(img.id); }}
            className="text-textMuted hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};

export default ImageList;