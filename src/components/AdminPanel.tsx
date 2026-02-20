import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Layout, Eye, Image, Quote, Code, List, History, Users } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { io, Socket } from 'socket.io-client';

export function AdminPanel() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef<Socket | null>(null);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [cursorPos, setCursorPos] = useState({ top: 0, left: 0 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [collaborators, setCollaborators] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      socketRef.current = io();
      socketRef.current.emit('join-post', 'new');
      socketRef.current.on('remote-edit', ({ content: newContent }) => {
        setContent(newContent);
      });
    }
    return () => {
      if (socketRef.current) {
        socketRef.current.off('remote-edit');
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  if (!user || !['admin', 'editor', 'author'].includes(user.role)) {
    return <div className="p-20 text-center">Access Denied</div>;
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    if (socketRef.current) {
      socketRef.current.emit('edit-content', { postId: 'new', content: val, userId: user.id });
    }

    const lastChar = val[e.target.selectionStart - 1];
    if (lastChar === '/') {
      const { selectionStart } = e.target;
      const textBefore = val.substring(0, selectionStart);
      const lines = textBefore.split('\n');
      const currentLine = lines.length;
      setShowSlashMenu(true);
      setCursorPos({ top: currentLine * 24 + 100, left: 100 });
    } else {
      setShowSlashMenu(false);
    }
  };

  const insertCommand = (command: string) => {
    if (!textareaRef.current) return;
    const { selectionStart } = textareaRef.current;
    let snippet = '';
    switch (command) {
      case 'image': snippet = '![Alt text](https://picsum.photos/800/400)'; break;
      case 'quote': snippet = '> '; break;
      case 'code': snippet = '```javascript\n\n```'; break;
      case 'list': snippet = '- '; break;
    }
    const newVal = content.substring(0, selectionStart - 1) + snippet + content.substring(selectionStart);
    setContent(newVal);
    setShowSlashMenu(false);
    textareaRef.current.focus();
  };

  const handleSave = async (status: string = 'draft') => {
    if (!title || !content) return;
    setIsSaving(true);
    
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, excerpt, content, status })
    });

    if (res.ok) {
      const data = await res.json();
      navigate(`/post/${data.slug}`);
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 dark:text-stone-100">
      <header className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold">Compose</h1>
            <p className="text-stone-500 text-sm italic">Slash commands enabled</p>
          </div>
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-stone-900 border-2 border-white flex items-center justify-center text-[10px] text-white">
              {user.username[0].toUpperCase()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 text-stone-400 hover:text-stone-900 transition-colors"><History size={20}/></button>
          <button
            onClick={() => setIsPreview(!isPreview)}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900 transition-colors"
          >
            {isPreview ? <Layout size={16} /> : <Eye size={16} />}
            {isPreview ? 'Editor' : 'Preview'}
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={isSaving}
            className="flex items-center gap-2 text-sm font-bold bg-stone-900 dark:bg-stone-100 dark:text-stone-900 text-white px-6 py-2 rounded-full hover:opacity-90 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Publish
          </button>
        </div>
      </header>

      <div className="relative">
        {!isPreview ? (
          <div className="space-y-6">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full text-5xl font-serif font-bold bg-transparent border-none focus:ring-0 placeholder:text-stone-200 dark:placeholder:text-stone-800"
            />
            <textarea
              placeholder="Excerpt..."
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              className="w-full text-xl font-serif italic text-stone-500 bg-transparent border-none focus:ring-0 placeholder:text-stone-200 dark:placeholder:text-stone-800 min-h-[60px] resize-none"
            />
            <textarea
              ref={textareaRef}
              placeholder="Start writing... Use / for commands"
              value={content}
              onChange={handleContentChange}
              className="w-full min-h-[600px] font-serif text-lg leading-relaxed bg-transparent border-none focus:ring-0 placeholder:text-stone-200 dark:placeholder:text-stone-800 resize-none"
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-stone-900 p-12 rounded-3xl border border-stone-100 dark:border-stone-800 shadow-sm">
            <h1 className="text-5xl font-serif font-bold mb-8">{title || 'Untitled'}</h1>
            <div className="markdown-body">
              <ReactMarkdown>{content || '*No content yet*'}</ReactMarkdown>
            </div>
          </div>
        )}

        <AnimatePresence>
          {showSlashMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-2xl p-2 w-48 z-50"
              style={{ top: cursorPos.top, left: cursorPos.left }}
            >
              <button onClick={() => insertCommand('image')} className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800 rounded-lg transition-colors">
                <Image size={16} /> Image
              </button>
              <button onClick={() => insertCommand('quote')} className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800 rounded-lg transition-colors">
                <Quote size={16} /> Quote
              </button>
              <button onClick={() => insertCommand('code')} className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800 rounded-lg transition-colors">
                <Code size={16} /> Code Block
              </button>
              <button onClick={() => insertCommand('list')} className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800 rounded-lg transition-colors">
                <List size={16} /> List
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
