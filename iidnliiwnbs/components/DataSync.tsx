import React, { useState, useRef } from 'react';
import { Download, Upload, X, AlertTriangle, Check, RefreshCw } from 'lucide-react';

interface DataSyncProps {
    isOpen: boolean;
    onClose: () => void;
}

export const DataSync: React.FC<DataSyncProps> = ({ isOpen, onClose }) => {
    const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleExport = () => {
        // Gather all relevant keys
        const data: Record<string, any> = {};
        const keys = [
            'clustered_theme',
            'clustered_events',
            'clustered_notes',
            'clustered_journal',
            'clustered_chats',
            'clustered_chat_folders',
            'clustered_openrouter_key',
            'clustered_openrouter_model',
            'clustered_tasks',
            'clustered_sessions'
        ];

        keys.forEach(key => {
            const val = localStorage.getItem(key);
            if (val) {
                try {
                    data[key] = JSON.parse(val);
                } catch (e) {
                    data[key] = val; // Store raw string if not JSON (like theme)
                }
            }
        });

        // Create blob and download
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `clustered-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = event.target?.result as string;
                const data = JSON.parse(json);

                // Simple validation check (look for at least one expected key)
                const expectedKeys = ['clustered_theme', 'clustered_events', 'clustered_notes', 'clustered_tasks'];
                const hasValidKey = Object.keys(data).some(k => expectedKeys.includes(k));

                if (!hasValidKey) throw new Error("Invalid backup file format");

                // Restore to localStorage
                Object.keys(data).forEach(key => {
                    const val = data[key];
                    if (typeof val === 'string') {
                        localStorage.setItem(key, val);
                    } else {
                        localStorage.setItem(key, JSON.stringify(val));
                    }
                });

                setImportStatus('success');
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } catch (err) {
                console.error(err);
                setImportStatus('error');
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-darkBlue/20 dark:bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full border border-white/50 dark:border-slate-700 relative">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                    <X size={20} />
                </button>

                <h2 className="font-serif text-2xl font-bold text-brand-darkBlue dark:text-white mb-2">Sync & Backup</h2>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-8 leading-relaxed">
                    This app stores data privately on your device. To sync between devices, export your file from one device and import it on another.
                </p>

                <div className="space-y-4">
                    <button 
                        onClick={handleExport}
                        className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-brand-blue/20 dark:border-slate-600 bg-brand-blue/5 dark:bg-slate-700/50 hover:bg-brand-blue/10 dark:hover:bg-slate-700 text-brand-darkBlue dark:text-white font-bold transition-all group"
                    >
                        <div className="p-2 bg-brand-blue/10 dark:bg-slate-600 rounded-lg group-hover:bg-brand-blue group-hover:text-white transition-colors text-brand-blue dark:text-slate-200">
                             <Download size={20} />
                        </div>
                        <div className="flex flex-col items-start">
                            <span>Export Backup</span>
                            <span className="text-xs font-normal opacity-60">Save data to a file</span>
                        </div>
                    </button>

                    <button 
                        onClick={handleImportClick}
                        disabled={importStatus === 'success'}
                        className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl border transition-all group ${
                            importStatus === 'success' 
                                ? 'bg-green-50 border-green-200 text-green-700' 
                                : importStatus === 'error'
                                    ? 'bg-red-50 border-red-200 text-red-700'
                                    : 'border-brand-brown/20 dark:border-slate-600 bg-brand-brown/5 dark:bg-slate-700/30 hover:bg-brand-brown/10 dark:hover:bg-slate-700 text-brand-brown dark:text-slate-200'
                        }`}
                    >
                         {importStatus === 'success' ? (
                             <>
                                <Check size={24} />
                                <span className="font-bold">Import Successful! Reloading...</span>
                             </>
                         ) : (
                             <>
                                <div className={`p-2 rounded-lg transition-colors ${importStatus === 'error' ? 'bg-red-100 text-red-600' : 'bg-brand-brown/10 dark:bg-slate-600 text-brand-brown dark:text-slate-200 group-hover:bg-brand-brown group-hover:text-white'}`}>
                                    {importStatus === 'error' ? <AlertTriangle size={20}/> : <Upload size={20} />}
                                </div>
                                <div className="flex flex-col items-start">
                                    <span className="font-bold">{importStatus === 'error' ? 'Import Failed' : 'Import Backup'}</span>
                                    <span className="text-xs font-normal opacity-60">{importStatus === 'error' ? 'Invalid file format' : 'Load data from a file'}</span>
                                </div>
                             </>
                         )}
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept=".json" 
                        className="hidden" 
                    />
                </div>
                
                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 flex items-start gap-3">
                     <RefreshCw size={16} className="text-slate-400 mt-0.5 shrink-0" />
                     <p className="text-xs text-slate-500 dark:text-slate-500">
                         <strong>Tip:</strong> You can use this to move your setup from your computer to your phone. No account required.
                     </p>
                </div>
            </div>
        </div>
    );
};