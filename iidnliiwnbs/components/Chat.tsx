import React, { useState, useEffect, useRef } from 'react';
import { Send, Plus, Settings, Folder, MessageSquare, ChevronDown, ChevronRight, Trash2, FolderPlus, Save, MoreVertical, FolderInput, X, Check, GripHorizontal, Palette, Edit2, ArrowLeft, Paperclip, File as FileIcon, FileText, Image as ImageIcon } from 'lucide-react';
import { ChatSession, ChatFolder, ChatMessage, ChatContentPart, ChatAttachment } from '../types';
import { APP_COLORS } from '../constants';

// Declare marked global
declare const marked: any;

interface ChatItemProps {
    chat: ChatSession;
    isActive: boolean;
    onSelect: () => void;
    onDelete: (id: string) => void;
    folders: ChatFolder[];
    onMove: (chatId: string, folderId: string | undefined) => void;
    onRename: (chatId: string, newTitle: string) => void;
    menuOpenId: string | null;
    setMenuOpenId: (id: string | null) => void;
}

const ChatItem: React.FC<ChatItemProps> = ({ 
    chat, 
    isActive, 
    onSelect, 
    onDelete, 
    folders, 
    onMove, 
    onRename,
    menuOpenId, 
    setMenuOpenId 
}) => {
    const isMenuOpen = menuOpenId === chat.id;
    const [isRenaming, setIsRenaming] = useState(false);
    const [editTitle, setEditTitle] = useState(chat.title);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isRenaming && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isRenaming]);

    const handleMenuClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpenId(isMenuOpen ? null : chat.id);
    };

    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData("chatId", chat.id);
        e.dataTransfer.effectAllowed = "move";
    };

    const startRename = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsRenaming(true);
        setEditTitle(chat.title);
        setMenuOpenId(null);
    };

    const submitRename = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (editTitle.trim()) {
            onRename(chat.id, editTitle.trim());
            setIsRenaming(false);
        }
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpenId(null);
        onDelete(chat.id);
    };

    return (
        <div 
            onClick={onSelect}
            draggable={!isRenaming}
            onDragStart={handleDragStart}
            className={`group relative flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer border mb-1 ${
                isActive 
                    ? 'bg-brand-blue text-white shadow-md border-transparent' 
                    : 'bg-white dark:bg-slate-800/50 hover:bg-brand-blue/5 dark:hover:bg-slate-700/50 border-transparent hover:border-brand-blue/10 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
            } ${isMenuOpen ? 'z-20' : 'z-0'}`}
        >
            <div className="flex-1 min-w-0 mr-2">
                {isRenaming ? (
                    <form onSubmit={submitRename} onClick={e => e.stopPropagation()}>
                        <input 
                            ref={inputRef}
                            type="text" 
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={() => submitRename()}
                            className="w-full bg-white/20 text-xs px-1 py-0.5 rounded outline-none border border-brand-blue/30 text-slate-900"
                        />
                    </form>
                ) : (
                    <>
                        <div className={`font-medium text-sm truncate ${isActive ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                            {chat.title}
                        </div>
                        <div className={`text-[10px] truncate ${isActive ? 'text-white/70' : 'text-slate-400 dark:text-slate-500'}`}>
                            {new Date(chat.updatedAt).toLocaleDateString()}
                        </div>
                    </>
                )}
            </div>

            <div className="relative flex items-center gap-1">
                <div className={`cursor-grab opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? 'text-white/50' : 'text-slate-300 dark:text-slate-600'}`}>
                   <GripHorizontal size={14} />
                </div>

                <button
                    onClick={handleMenuClick}
                    className={`p-1.5 rounded-lg transition-all relative z-10 ${
                        isActive 
                            ? 'hover:bg-white/20 text-white' 
                            : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 opacity-0 group-hover:opacity-100'
                    } ${isMenuOpen ? 'opacity-100 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300' : ''}`}
                >
                    <MoreVertical size={16} />
                </button>

                {isMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-brand-blue/10 dark:border-slate-700 z-50 overflow-hidden py-1">
                         <button
                            onClick={startRename}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-2"
                        >
                            <Edit2 size={14} /> Rename
                        </button>

                        <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 mb-1 mt-1">
                            Move to...
                        </div>
                        
                        <button
                            onClick={(e) => { e.stopPropagation(); onMove(chat.id, undefined); }}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-2"
                        >
                            <FolderInput size={14} /> No Folder
                        </button>

                        {folders.map(f => (
                            <button
                                key={f.id}
                                onClick={(e) => { e.stopPropagation(); onMove(chat.id, f.id); }}
                                className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-2 truncate"
                            >
                                <FolderInput size={14} /> {f.name}
                            </button>
                        ))}

                        <div className="h-px bg-slate-100 dark:bg-slate-700 my-1"></div>
                        
                        <button
                            type="button"
                            onClick={handleDeleteClick}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 flex items-center gap-2"
                        >
                            <Trash2 size={14} /> Delete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

interface ChatProps {
    initialMessage?: string;
    onClearInitialMessage?: () => void;
}

interface DeleteState {
    isOpen: boolean;
    type: 'chat' | 'folder';
    id: string;
    name: string;
}

// Local interface for upload handling
interface PendingAttachment {
    id: string;
    file: File;
    preview?: string; // Base64 data url for images/PDFs
    type: 'image' | 'pdf' | 'text' | 'other';
    content?: string; // Text content if applicable
}

export const Chat: React.FC<ChatProps> = ({ initialMessage, onClearInitialMessage }) => {
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Attachments State
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  
  // Data
  const [folders, setFolders] = useState<ChatFolder[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  
  // UI State
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [colorMenuFolderId, setColorMenuFolderId] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  
  const [deleteState, setDeleteState] = useState<DeleteState>({ 
    isOpen: false, type: 'chat', id: '', name: '' 
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedKey = localStorage.getItem('clustered_openrouter_key');
    if (savedKey) setApiKey(savedKey);

    const savedModel = localStorage.getItem('clustered_openrouter_model');
    if (savedModel) setModelName(savedModel);
    else setModelName('google/gemini-2.0-flash-lite-preview-02-05:free');

    const savedFolders = localStorage.getItem('clustered_chat_folders');
    if (savedFolders) setFolders(JSON.parse(savedFolders));

    const savedChats = localStorage.getItem('clustered_chats');
    if (savedChats) {
        const parsedChats = JSON.parse(savedChats);
        setChats(parsedChats);
    }
  }, []);

  useEffect(() => {
    if (initialMessage && onClearInitialMessage) {
        const newChatId = Date.now().toString();
        const newChat: ChatSession = {
            id: newChatId,
            title: initialMessage.slice(0, 30) + (initialMessage.length > 30 ? '...' : ''),
            messages: [],
            updatedAt: Date.now()
        };
        setChats(prev => [newChat, ...prev]);
        setCurrentChatId(newChatId);
        setInput(initialMessage);
        onClearInitialMessage();
    }
  }, [initialMessage]);

  useEffect(() => {
    localStorage.setItem('clustered_chat_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('clustered_chats', JSON.stringify(chats));
  }, [chats]);

  const saveSettings = () => {
    localStorage.setItem('clustered_openrouter_key', apiKey);
    localStorage.setItem('clustered_openrouter_model', modelName);
    setShowSettings(false);
  };

  const createNewChat = (folderId?: string) => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [],
      folderId,
      updatedAt: Date.now()
    };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
    if (folderId) {
        setExpandedFolders(prev => new Set(prev).add(folderId));
    }
  };

  const startCreateFolder = () => {
      setIsCreatingFolder(true);
      setNewFolderName('');
  };

  const cancelCreateFolder = () => {
      setIsCreatingFolder(false);
      setNewFolderName('');
  }

  const submitCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFolderName.trim()) {
      setFolders([...folders, { id: Date.now().toString(), name: newFolderName.trim(), color: 'slate' }]);
      setIsCreatingFolder(false);
      setNewFolderName('');
    }
  };

  const toggleFolder = (id: string) => {
    const newSet = new Set(expandedFolders);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedFolders(newSet);
  };

  const requestDeleteChat = (id: string) => {
      const chat = chats.find(c => c.id === id);
      if (!chat) return;
      setDeleteState({
          isOpen: true,
          type: 'chat',
          id: id,
          name: chat.title
      });
  };

  const requestDeleteFolder = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      e.preventDefault();
      const folder = folders.find(f => f.id === id);
      if (!folder) return;
      
      setColorMenuFolderId(null);
      setMenuOpenId(null);

      setDeleteState({
          isOpen: true,
          type: 'folder',
          id: id,
          name: folder.name
      });
  };

  const confirmDelete = () => {
      if (deleteState.type === 'chat') {
          setChats(prev => prev.filter(c => c.id !== deleteState.id));
          if (currentChatId === deleteState.id) setCurrentChatId(null);
      } else {
          const folderId = deleteState.id;
          const activeChat = chats.find(c => c.id === currentChatId);
          if (activeChat && activeChat.folderId === folderId) {
              setCurrentChatId(null);
          }
          setFolders(prev => prev.filter(f => f.id !== folderId));
          setChats(prev => prev.filter(c => c.folderId !== folderId));
      }
      setDeleteState({ ...deleteState, isOpen: false });
  };

  const cancelDelete = () => {
      setDeleteState({ ...deleteState, isOpen: false });
  };

  const moveChatToFolder = (chatId: string, folderId: string | undefined) => {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, folderId } : c));
      setMenuOpenId(null);
  };

  const changeFolderColor = (folderId: string, colorId: string) => {
      setFolders(prev => prev.map(f => f.id === folderId ? { ...f, color: colorId } : f));
  };

  const renameChat = (chatId: string, newTitle: string) => {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
  };

  const onDropChat = (e: React.DragEvent, targetFolderId: string) => {
      e.preventDefault();
      setDragOverFolderId(null);
      const chatId = e.dataTransfer.getData("chatId");
      if (chatId) {
          moveChatToFolder(chatId, targetFolderId);
          setExpandedFolders(prev => new Set(prev).add(targetFolderId));
      }
  };

  const onDragOver = (e: React.DragEvent) => {
      e.preventDefault();
  };
  
  const onDragEnter = (folderId: string) => {
      setDragOverFolderId(folderId);
  }

  const onDragLeave = () => {
      setDragOverFolderId(null);
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChatId, chats]);

  useEffect(() => {
      const closeMenu = () => {
          setMenuOpenId(null);
          setColorMenuFolderId(null);
      };
      window.addEventListener('click', closeMenu);
      return () => window.removeEventListener('click', closeMenu);
  }, []);

  // --- Attachment Logic ---

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const newAttachments: PendingAttachment[] = [];
        
        for (let i = 0; i < e.target.files.length; i++) {
            const file = e.target.files[i];
            const isImage = file.type.startsWith('image/');
            const isPdf = file.type === 'application/pdf';
            const isText = file.type.startsWith('text/') || 
                           file.name.endsWith('.js') || 
                           file.name.endsWith('.ts') || 
                           file.name.endsWith('.tsx') || 
                           file.name.endsWith('.json') || 
                           file.name.endsWith('.md') ||
                           file.name.endsWith('.txt');

            let type: PendingAttachment['type'] = 'other';
            if (isImage) type = 'image';
            else if (isPdf) type = 'pdf';
            else if (isText) type = 'text';

            // Read File Data
            try {
                if (isImage || isPdf) {
                    const base64 = await new Promise<string>((resolve) => {
                        const reader = new FileReader();
                        reader.onload = (ev) => resolve(ev.target?.result as string);
                        reader.readAsDataURL(file);
                    });
                    newAttachments.push({ id: Date.now() + i + '', file, preview: base64, type });
                } else if (isText) {
                    const content = await new Promise<string>((resolve) => {
                         const reader = new FileReader();
                         reader.onload = (ev) => resolve(ev.target?.result as string);
                         reader.readAsText(file);
                    });
                    newAttachments.push({ id: Date.now() + i + '', file, type, content });
                } else {
                    newAttachments.push({ id: Date.now() + i + '', file, type });
                }
            } catch (err) {
                console.error("Error reading file", file.name, err);
            }
        }
        setAttachments(prev => [...prev, ...newAttachments]);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
      setAttachments(prev => prev.filter(a => a.id !== id));
  };


  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isLoading) return;
    
    if (!apiKey) {
        alert("Please set your OpenRouter API Key in settings.");
        setShowSettings(true);
        return;
    }

    let activeChatId = currentChatId;
    let updatedChats = [...chats];

    if (!activeChatId) {
        const newChat: ChatSession = {
            id: Date.now().toString(),
            title: input ? (input.slice(0, 30) + (input.length > 30 ? '...' : '')) : 'New File Chat',
            messages: [],
            updatedAt: Date.now()
        };
        updatedChats = [newChat, ...chats];
        activeChatId = newChat.id;
        setCurrentChatId(newChat.id);
    }

    // --- Prepare UI Message Object (what the user sees) ---
    // Save attachments metadata so we can render bubbles/blobs
    const uiAttachments: ChatAttachment[] = attachments.map(a => ({
        id: a.id,
        name: a.file.name,
        type: a.type,
        data: a.type === 'text' ? a.content : a.preview,
        preview: a.preview
    }));

    // The user's visible text is just what they typed
    const userUiMsg: ChatMessage = { 
        role: 'user', 
        content: input,
        attachments: uiAttachments.length > 0 ? uiAttachments : undefined
    };

    // --- Prepare Prompt Context (what the AI sees) ---
    // Inject the "(read)" prefix and file contents secretly into the prompt
    // but DO NOT save this huge string to the message.content used for rendering
    const hasAttachments = attachments.length > 0;
    const prefix = hasAttachments ? "(read)\n" : "(not read)\n";
    let promptContent = prefix + input;

    // Append text files content directly to the prompt string for the AI
    attachments.filter(a => a.type === 'text' && a.content).forEach(a => {
        promptContent += `\n\n--- Start of file: ${a.file.name} ---\n${a.content}\n--- End of file ---`;
    });

    const multimodalParts: ChatContentPart[] = [];
    multimodalParts.push({ type: 'text', text: promptContent });

    // Append Images and PDFs as image_url parts for the AI
    attachments.filter(a => (a.type === 'image' || a.type === 'pdf') && a.preview).forEach(a => {
        multimodalParts.push({
            type: 'image_url',
            image_url: { url: a.preview! }
        });
    });
    
    const currentChat = updatedChats.find(c => c.id === activeChatId)!;
    
    // Optimistically update UI
    const chatIndex = updatedChats.findIndex(c => c.id === activeChatId);
    updatedChats[chatIndex] = {
        ...updatedChats[chatIndex],
        messages: [...updatedChats[chatIndex].messages, userUiMsg],
        updatedAt: Date.now(),
        title: updatedChats[chatIndex].messages.length === 0 ? (input.slice(0, 30) || 'New File Chat') : updatedChats[chatIndex].title
    };
    
    setChats(updatedChats);
    setInput('');
    setAttachments([]); 
    setIsLoading(true);

    try {
        // Reconstruct history for API
        const historyForApi = updatedChats[chatIndex].messages.map((m) => {
            if (m.role === 'user' && m.attachments && m.attachments.length > 0) {
                // Re-inject file content for history
                let reconstructedText = (m.attachments.length > 0 ? "(read)\n" : "") + (typeof m.content === 'string' ? m.content : '');
                
                m.attachments.forEach(a => {
                    if (a.type === 'text' && a.data) {
                         reconstructedText += `\n\n--- Start of file: ${a.name} ---\n${a.data}\n--- End of file ---`;
                    }
                });
                
                const parts: any[] = [{ type: 'text', text: reconstructedText }];
                m.attachments.forEach(a => {
                    if ((a.type === 'image' || a.type === 'pdf') && a.preview) {
                        parts.push({ type: 'image_url', image_url: { url: a.preview } });
                    }
                });
                
                return { role: m.role, content: parts };
            }
            return { role: m.role, content: m.content }; // Pass through normal messages
        });

        // Add Folder Context if exists
        let contextMessages: any[] = [];
        if (currentChat.folderId) {
            const siblingChats = chats.filter(c => c.folderId === currentChat.folderId && c.id !== currentChat.id);
            if (siblingChats.length > 0) {
                let contextContent = "This conversation is part of a project folder. Here is recent context from other related chats:\n\n";
                siblingChats.forEach(c => {
                     const recent = c.messages.slice(-3); 
                     if (recent.length > 0) {
                        contextContent += `--- Chat: "${c.title}" ---\n`;
                        recent.forEach(m => {
                            const txt = typeof m.content === 'string' ? m.content : '[Multimodal Content]';
                            contextContent += `${m.role.toUpperCase()}: ${txt.substring(0, 200)}...\n`
                        });
                        contextContent += "\n";
                     }
                });
                contextMessages.push({ role: 'system', content: contextContent });
            }
        }

        const fullMessageHistory = [
            ...contextMessages,
            ...historyForApi.slice(0, -1), // All previous messages transformed
            { role: 'user', content: multimodalParts } // The current fresh prompt
        ];

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${apiKey}`,
              "HTTP-Referer": window.location.href, 
              "X-Title": "Clustered App", 
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              "model": modelName || "google/gemini-2.0-flash-lite-preview-02-05:free",
              "messages": fullMessageHistory,
            })
          });

        if (!response.ok) throw new Error("API Request Failed");
        
        const data = await response.json();
        const botContent = data.choices?.[0]?.message?.content || "Error: No response.";
        
        const botMsg: ChatMessage = { role: 'assistant', content: botContent };

        setChats(prev => {
            const idx = prev.findIndex(c => c.id === activeChatId);
            if (idx === -1) return prev;
            const newArr = [...prev];
            newArr[idx] = {
                ...newArr[idx],
                messages: [...newArr[idx].messages, botMsg]
            };
            return newArr;
        });

    } catch (err) {
        console.error(err);
        const errorMsg: ChatMessage = { role: 'system', content: "Error: Could not connect to AI service. Check your API key and Model name." };
        setChats(prev => {
            const idx = prev.findIndex(c => c.id === activeChatId);
            if (idx === -1) return prev;
            const newArr = [...prev];
            newArr[idx] = {
                ...newArr[idx],
                messages: [...newArr[idx].messages, errorMsg]
            };
            return newArr;
        });
    } finally {
        setIsLoading(false);
    }
  };

  // Helper to render message content
  const renderMessageContent = (msg: ChatMessage) => {
      // 1. Render Attachments Blobs (if any)
      const attachmentBlobs = msg.attachments && msg.attachments.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-3">
              {msg.attachments.map((att, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white/10 border border-white/20 p-2 rounded-lg max-w-[200px]">
                      <div className="w-8 h-8 shrink-0 bg-white/20 rounded flex items-center justify-center overflow-hidden">
                          {att.type === 'image' && att.preview ? (
                              <img src={att.preview} className="w-full h-full object-cover" />
                          ) : (
                              <FileText size={16} />
                          )}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                          <span className="text-xs font-bold truncate">{att.name}</span>
                          <span className="text-[9px] opacity-70 uppercase">{att.type}</span>
                      </div>
                  </div>
              ))}
          </div>
      ) : null;

      // 2. Render Text Content
      // Since we stripped the huge file prompts from `content` in UI state, this is just the user's message
      const textContent = typeof msg.content === 'string' ? msg.content : (
          msg.content.map(p => p.type === 'text' ? p.text : '').join('')
      );
      
      return (
          <div className="relative">
              {attachmentBlobs}
              
              {textContent && (
                  <div className="markdown-body" dangerouslySetInnerHTML={{ __html: marked.parse(textContent) }} />
              )}
          </div>
      );
  };

  const currentChat = chats.find(c => c.id === currentChatId);

  return (
    <div className="flex h-screen w-full pt-28 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm pointer-events-auto transition-colors">
        
        {/* Chat Sidebar */}
        <div className={`
            w-full md:w-80 bg-white/80 dark:bg-slate-900/80 border-r border-brand-blue/10 dark:border-slate-800 flex flex-col h-full shadow-lg z-20 transition-colors
            ${currentChatId ? 'hidden md:flex' : 'flex'} 
        `}>
            {/* ... Sidebar Header & List (Identical to previous, just wrapped) ... */}
            <div className="p-4 border-b border-brand-blue/10 dark:border-slate-800 bg-white/50 dark:bg-slate-800/50 flex gap-2 items-center">
                <button 
                    onClick={() => createNewChat()} 
                    className="flex-1 bg-brand-blue hover:bg-brand-darkBlue text-white py-2.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm font-bold tracking-wide"
                >
                    <Plus size={18} />
                    New Chat
                </button>
                <button 
                    onClick={startCreateFolder} 
                    className="p-2.5 bg-white dark:bg-slate-800 border border-brand-blue/10 dark:border-slate-700 hover:border-brand-blue/30 text-brand-blue dark:text-slate-400 hover:bg-brand-blue/5 dark:hover:bg-slate-700 rounded-xl transition-all shadow-sm" 
                    title="Create Folder"
                >
                    <FolderPlus size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar pb-32">
                {isCreatingFolder && (
                    <form onSubmit={submitCreateFolder} className="mb-4 bg-white/60 dark:bg-slate-800/60 p-3 rounded-xl border border-brand-blue/10 dark:border-slate-700 shadow-lg animate-in fade-in slide-in-from-top-2">
                        <input 
                            autoFocus
                            type="text" 
                            placeholder="Folder Name"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            className="w-full text-sm px-3 py-2 outline-none font-medium text-brand-darkBlue dark:text-white bg-brand-blue/5 dark:bg-slate-900/50 rounded-lg border border-transparent focus:border-brand-blue/30 dark:focus:border-slate-600 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder:text-brand-blue/30 mb-3"
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={cancelCreateFolder} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 rounded-md transition-colors">
                                <X size={16} />
                            </button>
                            <button type="submit" className="p-1.5 bg-brand-blue/10 dark:bg-slate-700 hover:bg-brand-blue text-brand-blue dark:text-slate-300 hover:text-white rounded-md transition-colors">
                                <Check size={16} />
                            </button>
                        </div>
                    </form>
                )}

                {chats.filter(c => !c.folderId).map(chat => (
                   <ChatItem 
                        key={chat.id} 
                        chat={chat} 
                        isActive={currentChatId === chat.id} 
                        onSelect={() => setCurrentChatId(chat.id)}
                        onDelete={requestDeleteChat}
                        folders={folders}
                        onMove={moveChatToFolder}
                        onRename={renameChat}
                        menuOpenId={menuOpenId}
                        setMenuOpenId={setMenuOpenId}
                   />
                ))}

                {folders.map(folder => {
                    const folderChats = chats.filter(c => c.folderId === folder.id);
                    const isExpanded = expandedFolders.has(folder.id);
                    const folderColor = APP_COLORS.find(fc => fc.id === (folder.color || 'slate')) || APP_COLORS[0];
                    const isDragTarget = dragOverFolderId === folder.id;
                    const isColorMenuOpen = colorMenuFolderId === folder.id;
                    const darkTextClass = `dark:${folderColor.text.replace('700', '300')}`;

                    return (
                        <div 
                            key={folder.id} 
                            className={`mt-4 rounded-xl transition-all duration-200 ${isDragTarget ? 'bg-brand-blue/10 dark:bg-slate-800/50 scale-105 shadow-md' : ''}`}
                            onDrop={(e) => onDropChat(e, folder.id)}
                            onDragOver={onDragOver}
                            onDragEnter={() => onDragEnter(folder.id)}
                            onDragLeave={onDragLeave}
                        >
                            <div 
                                onClick={() => toggleFolder(folder.id)}
                                className={`flex items-center justify-between p-3 text-xs font-bold uppercase tracking-wider cursor-pointer rounded-lg group transition-colors select-none ${folderColor.bg} ${folderColor.text} ${darkTextClass} dark:bg-opacity-20 hover:opacity-80 relative`}
                            >
                                <div className="flex items-center gap-2 pointer-events-none">
                                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    <Folder size={14} />
                                    {folder.name}
                                </div>
                                <div className={`flex items-center gap-1 transition-opacity z-10 ${isColorMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                    <div className="relative">
                                        <button 
                                            onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setColorMenuFolderId(isColorMenuOpen ? null : folder.id); 
                                            }}
                                            className={`p-1 hover:text-brand-blue transition-colors rounded-full ${isColorMenuOpen ? 'bg-white text-brand-blue shadow-sm' : ''}`}
                                        >
                                            <Palette size={14} />
                                        </button>
                                        {isColorMenuOpen && (
                                            <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 p-2 rounded-lg shadow-xl border border-brand-blue/10 dark:border-slate-700 z-50 grid grid-cols-5 gap-1 min-w-[120px] cursor-default" onClick={e => e.stopPropagation()}>
                                                {APP_COLORS.map(fc => (
                                                    <button
                                                        key={fc.id}
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            changeFolderColor(folder.id, fc.id); 
                                                            setColorMenuFolderId(null);
                                                        }}
                                                        className={`w-5 h-5 rounded-full ${fc.dot} border-2 transition-transform hover:scale-110 ${folder.color === fc.id ? 'border-brand-darkBlue scale-110' : 'border-transparent'} shadow-sm`}
                                                        title={fc.id}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); createNewChat(folder.id); }} 
                                        className="p-1 hover:text-brand-blue transition-colors"
                                    >
                                        <Plus size={14} />
                                    </button>
                                    <button 
                                        onClick={(e) => requestDeleteFolder(e, folder.id)} 
                                        className="p-1 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            
                            {isExpanded && (
                                <div className="pl-3 space-y-1 mt-1 ml-2 border-l-2 border-brand-brown/10 dark:border-slate-700">
                                    {folderChats.length === 0 && <div className="text-xs text-slate-400 p-2 italic pl-4">Empty folder</div>}
                                    {folderChats.map(chat => (
                                        <ChatItem 
                                            key={chat.id} 
                                            chat={chat} 
                                            isActive={currentChatId === chat.id} 
                                            onSelect={() => setCurrentChatId(chat.id)}
                                            onDelete={requestDeleteChat}
                                            folders={folders}
                                            onMove={moveChatToFolder}
                                            onRename={renameChat}
                                            menuOpenId={menuOpenId}
                                            setMenuOpenId={setMenuOpenId}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="p-4 border-t border-brand-blue/10 dark:border-slate-800 bg-white/50 dark:bg-slate-800/50">
                <button 
                    onClick={() => setShowSettings(true)}
                    className="flex items-center gap-2 text-sm text-brand-blue/70 dark:text-slate-400 hover:text-brand-blue dark:hover:text-white w-full p-3 hover:bg-brand-blue/5 dark:hover:bg-slate-700 rounded-xl transition-colors font-medium"
                >
                    <Settings size={18} />
                    <span>API Settings</span>
                </button>
            </div>
        </div>

        {/* Main Chat Area */}
        <div className={`flex-1 flex flex-col h-full relative z-10 ${currentChatId ? 'flex' : 'hidden md:flex'}`}>
            {!currentChat ? (
                <div className="flex-1 flex flex-col items-center justify-center text-brand-blue/40 dark:text-slate-600">
                    <div className="w-24 h-24 bg-brand-blue/10 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                        <MessageSquare size={40} />
                    </div>
                    <p className="font-serif text-2xl text-brand-darkBlue/50 dark:text-slate-500">Select a conversation</p>
                    <p className="text-sm mt-2 opacity-60">or create a new one to start chatting</p>
                </div>
            ) : (
                <>
                    {/* Header */}
                    <div className="h-16 border-b border-brand-blue/10 dark:border-slate-800 flex items-center px-4 md:px-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md">
                        <button 
                            onClick={() => setCurrentChatId(null)}
                            className="md:hidden p-2 mr-2 -ml-2 text-brand-blue dark:text-slate-400 hover:bg-brand-blue/10 dark:hover:bg-slate-800 rounded-full"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        
                        <h2 className="font-serif text-lg font-bold text-brand-darkBlue dark:text-slate-200 truncate flex-1">{currentChat.title}</h2>
                        {currentChat.folderId && (
                            <span className="hidden md:inline-block ml-3 px-2 py-0.5 rounded-full bg-brand-brown/10 dark:bg-slate-800 text-brand-brown dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                                {folders.find(f => f.id === currentChat.folderId)?.name} context active
                            </span>
                        )}
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 scroll-smooth">
                        {currentChat.messages.length === 0 && (
                            <div className="text-center text-brand-blue/30 dark:text-slate-600 mt-20">
                                <p className="font-serif italic text-xl">How can I help you today?</p>
                            </div>
                        )}
                        {currentChat.messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-5 shadow-sm leading-relaxed ${
                                    msg.role === 'user' 
                                        ? 'bg-brand-blue text-white rounded-br-none' 
                                        : 'bg-white dark:bg-slate-800 border border-brand-blue/10 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-none'
                                }`}>
                                    {renderMessageContent(msg)}
                                    <div className={`text-[10px] mt-2 opacity-50 uppercase tracking-widest ${msg.role === 'user' ? 'text-right text-white' : 'text-left text-brand-blue dark:text-slate-400'}`}>
                                        {msg.role}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white dark:bg-slate-800 border border-brand-blue/10 dark:border-slate-700 rounded-2xl p-5 rounded-bl-none flex gap-2">
                                    <div className="w-2 h-2 bg-brand-blue/40 dark:bg-slate-500 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-brand-blue/40 dark:bg-slate-500 rounded-full animate-bounce delay-100"></div>
                                    <div className="w-2 h-2 bg-brand-blue/40 dark:bg-slate-500 rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 md:p-6 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-t border-brand-blue/10 dark:border-slate-800">
                        {/* Attachments Preview */}
                        {attachments.length > 0 && (
                            <div className="flex gap-2 mb-3 overflow-x-auto pb-2 custom-scrollbar">
                                {attachments.map(att => (
                                    <div key={att.id} className="relative group shrink-0">
                                        <div className="w-16 h-16 rounded-lg bg-white dark:bg-slate-800 border border-brand-blue/20 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                                            {att.type === 'image' && att.preview ? (
                                                <img src={att.preview} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center text-xs text-center p-1">
                                                     <FileIcon size={20} className="mb-1 text-slate-400" />
                                                     <span className="truncate w-full text-[9px] leading-tight">{att.file.name}</span>
                                                </div>
                                            )}
                                        </div>
                                        <button 
                                            onClick={() => removeAttachment(att.id)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-end gap-3">
                             <input 
                                type="file" 
                                multiple
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                className="hidden" 
                            />
                            
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-3 mb-1 bg-white dark:bg-slate-800 border border-brand-blue/20 dark:border-slate-700 rounded-xl text-slate-500 hover:text-brand-blue dark:hover:text-white transition-colors"
                                title="Attach files"
                            >
                                <Paperclip size={20} />
                            </button>

                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder={currentChat.folderId ? "Message (Shared context)..." : "Message..."}
                                className="flex-1 p-3 md:p-4 rounded-xl border border-brand-blue/20 dark:border-slate-700 bg-white/90 dark:bg-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:focus:ring-slate-600 transition-all placeholder:text-brand-blue/30 dark:placeholder:text-slate-500 text-sm md:text-base dark:text-white resize-none max-h-32"
                                rows={1}
                                style={{ minHeight: '52px' }}
                            />
                            <button 
                                type="submit" 
                                disabled={(!input.trim() && attachments.length === 0) || isLoading}
                                className="p-3 md:p-4 mb-1 bg-brand-blue dark:bg-slate-700 text-white rounded-xl hover:bg-brand-darkBlue dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                            >
                                <Send size={20} />
                            </button>
                        </form>
                    </div>
                </>
            )}
        </div>

        {/* Custom Deletion Confirmation Modal */}
        {deleteState.isOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-darkBlue/20 dark:bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full border border-white/50 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
                    <h3 className="font-serif text-xl font-bold text-brand-darkBlue dark:text-white mb-2">
                        Delete {deleteState.type === 'chat' ? 'Chat' : 'Folder'}?
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-6 text-sm">
                        Are you sure you want to delete <span className="font-bold text-brand-darkBlue dark:text-slate-200">"{deleteState.name}"</span>? 
                        {deleteState.type === 'folder' && " This will permanently delete all chats inside it."}
                        <br/>This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3">
                        <button 
                            onClick={cancelDelete}
                            className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium text-sm transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={confirmDelete} 
                            className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-md hover:shadow-lg transition-all text-sm font-bold"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-md w-full border border-white/50 dark:border-slate-700">
                    <h2 className="font-serif text-2xl font-bold text-brand-darkBlue dark:text-white mb-6">Settings</h2>
                    <div className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-brand-blue dark:text-slate-400 uppercase mb-2">API Key (OpenRouter)</label>
                            <input 
                                type="password" 
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-brand-blue/20 outline-none bg-slate-50 dark:bg-slate-900 dark:text-white font-mono text-sm"
                                placeholder="sk-or-..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-brand-blue dark:text-slate-400 uppercase mb-2">Model Name</label>
                            <input 
                                type="text" 
                                value={modelName}
                                onChange={(e) => setModelName(e.target.value)}
                                className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-brand-blue/20 outline-none bg-slate-50 dark:bg-slate-900 dark:text-white font-mono text-sm"
                                placeholder="e.g. google/gemini-2.0-flash-lite-preview-02-05:free"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-8">
                        <button onClick={() => setShowSettings(false)} className="px-5 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium">Cancel</button>
                        <button 
                            onClick={saveSettings} 
                            className="px-6 py-2 bg-brand-blue dark:bg-slate-700 text-white rounded-xl hover:bg-brand-darkBlue dark:hover:bg-slate-600 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
                        >
                            <Save size={16} /> Save Changes
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
