
export enum ItemType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
}

export enum DeviceType {
  MOBILE = 'MOBILE',
  DESKTOP = 'DESKTOP',
  WEB = 'WEB',
}

export interface ClipboardItem {
  id: string;
  type: ItemType;
  content: string; // Plain text or base64 data URI
  timestamp: number;
  device: DeviceType;
  deviceName: string;
  metadata?: {
    wordCount?: number;
    dimensions?: string;
    aiSummary?: string;
    aiTags?: string[];
  };
}

export interface AIActionResult {
  type: 'summary' | 'tags' | 'translation' | 'ocr' | 'rewrite';
  value: string;
}
