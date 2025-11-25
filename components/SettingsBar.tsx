import React from 'react';
import { AppSettings } from '../types';
import { Download, Eraser, RefreshCw, Save } from 'lucide-react';

interface SettingsBarProps {
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  onDownload: () => void;
  onReprocess: () => void;
  hasImages: boolean;
  isProcessing: boolean;
}

const SettingsBar: React.FC<SettingsBarProps> = ({ 
  settings, 
  onUpdateSettings, 
  onDownload, 
  onReprocess,
  hasImages,
  isProcessing 
}) => {
  return (
    <div className="bg-surface border-b border-surfaceHighlight p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm z-10">
        <div className="flex items-center gap-6 flex-1">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mr-4 hidden md:block">
                LoRA Tagger
            </h1>
            
            {/* Trigger Word Group */}
            <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-background p-1.5 rounded-lg border border-surfaceHighlight focus-within:border-primary transition-colors">
                    <div className="flex items-center h-full px-2 border-r border-surfaceHighlight/50">
                        <input 
                            type="checkbox" 
                            id="useTrigger"
                            checked={settings.useTriggerWord} 
                            onChange={(e) => onUpdateSettings({...settings, useTriggerWord: e.target.checked})}
                            className="w-4 h-4 accent-primary cursor-pointer"
                            title="Enable/Disable Trigger Word"
                        />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Trigger Word"
                        value={settings.triggerWord}
                        onChange={(e) => onUpdateSettings({...settings, triggerWord: e.target.value})}
                        className="bg-transparent border-none text-sm focus:ring-0 text-textMain w-48 placeholder-textMuted"
                        disabled={!settings.useTriggerWord}
                        title="Edit the trigger word (default: suzakudry)"
                    />
                </div>
            </div>

            {/* Blacklist Group */}
            <div className="flex-1 max-w-lg hidden lg:block">
                <input 
                    type="text" 
                    placeholder="Blacklist (comma separated)..."
                    value={settings.blacklist}
                    onChange={(e) => onUpdateSettings({...settings, blacklist: e.target.value})}
                    className="w-full bg-background border border-surfaceHighlight rounded-lg px-3 py-2 text-sm focus:border-primary focus:outline-none text-textMuted"
                    title="Tags to automatically remove"
                />
            </div>
            
            {/* Apply Button */}
            <button
                onClick={onReprocess}
                disabled={!hasImages || isProcessing}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surfaceHighlight hover:bg-surfaceHighlight/80 text-textMain text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Apply current settings (Trigger Word & Blacklist) to all loaded images"
            >
                <RefreshCw size={14} className={isProcessing ? "animate-spin" : ""} />
                <span className="hidden sm:inline">Apply to All</span>
            </button>
        </div>

        <div className="flex items-center gap-3">
             <button 
                onClick={onDownload}
                disabled={!hasImages || isProcessing}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all shadow-lg
                    ${!hasImages || isProcessing 
                        ? 'bg-surfaceHighlight text-textMuted cursor-not-allowed' 
                        : 'bg-primary hover:bg-primaryHover text-white hover:scale-105 active:scale-95'
                    }`}
            >
                {isProcessing ? (
                     <span className="animate-pulse">Processing...</span>
                ) : (
                    <>
                        <Download size={18} />
                        Download Dataset
                    </>
                )}
            </button>
        </div>
    </div>
  );
};

export default SettingsBar;