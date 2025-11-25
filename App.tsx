import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import FileSaver from 'file-saver';
import { ProcessedImage, AppSettings } from './types';
import { DEFAULT_BLACKLIST, DEFAULT_TRIGGER_WORD } from './constants';
import { extractPngParameters, extractPositivePrompt } from './services/pngParser';
import { cleanTags } from './services/tagCleaner';
import { generateDatasetZip } from './services/zipGenerator';

import SettingsBar from './components/SettingsBar';
import DropZone from './components/DropZone';
import ImageList from './components/ImageList';
import TagEditor from './components/TagEditor';

const App: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>({
    triggerWord: DEFAULT_TRIGGER_WORD,
    useTriggerWord: true,
    blacklist: DEFAULT_BLACKLIST
  });

  // Handle new file uploads
  const handleFilesDropped = async (files: File[]) => {
    setIsProcessing(true);
    
    const newImages: ProcessedImage[] = [];

    for (const file of files) {
      // Create object URL for thumb
      const thumbnailUrl = URL.createObjectURL(file);
      
      // Parse Metadata
      const rawParams = await extractPngParameters(file);
      const positivePrompt = rawParams ? extractPositivePrompt(rawParams) : "";
      
      // Clean Tags
      const tags = cleanTags(
        positivePrompt, 
        settings.blacklist, 
        settings.triggerWord, 
        settings.useTriggerWord
      );

      newImages.push({
        id: uuidv4(),
        file,
        name: file.name,
        thumbnailUrl,
        originalPrompt: positivePrompt,
        tags,
        status: rawParams ? 'loaded' : 'error' // Error usually means no metadata found, but we still allow editing
      });
    }

    setImages(prev => [...prev, ...newImages]);
    
    // Auto select first if none selected
    if (!selectedId && newImages.length > 0) {
      setSelectedId(newImages[0].id);
    }
    
    setIsProcessing(false);
  };

  const handleUpdateTags = (id: string, newTags: string[]) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, tags: newTags } : img
    ));
  };

  const handleRemoveImage = (id: string) => {
    setImages(prev => {
        const remaining = prev.filter(img => img.id !== id);
        if (selectedId === id) {
            setSelectedId(remaining.length > 0 ? remaining[0].id : null);
        }
        return remaining;
    });
  };

  // Allows user to apply new Trigger Word / Blacklist to all currently loaded images
  const handleReprocess = () => {
    if (images.length === 0) return;
    if (!window.confirm("Reprocess all images? This will reset all tags to the original parsed prompts + current settings. Any manual tag additions/removals will be lost.")) {
        return;
    }

    setIsProcessing(true);
    // Use timeout to allow UI to show processing state
    setTimeout(() => {
        setImages(prev => prev.map(img => {
            // If image had no original metadata, we can't really "reprocess" it accurately 
            // other than perhaps prepending the trigger word if missing.
            // For now, we only clean if we have the source.
            const sourceText = img.originalPrompt || ""; 
            
            const newTags = cleanTags(
                sourceText, 
                settings.blacklist, 
                settings.triggerWord, 
                settings.useTriggerWord
            );
            return { ...img, tags: newTags };
        }));
        setIsProcessing(false);
    }, 50);
  };

  const handleDownload = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);
    try {
        const zipBlob = await generateDatasetZip(images);
        // Handle different export styles of file-saver from CDNs
        const saveAs = (FileSaver as any).saveAs || FileSaver;
        saveAs(zipBlob, `lora_dataset_${new Date().toISOString().slice(0,10)}.zip`);
    } catch (err) {
        console.error("Failed to zip", err);
        alert("Failed to generate ZIP file.");
    } finally {
        setIsProcessing(false);
    }
  };

  const activeImage = images.find(img => img.id === selectedId) || null;

  return (
    <div className="flex flex-col h-screen max-h-screen bg-background text-textMain">
      <SettingsBar 
        settings={settings}
        onUpdateSettings={setSettings}
        onDownload={handleDownload}
        onReprocess={handleReprocess}
        hasImages={images.length > 0}
        isProcessing={isProcessing}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-80 border-r border-surfaceHighlight flex flex-col bg-surface/50">
           <div className="p-4 border-b border-surfaceHighlight">
             <h2 className="text-sm font-semibold text-textMuted uppercase tracking-wider">Images ({images.length})</h2>
           </div>
           
           {images.length === 0 ? (
             <div className="p-4">
               <DropZone onFilesDropped={handleFilesDropped} />
             </div>
           ) : (
             <>
                <ImageList 
                    images={images} 
                    selectedId={selectedId} 
                    onSelect={setSelectedId} 
                    onRemove={handleRemoveImage}
                />
                <div className="p-4 border-t border-surfaceHighlight">
                    <DropZone onFilesDropped={handleFilesDropped} />
                </div>
             </>
           )}
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 md:p-6 bg-background relative">
            {activeImage ? (
                <div className="h-full flex flex-col md:flex-row gap-6">
                    {/* Image Preview Large */}
                    <div className="md:w-1/3 h-[40vh] md:h-full flex flex-col gap-2">
                         <div className="flex-1 bg-black/50 rounded-xl border border-surfaceHighlight flex items-center justify-center p-2 overflow-hidden">
                            <img 
                                src={activeImage.thumbnailUrl} 
                                alt="Preview" 
                                className="max-w-full max-h-full object-contain" 
                            />
                         </div>
                         {/* Original Prompt View (Read-only) */}
                         <div className="h-1/3 bg-surface rounded-xl border border-surfaceHighlight p-3 overflow-y-auto">
                            <p className="text-xs font-bold text-textMuted mb-1">ORIGINAL PROMPT:</p>
                            <p className="text-xs text-textMuted font-mono whitespace-pre-wrap">
                                {activeImage.originalPrompt || "No metadata detected."}
                            </p>
                         </div>
                    </div>
                    
                    {/* Editor */}
                    <div className="flex-1 h-[60vh] md:h-full">
                        <TagEditor image={activeImage} onUpdateTags={handleUpdateTags} />
                    </div>
                </div>
            ) : (
                <div className="h-full flex items-center justify-center text-textMuted opacity-50 flex-col gap-4">
                    <div className="w-24 h-24 border-4 border-surfaceHighlight border-dashed rounded-full flex items-center justify-center">
                        <span className="text-4xl">✨</span>
                    </div>
                    <p className="text-lg">Upload images to begin tagging</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default App;