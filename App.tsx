
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ClipboardItem, ItemType, DeviceType } from './types';
import { ClipboardCard } from './components/ClipboardCard';
import { DetailPanel } from './components/DetailPanel';
import { analyzeClipboardItem } from './services/geminiService';

const App: React.FC = () => {
  const [items, setItems] = useState<ClipboardItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [newTextValue, setNewTextValue] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Handle Theme Changes
  useEffect(() => {
    const root = window.document.documentElement;
    const metaTheme = document.getElementById('theme-meta');
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      if (metaTheme) metaTheme.setAttribute('content', '#1C1C1E');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      if (metaTheme) metaTheme.setAttribute('content', '#F2F2F7');
    }
  }, [isDarkMode]);

  // Load Data
  useEffect(() => {
    const saved = localStorage.getItem('syncboard_data');
    if (saved) {
      setItems(JSON.parse(saved));
    } else {
      const initialItems: ClipboardItem[] = [
        {
          id: '1',
          type: ItemType.TEXT,
          content: 'https://apple.com/ios/human-interface-guidelines',
          timestamp: Date.now() - 3600000,
          device: DeviceType.MOBILE,
          deviceName: 'iPhone 15 Pro',
          metadata: { aiTags: ['Design', 'Apple', 'Web'] }
        },
        {
          id: '2',
          type: ItemType.TEXT,
          content: 'Team Meeting tomorrow at 10 AM. We need to discuss the new branding guidelines and the roadmap for Q4. Please ensure all stakeholders are invited to the session.',
          timestamp: Date.now() - 7200000,
          device: DeviceType.DESKTOP,
          deviceName: 'Studio Display Mac',
          metadata: { 
            aiSummary: 'Discusses Q4 roadmap and branding guidelines at 10 AM.',
            aiTags: ['Work', 'Meeting', 'Planning'] 
          }
        }
      ];
      setItems(initialItems);
      localStorage.setItem('syncboard_data', JSON.stringify(initialItems));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('syncboard_data', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (isTextModalOpen && textAreaRef.current) {
      textAreaRef.current.focus();
    }
  }, [isTextModalOpen]);

  const addItem = useCallback(async (content: string, type: ItemType) => {
    if (!content.trim()) return;
    
    const newItem: ClipboardItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content,
      timestamp: Date.now(),
      device: DeviceType.WEB,
      deviceName: 'This Browser',
      metadata: { aiTags: ['Analyzing...'] }
    };

    setItems(prev => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setIsTextModalOpen(false);
    setNewTextValue('');

    const analysis = await analyzeClipboardItem(newItem);
    setItems(prev => prev.map(item => 
      item.id === newItem.id 
        ? { ...item, metadata: { ...item.metadata, aiSummary: analysis.summary, aiTags: analysis.tags } }
        : item
    ));
  }, []);

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const filteredItems = items.filter(item => 
    item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.metadata?.aiTags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedItem = items.find(i => i.id === selectedId) || null;

  return (
    <div className="flex h-screen bg-ios-bg dark:bg-ios-darkBg overflow-hidden transition-colors duration-500">
      {/* Text Entry Modal */}
      {isTextModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsTextModalOpen(false)} />
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black tracking-tight mb-6 dark:text-white">New Text Note</h3>
            <textarea
              ref={textAreaRef}
              value={newTextValue}
              onChange={(e) => setNewTextValue(e.target.value)}
              placeholder="Paste or type something here..."
              className="w-full h-48 bg-slate-100 dark:bg-slate-800 rounded-2xl p-4 text-base font-medium text-slate-800 dark:text-slate-200 border-none outline-none ring-0 focus:ring-2 focus:ring-blue-500/20 resize-none mb-6 transition-all"
            />
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setIsTextModalOpen(false)}
                className="px-6 py-3 rounded-2xl text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => addItem(newTextValue, ItemType.TEXT)}
                disabled={!newTextValue.trim()}
                className="px-8 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl text-sm font-black text-white shadow-xl shadow-blue-500/20 transition-all active:scale-95"
              >
                Sync Note
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col h-full min-w-0">
        <header className="h-20 px-8 flex items-center justify-between glass z-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-500 rounded-[0.9rem] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <h1 className="text-xl font-black tracking-tighter hidden sm:block dark:text-white">SYNCBOARD</h1>
          </div>

          <div className="flex-1 max-w-lg mx-8">
            <div className="relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 group-focus-within:text-blue-500 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8" strokeWidth="2.4" />
                  <path d="M21 21l-4.35-4.35" strokeWidth="2.4" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Search your library..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-200/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 py-3 pl-12 pr-4 rounded-[1.2rem] text-sm font-semibold tracking-tight transition-all border-none outline-none ring-0 focus:ring-2 focus:ring-blue-500/10 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-200/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-all ios-active"
            >
              {isDarkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" strokeWidth="2.2" strokeLinecap="round" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" strokeWidth="2.2" strokeLinecap="round" /></svg>
              )}
            </button>
            <button 
              onClick={handleManualSync}
              className={`hidden md:flex h-10 items-center gap-2 px-5 bg-white dark:bg-slate-800 rounded-2xl text-[11px] font-black uppercase tracking-widest ios-shadow ios-active transition-all ${isSyncing ? 'text-blue-500' : 'text-slate-500 dark:text-slate-400'}`}
            >
              <svg className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {isSyncing ? 'Syncing' : 'Sync'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-black tracking-tighter dark:text-white">Clipboard</h2>
              <div className="flex gap-3">
                <input
                  type="file"
                  id="image-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => addItem(reader.result as string, ItemType.IMAGE);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <label 
                  htmlFor="image-upload"
                  className="px-6 py-3 bg-white dark:bg-slate-800 rounded-[1.2rem] text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300 ios-shadow ios-active cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Add Image
                </label>
                <button 
                  onClick={() => setIsTextModalOpen(true)}
                  className="px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-[1.2rem] text-[11px] font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/20 ios-active"
                >
                  New Note
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {filteredItems.map(item => (
                <ClipboardCard 
                  key={item.id} 
                  item={item} 
                  isSelected={selectedId === item.id}
                  onSelect={(item) => setSelectedId(item.id)}
                />
              ))}
              {filteredItems.length === 0 && (
                <div className="col-span-full py-32 text-center">
                  <div className="text-slate-200 dark:text-slate-800 mb-8">
                    <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="1" />
                    </svg>
                  </div>
                  <p className="text-lg text-slate-400 dark:text-slate-600 font-bold tracking-tight">Your sync board is currently empty</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <aside className={`fixed lg:relative inset-y-0 right-0 w-full sm:w-[420px] glass border-l border-slate-200 dark:border-slate-800 transform transition-transform duration-500 ease-in-out z-20 ${selectedId ? 'translate-x-0' : 'translate-x-full lg:translate-x-0 lg:opacity-0 pointer-events-none lg:pointer-events-auto'}`}>
        <DetailPanel 
          item={selectedItem} 
          onClose={() => setSelectedId(null)}
          onDelete={deleteItem}
          onUpdate={(updated) => setItems(prev => prev.map(i => i.id === updated.id ? updated : i))}
        />
      </aside>
    </div>
  );
};

export default App;
