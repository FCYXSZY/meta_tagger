export interface ProcessedImage {
  id: string;
  file: File;
  name: string;
  thumbnailUrl: string; // Object URL for display in app
  originalPrompt: string; // Raw extracted prompt
  tags: string[]; // Current active tags
  status: 'pending' | 'loaded' | 'error';
}

export interface AppSettings {
  triggerWord: string;
  useTriggerWord: boolean;
  blacklist: string; // Comma separated string for UI
}

export interface ProcessingStats {
  total: number;
  processed: number;
}
