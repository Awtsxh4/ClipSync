
import React from 'react';
import { ClipboardItem, ItemType, DeviceType } from '../types';

interface ClipboardCardProps {
  item: ClipboardItem;
  isSelected: boolean;
  onSelect: (item: ClipboardItem) => void;
}

export const ClipboardCard: React.FC<ClipboardCardProps> = ({ item, isSelected, onSelect }) => {
  const isText = item.type === ItemType.TEXT;
  const timeString = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const getDeviceIcon = () => {
    switch (item.device) {
      case DeviceType.MOBILE:
        return (
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="5" y="2" width="14" height="20" rx="2.5" strokeWidth="2.5" />
            <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="3" />
          </svg>
        );
      case DeviceType.DESKTOP:
        return (
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="2" y="3" width="20" height="14" rx="2.5" strokeWidth="2.5" />
            <path d="M8 21h8M12 17v4" strokeWidth="2.5" />
          </svg>
        );
      default:
        return (
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" strokeWidth="2.5" />
            <circle cx="12" cy="12" r="3" strokeWidth="2.5" />
          </svg>
        );
    }
  };

  return (
    <div 
      onClick={() => onSelect(item)}
      className={`relative p-6 rounded-[2rem] transition-all cursor-pointer ios-active ios-shadow group border border-transparent
        ${isSelected ? 'bg-white dark:bg-slate-800 ring-2 ring-blue-500 shadow-blue-500/10' : 'bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-700/80'}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2.5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em]">
          {getDeviceIcon()}
          <span>{item.deviceName}</span>
          <span className="opacity-30">•</span>
          <span>{timeString}</span>
        </div>
        {isSelected && (
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse" />
        )}
      </div>

      <div className="overflow-hidden min-h-[80px]">
        {isText ? (
          <p className="text-slate-800 dark:text-slate-200 text-[14px] line-clamp-4 leading-[1.6] font-semibold tracking-tight">
            {item.content}
          </p>
        ) : (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
            <img 
              src={item.content} 
              alt="Clipboard content" 
              className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700"
            />
          </div>
        )}
      </div>

      {item.metadata?.aiTags && item.metadata.aiTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-5">
          {item.metadata.aiTags.slice(0, 3).map((tag, i) => (
            <span key={i} className="px-3 py-1 bg-slate-100/80 dark:bg-slate-700/40 text-slate-500 dark:text-slate-400 text-[9px] rounded-[0.6rem] font-black uppercase tracking-widest">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
