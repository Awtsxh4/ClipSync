
import React from 'react';
import { ClipboardItem, ItemType } from '../types';

interface DetailPanelProps {
  item: ClipboardItem | null;
  onUpdate: (updatedItem: ClipboardItem) => void;
  onDelete: (id: string) => void;
  onClose?: () => void;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({ item, onDelete, onClose }) => {
  if (!item) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 p-12 text-center bg-transparent">
        <div className="w-24 h-24 bg-slate-200/50 dark:bg-slate-800/50 rounded-[2.5rem] flex items-center justify-center mb-8">
          <svg className="w-12 h-12 opacity-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        </div>
        <p className="text-lg font-bold tracking-tight">Select an entry to view details</p>
      </div>
    );
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(item.content);
  };

  return (
    <div className="h-full flex flex-col p-8 sm:p-10 overflow-y-auto bg-transparent">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Insight</h2>
        </div>
        <div className="flex gap-2.5">
          <button 
            onClick={copyToClipboard}
            className="p-3 text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-all bg-white dark:bg-slate-800 rounded-[1.2rem] ios-shadow border border-slate-100 dark:border-slate-700 active:scale-95"
          >
            <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button 
            onClick={() => onDelete(item.id)}
            className="p-3 text-slate-400 hover:text-red-500 transition-all active:scale-95"
          >
            <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-10">
        <div className="bg-slate-100/50 dark:bg-slate-900/50 rounded-[2rem] p-8 border border-slate-200/50 dark:border-slate-800/50">
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase mb-4 block tracking-[0.25em]">CONTENT DATA</label>
          {item.type === ItemType.TEXT ? (
            <p className="text-slate-800 dark:text-slate-200 text-base font-medium whitespace-pre-wrap leading-[1.7] selection:bg-blue-200 dark:selection:bg-blue-500/30">
              {item.content}
            </p>
          ) : (
            <div className="relative group overflow-hidden rounded-2xl">
              <img src={item.content} className="w-full h-auto transition-transform group-hover:scale-105 duration-1000" alt="Preview" />
            </div>
          )}
        </div>

        {item.metadata?.aiSummary && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-700">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase mb-4 block tracking-[0.25em]">AI ABSTRACT</label>
            <p className="text-slate-600 dark:text-slate-400 text-base italic font-semibold leading-relaxed tracking-tight">
              {item.metadata.aiSummary}
            </p>
          </div>
        )}

        <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.25em]">METADATA</label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl ios-shadow border border-slate-50 dark:border-slate-800">
              <div className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Source</div>
              <div className="text-xs font-bold dark:text-white">{item.deviceName}</div>
            </div>
            <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl ios-shadow border border-slate-50 dark:border-slate-800">
              <div className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Captured</div>
              <div className="text-xs font-bold dark:text-white">{new Date(item.timestamp).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
