import React, { useState, useEffect, useRef } from 'react';
import { ProcessedImage } from '../types';
import { X, Plus, Copy } from 'lucide-react';

interface TagEditorProps {
  image: ProcessedImage | null;
  onUpdateTags: (id: string, newTags: string[]) => void;
}

const TagEditor: React.FC<TagEditorProps> = ({ image, onUpdateTags }) => {
  const [inputValue, setInputValue] = useState("");
  
  // State for inline editing
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingIndex !== null && editInputRef.current) {
        editInputRef.current.focus();
        // Optional: Select all text when editing starts
        editInputRef.current.select();
    }
  }, [editingIndex]);

  if (!image) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-textMuted">
        <p>Select an image to edit tags</p>
      </div>
    );
  }

  const handleRemoveTag = (indexToRemove: number) => {
    const updated = image.tags.filter((_, i) => i !== indexToRemove);
    onUpdateTags(image.id, updated);
  };

  const handleAddTag = () => {
    const val = inputValue.trim();
    if (val && !image.tags.includes(val)) {
      onUpdateTags(image.id, [...image.tags, val]);
      setInputValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTag();
    }
  };

  // --- Inline Editing Handlers ---

  const startEditing = (index: number, tag: string) => {
      setEditingIndex(index);
      setEditValue(tag);
  };

  const saveEdit = () => {
      if (editingIndex === null) return;
      
      const trimmed = editValue.trim();
      
      if (!trimmed) {
          // Empty tag -> Remove it
          handleRemoveTag(editingIndex);
      } else if (trimmed !== image.tags[editingIndex]) {
          // Check for duplicates
          const isDuplicate = image.tags.some((t, i) => i !== editingIndex && t === trimmed);
          if (!isDuplicate) {
              const newTags = [...image.tags];
              newTags[editingIndex] = trimmed;
              onUpdateTags(image.id, newTags);
          } else {
              // If duplicate, revert (cancel edit)
              // We could show a toast here, but silent revert is safer for now
              console.warn("Duplicate tag prevented");
          }
      }
      setEditingIndex(null);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          saveEdit();
      } else if (e.key === 'Escape') {
          setEditingIndex(null);
      }
  };

  // --- Drag & Drop ---

  const handleDragStart = (e: React.DragEvent, index: number) => {
    // Disable drag if currently editing this item
    if (editingIndex === index) {
        e.preventDefault();
        return;
    }
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData("text/plain"));
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const newTags = [...image.tags];
    const [movedTag] = newTags.splice(sourceIndex, 1);
    newTags.splice(targetIndex, 0, movedTag);
    onUpdateTags(image.id, newTags);
  };

  return (
    <div className="flex flex-col h-full bg-surface rounded-xl border border-surfaceHighlight overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-surfaceHighlight bg-surfaceHighlight/30 flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-lg max-w-[200px] md:max-w-md truncate" title={image.name}>{image.name}</h2>
          <p className="text-xs text-textMuted">Original Prompt found: {image.originalPrompt ? 'Yes' : 'No'}</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => navigator.clipboard.writeText(image.tags.join(', '))}
                className="flex items-center gap-1 text-xs bg-surfaceHighlight hover:bg-primary px-3 py-1.5 rounded text-white transition-colors"
            >
                <Copy size={14} /> Copy All
            </button>
        </div>
      </div>

      {/* Tags Area */}
      <div className="flex-1 p-6 overflow-y-auto">
        {image.tags.length === 0 ? (
            <div className="text-center text-textMuted mt-10 opacity-50">
                No tags generated. Add some below.
            </div>
        ) : (
            <div className="flex flex-wrap gap-2">
            {image.tags.map((tag, index) => (
                <div
                key={`${tag}-${index}`} // Composite key to ensure uniqueness in render map even if data has dups transiently
                draggable={editingIndex !== index}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, index)}
                className={`group flex items-center border border-transparent text-sm px-3 py-1.5 rounded-full transition-all duration-200
                    ${editingIndex === index 
                        ? 'bg-surfaceHighlight ring-2 ring-primary border-primary' 
                        : 'bg-surfaceHighlight hover:border-primary/50 cursor-grab active:cursor-grabbing animate-in fade-in zoom-in'
                    }`}
                >
                {editingIndex === index ? (
                    <input
                        ref={editInputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={handleEditKeyDown}
                        className="bg-transparent border-none outline-none text-white p-0 mr-2 min-w-[30px]"
                        style={{ width: `${Math.max(editValue.length, 2) + 1}ch` }}
                    />
                ) : (
                    <span 
                        className="mr-2 text-gray-200 cursor-text select-none"
                        onDoubleClick={() => startEditing(index, tag)}
                        title="Double click to edit"
                    >
                        {tag}
                    </span>
                )}
                
                <button
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent drag/click interference
                        handleRemoveTag(index);
                    }}
                    className="text-textMuted hover:text-red-400 focus:outline-none"
                    tabIndex={-1}
                >
                    <X size={14} />
                </button>
                </div>
            ))}
            </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-surfaceHighlight/20 border-t border-surfaceHighlight">
        <div className="relative">
            <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a new tag and press Enter..."
            className="w-full bg-background border border-surfaceHighlight rounded-lg pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-primary text-textMain placeholder-textMuted"
            />
            <button 
                onClick={handleAddTag}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-primary rounded-md text-white hover:bg-primaryHover disabled:opacity-50"
                disabled={!inputValue.trim()}
            >
                <Plus size={18} />
            </button>
        </div>
        <p className="text-xs text-textMuted mt-2 text-center">
            Double-click tags to edit • Drag to reorder • Click X to remove
        </p>
      </div>
    </div>
  );
};

export default TagEditor;