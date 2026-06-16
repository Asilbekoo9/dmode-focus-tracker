import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Search,
  Heading1,
  Heading2,
  List,
  CheckSquare,
  BookOpen,
  Check,
  Calendar,
  Folder,
  ChevronLeft,
  ChevronRight,
  Share2,
  Link2,
  Star,
  MoreHorizontal,
  Table as TableIcon,
  FilePlus,
  PenTool,
  Clock,
  ExternalLink,
  ChevronDown,
  PanelLeftOpen,
  PanelLeftClose
} from 'lucide-react';
import { FocusAudio } from '../utils/audio';

// Dynamic Notion-style Blocks
export interface EditorBlock {
  id: string;
  type: 'text' | 'h1' | 'h2' | 'todo' | 'bullet' | 'database' | 'form';
  content: string;
  completed?: boolean;
  // Dynamic fields for custom blocks
  dbRows?: Array<{ id: string; name: string; status: string; priority: string }>;
  formState?: { name: string; email: string; note: string; submitted?: boolean };
}

export interface NotionPage {
  id: string;
  title: string;
  content: string; // Serialized EditorBlock[] JSON
  emoji: string;
  coverColor: string;
  updatedAt: string;
}

const DEFAULT_COVERS = [
  'from-slate-900 via-neutral-900 to-zinc-950',
  'from-indigo-950/70 to-zinc-950',
  'from-emerald-950/70 to-zinc-950',
  'from-rose-950/60 to-zinc-950',
  'from-purple-950/60 to-zinc-950'
];

const DEFAULT_EMOJIS = ['📄', '🎓', '🎬', '🚀', '🗣️', '✍️', '🧠', '📐', '📓', '💡', '🌱'];

const SLASH_OPTIONS = [
  { id: 'text', label: 'Plain Text', desc: 'Oddiy yozuv bloki', icon: FileText },
  { id: 'h1', label: 'Heading 1', desc: 'Katta sarlavha', icon: Heading1 },
  { id: 'h2', label: 'Heading 2', desc: 'Oʻrtacha sarlavha', icon: Heading2 },
  { id: 'bullet', label: 'Bullet List', desc: 'Nuqtali roʻyxat', icon: List },
  { id: 'todo', label: 'To-Do Checklist', desc: 'Vazifalar roʻyxati', icon: CheckSquare }
];

const INITIAL_PAGES: NotionPage[] = [
  {
    id: 'new-page',
    title: 'New page',
    emoji: '📄',
    coverColor: 'from-slate-900 via-neutral-900 to-zinc-950',
    content: JSON.stringify([
      { id: 'np-1', type: 'h1', content: 'New page / Private' },
      { id: 'np-2', type: 'text', content: 'Hush kelibsiz! Ushbu sahifada oʻz eslatmalaringizni, topshiriq va rejalaringizni yaratishingiz mumkin.' },
      { id: 'np-3', type: 'bullet', content: 'Matn kiritishni boshlang yoki yangi blok yaratish uchun Enter bosing' },
      { id: 'np-4', type: 'bullet', content: 'Har qatorda yangi blok turini tanlash uchun "/" buyrugʻini ishlating' },
      { id: 'np-5', type: 'todo', content: 'Eslatma yozish tajribasini sinab koʻrish', completed: true }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'tatu-presentations',
    title: 'TATU presentations',
    emoji: '🎓',
    coverColor: 'from-indigo-950/70 to-zinc-950',
    content: JSON.stringify([
      { id: 'tatu-1', type: 'h1', content: '🎓 TATU Presentations & Research' },
      { id: 'tatu-2', type: 'text', content: 'Toshkent Axborot Texnologiyalari Universiteti fan loyihalari tahlillari.' },
      { id: 'tatu-3', type: 'h2', content: 'Taqdimot rejalari:' },
      { id: 'tatu-4', type: 'todo', content: 'Xavfsiz tarmoq meʼmorchilik hisoboti', completed: true },
      { id: 'tatu-5', type: 'todo', content: 'Kiberxavfsizlik kafedrasi uchun prezentatsiya slaydlari', completed: false },
      { id: 'tatu-6', type: 'bullet', content: 'Muddat: 24-iyun, 10:00' }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'dmode-davami',
    title: 'DMODE davomi',
    emoji: '🎬',
    coverColor: 'from-emerald-950/70 to-zinc-950',
    content: JSON.stringify([
      { id: 'dmode-dav-1', type: 'h1', content: '🎬 DMODE Loyihasi Davomi' },
      { id: 'dmode-dav-2', type: 'text', content: 'Rejadagi video ketma-ketligi va montaj ishlari taqsimoti.' },
      { id: 'dmode-dav-3', type: 'todo', content: 'Yangi montaj shablonlarini sozlash', completed: true },
      { id: 'dmode-dav-4', type: 'todo', content: 'Rang korreksiyasini yakunlash', completed: false }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'dmode-project',
    title: 'DMODE project',
    emoji: '🚀',
    coverColor: 'from-rose-950/60 to-zinc-950',
    content: JSON.stringify([
      { id: 'dmode-p-1', type: 'h1', content: '🚀 DMODE Core Development Tracker' },
      { id: 'dmode-p-2', type: 'text', content: 'Texnik topshiriqlar va tizim muhandisligi jadvali.' },
      { id: 'dmode-p-3', type: 'h2', content: 'Asosiy vazifalar:' },
      { id: 'dmode-p-4', type: 'todo', content: 'UI andozalarni optimallashtirish', completed: true },
      { id: 'dmode-p-5', type: 'todo', content: 'Maʼlumot bazasi xavfsizlik sinovi', completed: true },
      { id: 'dmode-p-6', type: 'todo', content: 'Mobil moslashuvchanlikni tekshirish', completed: false }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'vocabulary-english',
    title: 'Vocabulary in English',
    emoji: '🗣️',
    coverColor: 'from-purple-950/60 to-zinc-950',
    content: JSON.stringify([
      { id: 'vocab-1', type: 'h1', content: '🗣️ Academic English Vocabulary Bank' },
      { id: 'vocab-2', type: 'text', content: 'Daily phrases and dynamic verbs to elevate interactive score.' },
      { id: 'vocab-3', type: 'bullet', content: 'Ameliorate (v) — Make something bad better' },
      { id: 'vocab-4', type: 'bullet', content: 'Pragmatic (adj) — Realistic and sensible way to solve issues' },
      { id: 'vocab-5', type: 'todo', content: 'Create 2 unique mock sentences using new words today', completed: false }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'writing-task-2',
    title: 'Writing task 2',
    emoji: '✍️',
    coverColor: 'from-slate-900 via-neutral-900 to-zinc-950',
    content: JSON.stringify([
      { id: 'w2-1', type: 'h1', content: '✍️ IELTS Writing Task 2 Prep' },
      { id: 'w2-2', type: 'text', content: 'Formal academic writing layouts and essay guidelines.' },
      { id: 'w2-3', type: 'todo', content: 'Introduction — Structure: Paraphrase + clear thesis', completed: true },
      { id: 'w2-4', type: 'todo', content: 'Body 1 — Strong topic sentence + precise argument + vivid example', completed: false },
      { id: 'w2-5', type: 'todo', content: 'Body 2 — Alternative view point or supporting data', completed: false }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'sat-vocabulary',
    title: 'SAT vocabulary',
    emoji: '🧠',
    coverColor: 'from-indigo-950/70 to-zinc-950',
    content: JSON.stringify([
      { id: 'sat-v-1', type: 'h1', content: '🧠 Essential SAT High-Frequency Idioms' },
      { id: 'sat-v-2', type: 'bullet', content: 'Anomalous — Deviant from standard expectations' },
      { id: 'sat-v-3', type: 'bullet', content: 'Capricious — Sudden change of temper or mood' }
    ]),
    updatedAt: new Date().toLocaleDateString()
  },
  {
    id: 'matematika',
    title: 'Matematika',
    emoji: '📐',
    coverColor: 'from-emerald-950/70 to-zinc-950',
    content: JSON.stringify([
      { id: 'math-1', type: 'h1', content: '📐 Matematika va Algebra Formulalari' },
      { id: 'math-2', type: 'bullet', content: 'Pifagor teoremasi: a² + b² = c²' },
      { id: 'math-3', type: 'bullet', content: 'Kvadrat tenglama formulasi: x = (-b ± √(b² - 4ac)) / 2a' }
    ]),
    updatedAt: new Date().toLocaleDateString()
  }
];

export const NotionWorkspace: React.FC = () => {
  const [pages, setPages] = useState<NotionPage[]>(() => {
    const saved = localStorage.getItem('focustracker_notion_pages_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Local parsing failed", e);
      }
    }
    return INITIAL_PAGES;
  });

  const [activePageId, setActivePageId] = useState<string>(() => {
    return pages[0]?.id || 'new-page';
  });

  const [mobileView, setMobileView] = useState<'sidebar' | 'editor'>('sidebar');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isActionRailOpen, setIsActionRailOpen] = useState(true);
  const [railTemplateOpen, setRailTemplateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Active blocks state
  const [activeBlocks, setActiveBlocks] = useState<EditorBlock[]>([]);
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [slashActiveBlockId, setSlashActiveBlockId] = useState<string | null>(null);
  const blockRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});

  const activePage = pages.find(p => p.id === activePageId) || pages[0] || null;

  // Sync state cleanly with localStorage
  useEffect(() => {
    localStorage.setItem('focustracker_notion_pages_v3', JSON.stringify(pages));
  }, [pages]);

  // Read page blocks upon switching page
  useEffect(() => {
    if (activePage) {
      if (activePage.content.trim().startsWith('[') && activePage.content.trim().endsWith(']')) {
        try {
          setActiveBlocks(JSON.parse(activePage.content));
        } catch (e) {
          setActiveBlocks([{ id: `init-${Math.random()}`, type: 'text', content: activePage.content }]);
        }
      } else {
        setActiveBlocks([{ id: `init-${Math.random()}`, type: 'text', content: activePage.content }]);
      }
    } else {
      setActiveBlocks([]);
    }
    setSlashActiveBlockId(null);
  }, [activePageId]);

  // Window keydown listener for Ctrl+O / Cmd+O (Universal New Page Trigger requested!)
  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        handleAddPage();
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [pages]);

  const saveBlocksToActivePage = (newBlocks: EditorBlock[]) => {
    if (!activePage) return;
    setIsSaving(true);
    
    setPages(prev => prev.map(p => {
      if (p.id === activePage.id) {
        return {
          ...p,
          content: JSON.stringify(newBlocks),
          updatedAt: new Date().toLocaleDateString()
        };
      }
      return p;
    }));

    setTimeout(() => {
      setIsSaving(false);
    }, 350);
  };

  const focusBlock = (id: string) => {
    setTimeout(() => {
      const el = blockRefs.current[id];
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 20);
  };

  const handleUpdatePageMeta = (updatedFields: Partial<NotionPage>) => {
    if (!activePage) return;
    setPages(prev => prev.map(p => {
      if (p.id === activePage.id) {
        return {
          ...p,
          ...updatedFields,
          updatedAt: new Date().toLocaleDateString()
        };
      }
      return p;
    }));
  };

  const handleAddPage = () => {
    FocusAudio.playClick();
    const newPageId = `page-${Math.random().toString(36).substring(2, 9)}`;
    const newPage: NotionPage = {
      id: newPageId,
      title: 'New page',
      emoji: '📄',
      coverColor: DEFAULT_COVERS[Math.floor(Math.random() * DEFAULT_COVERS.length)],
      content: JSON.stringify([
        { id: `b-${Date.now()}`, type: 'text', content: '' }
      ]),
      updatedAt: new Date().toLocaleDateString()
    };

    setPages(prev => [...prev, newPage]);
    setActivePageId(newPageId);
    setMobileView('editor');
  };

  const handleDeletePage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    FocusAudio.playClick();
    if (pages.length <= 1) return;
    
    const remaining = pages.filter(p => p.id !== id);
    setPages(remaining);
    
    if (activePageId === id) {
      setActivePageId(remaining[0].id);
    }
  };

  // Block Writing handler
  const handleBlockChange = (id: string, val: string) => {
    if (val.endsWith('/')) {
      setSlashActiveBlockId(id);
    } else {
      setSlashActiveBlockId(null);
    }

    let resolvedType: EditorBlock['type'] | null = null;
    let strippedContent = val;

    // Direct Markdown Triggers
    if (val === '# ') {
      resolvedType = 'h1';
      strippedContent = '';
    } else if (val === '## ') {
      resolvedType = 'h2';
      strippedContent = '';
    } else if (val === '- ' || val === '* ') {
      resolvedType = 'bullet';
      strippedContent = '';
    } else if (val === '[] ' || val === '[ ] ') {
      resolvedType = 'todo';
      strippedContent = '';
    }

    const updatedBlocks = activeBlocks.map(b => {
      if (b.id === id) {
        return {
          ...b,
          content: strippedContent,
          type: resolvedType || b.type,
          completed: resolvedType === 'todo' ? false : b.completed
        };
      }
      return b;
    });

    setActiveBlocks(updatedBlocks);
    saveBlocksToActivePage(updatedBlocks);
  };

  const handleToggleTodo = (id: string) => {
    FocusAudio.playSuccessChime();
    const updated = activeBlocks.map(b => {
      if (b.id === id) {
        return { ...b, completed: !b.completed };
      }
      return b;
    });
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const transformBlockType = (id: string, type: EditorBlock['type']) => {
    FocusAudio.playClick();
    const updated = activeBlocks.map(b => {
      if (b.id === id) {
        const cleanContent = b.content.replace(/\/$/, '');
        return {
          ...b,
          type,
          content: cleanContent,
          completed: type === 'todo' ? false : undefined,
          dbRows: type === 'database' ? [
            { id: 'row-1', name: 'Task 1', status: 'In Progress', priority: 'High' },
            { id: 'row-2', name: 'Task 2', status: 'To Do', priority: 'Medium' }
          ] : undefined,
          formState: type === 'form' ? { name: '', email: '', note: '', submitted: false } : undefined
        };
      }
      return b;
    });

    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
    setSlashActiveBlockId(null);
    focusBlock(id);
  };

  const handleKeyDown = (id: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const currIdx = activeBlocks.findIndex(b => b.id === id);
    if (currIdx === -1) return;

    const block = activeBlocks[currIdx];

    if (e.key === 'Enter') {
      e.preventDefault();
      const newId = `b-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
      const newBlock: EditorBlock = {
        id: newId,
        type: block.type === 'bullet' ? 'bullet' : block.type === 'todo' ? 'todo' : 'text',
        content: '',
        completed: block.type === 'todo' ? false : undefined
      };

      const updated = [...activeBlocks];
      updated.splice(currIdx + 1, 0, newBlock);
      
      setActiveBlocks(updated);
      saveBlocksToActivePage(updated);
      setSlashActiveBlockId(null);
      focusBlock(newId);
      return;
    }

    if (e.key === 'Backspace') {
      if (block.content.length === 0) {
        e.preventDefault();
        if (activeBlocks.length === 1) {
          if (block.type !== 'text') {
            const updated = [{ ...block, type: 'text' as const }];
            setActiveBlocks(updated);
            saveBlocksToActivePage(updated);
          }
          return;
        }

        const prevBlock = activeBlocks[currIdx - 1];
        const updated = activeBlocks.filter(b => b.id !== id);
        setActiveBlocks(updated);
        saveBlocksToActivePage(updated);
        setSlashActiveBlockId(null);
        
        if (prevBlock) {
          focusBlock(prevBlock.id);
        }
        return;
      }

      if (e.currentTarget.selectionStart === 0 && block.type !== 'text') {
        e.preventDefault();
        const updated = activeBlocks.map(b => {
          if (b.id === id) {
            return { ...b, type: 'text' as const };
          }
          return b;
        });
        setActiveBlocks(updated);
        saveBlocksToActivePage(updated);
        return;
      }
    }

    if (e.key === 'ArrowUp' && currIdx > 0) {
      e.preventDefault();
      focusBlock(activeBlocks[currIdx - 1].id);
    }

    if (e.key === 'ArrowDown' && currIdx < activeBlocks.length - 1) {
      e.preventDefault();
      focusBlock(activeBlocks[currIdx + 1].id);
    }
  };

  // Quick Action block insertions
  const insertDatabaseBlock = () => {
    FocusAudio.playClick();
    const newId = `b-db-${Date.now()}`;
    const newBlock: EditorBlock = {
      id: newId,
      type: 'database',
      content: 'Task Tracker Database',
      dbRows: [
        { id: 'r-1', name: 'UI refinement', status: 'Done', priority: 'High' },
        { id: 'r-2', name: 'Test localStorage speed', status: 'In Progress', priority: 'High' },
        { id: 'r-3', name: 'Add template structures', status: 'To Do', priority: 'Medium' }
      ]
    };
    const updated = [...activeBlocks, newBlock];
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const insertFormBlock = () => {
    FocusAudio.playClick();
    const newId = `b-form-${Date.now()}`;
    const newBlock: EditorBlock = {
      id: newId,
      type: 'form',
      content: 'Feedback Form Template',
      formState: { name: '', email: '', note: '', submitted: false }
    };
    const updated = [...activeBlocks, newBlock];
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const selectTemplate = (templateType: string) => {
    FocusAudio.playClick();
    setTemplateOpen(false);
    let sampleBlocks: EditorBlock[] = [];

    if (templateType === 'agenda') {
      sampleBlocks = [
        { id: `t1-${Date.now()}`, type: 'h1', content: '📝 Weekly Team Agenda' },
        { id: `t2-${Date.now()}`, type: 'h2', content: 'Discussion Topics' },
        { id: `t3-${Date.now()}`, type: 'bullet', content: 'Last sprint recap & bug fixing status' },
        { id: `t4-${Date.now()}`, type: 'bullet', content: 'Marketing expansion plans for June' },
        { id: `t5-${Date.now()}`, type: 'h2', content: 'Action Items' },
        { id: `t6-${Date.now()}`, type: 'todo', content: 'Draft and test user questionnaire surveys', completed: false },
        { id: `t7-${Date.now()}`, type: 'todo', content: 'Update server endpoint logs', completed: true }
      ];
    } else if (templateType === 'student') {
      sampleBlocks = [
        { id: `t1-${Date.now()}`, type: 'h1', content: '🎓 Student Study Plan' },
        { id: `t2-${Date.now()}`, type: 'text', content: 'Prepare smart timelines and high school notes.' },
        { id: `t3-${Date.now()}`, type: 'todo', content: 'Revise 5 core SAT vocabularies', completed: true },
        { id: `t4-${Date.now()}`, type: 'todo', content: 'Attempt algebra practice exam Part 1', completed: false }
      ];
    } else {
      sampleBlocks = [
        { id: `t1-${Date.now()}`, type: 'h1', content: '💼 Professional Resume Outline' },
        { id: `t2-${Date.now()}`, type: 'bullet', content: 'Senior Developer with over 5 years of modular workspace solutions' },
        { id: `t3-${Date.now()}`, type: 'bullet', content: 'Proficient in high fidelity glassmorphism and client state sync' }
      ];
    }

    setActiveBlocks(sampleBlocks);
    saveBlocksToActivePage(sampleBlocks);
  };

  const handleDatabaseRowChange = (blockId: string, rowId: string, field: 'name' | 'status' | 'priority', value: string) => {
    const updated = activeBlocks.map(b => {
      if (b.id === blockId && b.dbRows) {
        const updatedRows = b.dbRows.map(r => {
          if (r.id === rowId) {
            return { ...r, [field]: value };
          }
          return r;
        });
        return { ...b, dbRows: updatedRows };
      }
      return b;
    });
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const addDatabaseRow = (blockId: string) => {
    FocusAudio.playClick();
    const updated = activeBlocks.map(b => {
      if (b.id === blockId && b.dbRows) {
        return {
          ...b,
          dbRows: [
            ...b.dbRows,
            { id: `row-${Math.random()}`, name: 'New Item', status: 'To Do', priority: 'Medium' }
          ]
        };
      }
      return b;
    });
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const handleFormInputChange = (blockId: string, field: 'name' | 'email' | 'note', value: string) => {
    const updated = activeBlocks.map(b => {
      if (b.id === blockId && b.formState) {
        return {
          ...b,
          formState: {
            ...b.formState,
            [field]: value
          }
        };
      }
      return b;
    });
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const submitFormBlock = (blockId: string) => {
    FocusAudio.playSuccessChime();
    const updated = activeBlocks.map(b => {
      if (b.id === blockId && b.formState) {
        return {
          ...b,
          formState: {
            ...b.formState,
            submitted: true
          }
        };
      }
      return b;
    });
    setActiveBlocks(updated);
    saveBlocksToActivePage(updated);
  };

  const filteredPages = pages.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const adjustHeight = (el: HTMLTextAreaElement | null) => {
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  return (
    <div id="notion-workspace" className="flex flex-col lg:flex-row gap-0 h-full w-full flex-grow min-h-0 bg-neutral-950/40 border border-white/8 rounded-3xl overflow-hidden backdrop-blur-2xl">
      
      {/* 0. SLIM LEFT ACTION RAIL (TOOLS PANEL) */}
      {isActionRailOpen && (
        <div 
          className="hidden lg:flex flex-col justify-between items-center w-14 shrink-0 border-r border-white/5 bg-zinc-950/45 backdrop-blur-3xl py-5 h-full min-h-0 select-none"
        >
          {/* Top section with Page Actions and Close trigger */}
          <div className="flex flex-col items-center gap-5.5 w-full">
            {/* Close Button to hide the rail */}
            <button
              onClick={() => {
                FocusAudio.playClick();
                setIsActionRailOpen(false);
              }}
              className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer group relative"
              title="Asboblar panelini yopish"
            >
              <PanelLeftClose className="w-4.5 h-4.5" />
              {/* Tooltip */}
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                Yopish
              </div>
            </button>

            {/* Custom Separator */}
            <div className="w-6 h-px bg-white/5" />

            {/* 1. Add New Page Action */}
            <button
              onClick={handleAddPage}
              className="p-2 rounded-xl text-zinc-400 hover:text-cyan-400 hover:bg-cyan-500/10 border border-transparent hover:border-cyan-500/20 transition-all cursor-pointer group relative"
              title="Yangi sahifa (New Page)"
            >
              <Plus className="w-4.5 h-4.5" />
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                Yangi sahifa yaratish (Ctrl+O)
              </div>
            </button>

            {/* 2. Add Meeting Note Action */}
            <button
              onClick={() => {
                FocusAudio.playClick();
                const newId = `meeting-${Date.now()}`;
                const customMeeting: NotionPage = {
                  id: newId,
                  title: 'Majlis Eslatmasi ' + new Date().toLocaleDateString(),
                  emoji: '🗓️',
                  coverColor: 'from-slate-900 to-zinc-950',
                  content: JSON.stringify([
                    { id: 'm-1', type: 'h1', content: '🗓️ Majlis Bayonnomasi' },
                    { id: 'm-2', type: 'todo', content: 'Loyiha rejasini koʻrib chiqish', completed: false },
                    { id: 'm-3', type: 'todo', content: 'Vazifalar taqsimotini yakunlash', completed: true }
                  ]),
                  updatedAt: new Date().toLocaleDateString()
                };
                setPages(prev => [...prev, customMeeting]);
                setActivePageId(newId);
                setMobileView('editor');
              }}
              className="p-2 rounded-xl text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-all cursor-pointer group relative"
              title="Yangi majlis (New Meeting)"
            >
              <Calendar className="w-4.5 h-4.5" />
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                Yangi majlis bayonnomasi
              </div>
            </button>

            {/* 3. Insert Table Quick Action */}
            <button
              onClick={insertDatabaseBlock}
              className="p-2 rounded-xl text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all cursor-pointer group relative"
              title="Jadval joylash (Insert Table)"
            >
              <TableIcon className="w-4.5 h-4.5" />
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                Jadval (Table/Database) joylash
              </div>
            </button>

            {/* 4. Insert Form Quick Action */}
            <button
              onClick={insertFormBlock}
              className="p-2 rounded-xl text-zinc-400 hover:text-purple-400 hover:bg-purple-500/10 border border-transparent hover:border-purple-500/20 transition-all cursor-pointer group relative"
              title="Shakl joylash (Insert Form)"
            >
              <FileText className="w-4.5 h-4.5" />
              <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                Soʻrovnoma (Form) shaklini joylash
              </div>
            </button>

            {/* 5. Choose Templates Dropdown Action */}
            <div className="relative group">
              <button
                onClick={() => {
                  FocusAudio.playClick();
                  setRailTemplateOpen(!railTemplateOpen);
                }}
                className={`p-2 rounded-xl border transition-all cursor-pointer relative ${
                  railTemplateOpen 
                    ? 'text-pink-400 bg-pink-500/10 border-pink-500/20' 
                    : 'text-zinc-400 hover:text-pink-400 hover:bg-pink-500/10 border-transparent hover:border-pink-500/20'
                }`}
                title="Andozalar (Templates)"
              >
                <PenTool className="w-4.5 h-4.5" />
                <div className="absolute left-16 top-1/2 -translate-y-1/2 scale-0 group-hover:scale-100 bg-zinc-950 border border-white/10 text-[10px] text-zinc-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl font-sans tracking-wide z-50 pointer-events-none transition-all duration-150 origin-left">
                  Andozalar (Templates)
                </div>
              </button>

              <AnimatePresence>
                {railTemplateOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="absolute left-14 top-0 z-50 w-48 bg-zinc-950 border border-white/10 rounded-2xl p-1.5 shadow-2xl flex flex-col select-none gap-0.5"
                  >
                    <div className="px-2.5 py-1.5 text-[8px] font-mono text-zinc-500 uppercase tracking-widest border-b border-white/5 mb-1">
                      Andozalar
                    </div>
                    <button 
                      onClick={() => {
                        selectTemplate('agenda');
                        setRailTemplateOpen(false);
                      }}
                      className="w-full p-2 text-left hover:bg-white/5 rounded-xl text-xs font-sans font-semibold text-zinc-200 transition-colors cursor-pointer"
                    >
                      📝 Weekly Agenda
                    </button>
                    <button 
                      onClick={() => {
                        selectTemplate('student');
                        setRailTemplateOpen(false);
                      }}
                      className="w-full p-2 text-left hover:bg-white/5 rounded-xl text-xs font-sans font-semibold text-zinc-200 transition-colors cursor-pointer"
                    >
                      🎓 Student Study Plan
                    </button>
                    <button 
                      onClick={() => {
                        selectTemplate('resume');
                        setRailTemplateOpen(false);
                      }}
                      className="w-full p-2 text-left hover:bg-white/5 rounded-xl text-xs font-sans font-semibold text-zinc-200 transition-colors cursor-pointer"
                    >
                      💼 Resume Outline
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Bottom simple indicator */}
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-mono font-black text-zinc-650 tracking-wider">N</span>
          </div>
        </div>
      )}
      
      {/* 1. CLEAN SIDEBAR LAYOUT (LEFT COLUMN) */}
      <div 
        className={`border-r border-white/5 flex flex-col justify-between h-full min-h-0 overflow-hidden transition-all duration-200 shrink-0 ${
          isSidebarOpen ? 'lg:w-[280px]' : 'hidden'
        } ${
          mobileView === 'sidebar' ? 'flex w-full' : 'hidden lg:flex'
        }`}
        style={{ background: 'rgba(15, 15, 15, 0.45)', backdropFilter: 'blur(15px)' }}
      >
        <div className="flex flex-col gap-4.5 p-4 min-h-0 h-full overflow-hidden">
          
          {/* Sidebar Top Header with Toggle Close */}
          <div className="flex items-center justify-between shrink-0 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {!isActionRailOpen && (
                <button
                  onClick={() => {
                    FocusAudio.playClick();
                    setIsActionRailOpen(true);
                  }}
                  className="hidden lg:flex p-1 rounded-lg text-purple-400 hover:text-purple-300 hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                  title="Asboblar panelini ochish"
                >
                  <Plus className="w-3.5 h-3.5 animate-pulse" />
                </button>
              )}
              <span className="text-[10px] font-black font-sans uppercase tracking-[0.14em] text-zinc-400 select-none truncate">
                Notion boʻlimi
              </span>
            </div>
            <button
              onClick={() => {
                FocusAudio.playClick();
                setIsSidebarOpen(false);
              }}
              className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-cyan-400 hover:bg-white/5 transition-colors cursor-pointer"
              title="Panelni yopish"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Workspace Search Tracker */}
          <div className="relative shrink-0 mt-0.5">
            <Search className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-zinc-550" />
            <input
              type="text"
              placeholder="Qidiruv..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/30 border border-white/5 focus:border-cyan-500/20 rounded-xl pl-9 pr-4 py-2 text-xs font-sans text-zinc-100 placeholder:text-zinc-650 focus:outline-none transition-all"
            />
          </div>

          <div className="flex-grow overflow-y-auto space-y-4.5 pr-1 scrollbar-none">
            
            {/* Meetings Section (Clean interactive meeting notes list without AI details) */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black font-sans uppercase tracking-[0.14em] text-zinc-500 block px-2.5">
                Meetings
              </span>
              <div className="space-y-0.5">
                <div 
                  onClick={() => {
                    FocusAudio.playClick();
                    showToast("Taqvim paneli orqali Google Calendar-ga ulaning.", "info");
                  }}
                  className="w-full p-2 px-2.5 hover:bg-white/3 rounded-xl flex items-center gap-2.5 text-left text-zinc-400 group cursor-pointer transition-colors"
                >
                  <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-zinc-300 block line-clamp-1">Connect your calendar</span>
                  </div>
                </div>
                
                <div 
                  onClick={() => {
                    FocusAudio.playClick();
                    const newId = `meeting-${Date.now()}`;
                    const customMeeting: NotionPage = {
                      id: newId,
                      title: 'Meeting Notes ' + new Date().toLocaleDateString(),
                      emoji: '🗓️',
                      coverColor: 'from-slate-900 to-zinc-950',
                      content: JSON.stringify([
                        { id: 'm-1', type: 'h1', content: '🗓️ Team Standup Note' },
                        { id: 'm-2', type: 'todo', content: 'Complete feature roadmap review', completed: false },
                        { id: 'm-3', type: 'todo', content: 'Deploy glass layouts', completed: true }
                      ]),
                      updatedAt: new Date().toLocaleDateString()
                    };
                    setPages(prev => [...prev, customMeeting]);
                    setActivePageId(newId);
                    setMobileView('editor');
                    showToast("Yangi majlis bayonnomasi yaratildi", "success");
                  }}
                  className="w-full p-2 px-2.5 hover:bg-white/3 rounded-xl flex items-center gap-2.5 text-left text-zinc-400 group cursor-pointer transition-colors"
                >
                  <FilePlus className="w-4 h-4 text-zinc-550 shrink-0" />
                  <span className="text-xs text-zinc-400">New meeting note</span>
                </div>
              </div>
            </div>

            {/* Recents and Folders section */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-2.5 shrink-0">
                <span className="text-[10px] font-black font-sans uppercase tracking-[0.14em] text-zinc-500">Recents & Folders</span>
                <button 
                  onClick={handleAddPage}
                  className="p-1 hover:bg-white/10 text-cyan-455 transition-colors rounded-lg flex items-center gap-1 text-[9px] font-mono uppercase font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-2 px-3 bg-white/2 rounded-xl border border-white/5 flex items-center gap-2">
                <Folder className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="text-[10px] uppercase font-mono text-zinc-400">Main Projects / Private notes</span>
              </div>
            </div>

            {/* Private Section Containing exact screenshot-grade items */}
            <div className="space-y-1">
              <span className="text-[10px] font-black font-sans uppercase tracking-[0.14em] text-zinc-500 block px-2.5 mb-1">
                Private
              </span>
              <div className="space-y-0.5">
                {filteredPages.map((p) => {
                  const isActive = p.id === activePageId;
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        FocusAudio.playClick();
                        setActivePageId(p.id);
                        setMobileView('editor');
                      }}
                      className={`group relative p-2 px-2.5 rounded-xl border flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-white/5 border-white/10 text-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.5)]'
                          : 'bg-transparent border-transparent text-zinc-450 hover:bg-white/2 hover:text-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-8">
                        <span className="text-base shrink-0 filter drop-shadow select-none">{p.emoji}</span>
                        <span className="text-xs font-bold font-sans truncate block">
                          {p.title || 'Sarlavhasiz'}
                        </span>
                      </div>
                      
                      {/* Delete buttons */}
                      <div className="absolute right-2 flex items-center shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        {pages.length > 1 && (
                          <button
                            onClick={(e) => handleDeletePage(p.id, e)}
                            className="p-1 rounded text-zinc-650 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Persistent modern bottom trigger button: 📄 New Page (Ctrl+O) */}
          <div className="shrink-0 pt-2 border-t border-white/5">
            <button
              onClick={handleAddPage}
              className="w-full py-2.5 px-4 bg-zinc-900/40 hover:bg-zinc-900/80 border border-white/5 text-zinc-200 rounded-xl flex items-center justify-between transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="text-base select-none">📄</span>
                <span className="text-xs font-semibold font-sans">New Page</span>
                <span className="text-[9px] text-zinc-550 font-mono bg-white/5 p-0.5 px-1.5 rounded">Ctrl+O</span>
              </div>
              <PenTool className="w-3.5 h-3.5 text-zinc-500 group-hover:text-cyan-400 transition-colors" />
            </button>
          </div>

        </div>
      </div>

      {/* 2. MINIMALIST INFINITE CANVAS (RIGHT COLUMN) */}
      <div className={`overflow-hidden flex flex-col justify-between h-full min-h-0 relative bg-zinc-950/25 transition-all duration-200 flex-grow flex-1 ${
        mobileView === 'editor' ? 'flex w-full' : 'hidden lg:flex'
      }`}>
        {activePage ? (
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* Header top bar displaying breadcrumbs and star options requested */}
            <div className="h-12 border-b border-white/5 flex items-center justify-between px-6 shrink-0 bg-neutral-900/10 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    FocusAudio.playClick();
                    setMobileView('sidebar');
                  }}
                  className="lg:hidden p-1 px-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 font-sans text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer mr-1 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5 animate-pulse" />
                  Roʻyxat
                </button>
                
                {/* Desktop Sidebar Toggle Open Button */}
                {!isSidebarOpen && (
                  <button
                    onClick={() => {
                      FocusAudio.playClick();
                      setIsSidebarOpen(true);
                    }}
                    className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-cyan-400 hover:bg-white/5 transition-colors cursor-pointer mr-1"
                    title="Panelni ochish"
                  >
                    <PanelLeftOpen className="w-4.5 h-4.5 animate-pulse text-zinc-400 hover:text-cyan-400" />
                  </button>
                )}

                {/* Desktop Action Rail Toggle Open Button */}
                {!isActionRailOpen && (
                  <button
                    onClick={() => {
                      FocusAudio.playClick();
                      setIsActionRailOpen(true);
                    }}
                    className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-purple-400 hover:bg-white/5 transition-colors cursor-pointer mr-1"
                    title="Asboblar panelini ochish"
                  >
                    <Plus className="w-4.5 h-4.5 animate-bounce text-zinc-400 hover:text-purple-400" />
                  </button>
                )}

                <div className="hidden lg:flex items-center gap-1">
                  <button className="p-1 rounded hover:bg-white/5 text-zinc-550 hover:text-zinc-350">
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 rounded hover:bg-white/5 text-zinc-550 hover:text-zinc-350">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="hidden lg:block h-4 w-px bg-white/5" />
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-450 uppercase tracking-widest select-none">
                  <span>{activePage.emoji}</span>
                  <span className="truncate max-w-[120px] sm:max-w-none">{activePage.title || 'Sarlavhasiz'}</span>
                  <span className="text-zinc-705">/ Private</span>
                </div>
              </div>

              {/* Utility actions right hand side align */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    FocusAudio.playClick();
                    try {
                      navigator.clipboard.writeText(window.location.href);
                      showToast("Ulashish havolasi buferga nusxalandi!", "success");
                    } catch (err) {
                      showToast("Havolani nusxalashda xatolik yuz berdi.", "warn");
                    }
                  }}
                  className="p-1 px-2.5 text-[10px] bg-white/4 hover:bg-white/10 rounded-lg text-zinc-300 font-bold font-sans flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3 h-3 text-cyan-400" />
                  Share
                </button>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-zinc-450 hover:text-cyan-400 transition-colors">
                  <Link2 className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-zinc-450 hover:text-amber-400 transition-colors">
                  <Star className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-zinc-450 hover:text-zinc-200 transition-colors">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Custom wallpaper aesthetic banner */}
            <img 
              src="https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=1200&q=80"
              alt="Cover Image"
              referrerPolicy="no-referrer"
              className="h-20 w-full object-cover shrink-0 select-none opacity-40 brightness-75"
            />

            {/* Main Interactive Editor Canvas scrollable list */}
            <div className="flex-grow overflow-y-auto px-6 md:px-14 py-8 relative select-text scrollbar-none">
              
              {/* Emoji Anchor layout */}
              <div className="absolute top-2 left-6 md:left-14 z-20">
                <button
                  onClick={() => setEmojiPickerOpen(!emojiPickerOpen)}
                  className="w-11 h-11 rounded-xl bg-zinc-950 border border-white/10 flex items-center justify-center text-xl shadow-xl hover:scale-105 transition-all cursor-pointer relative"
                >
                  {activePage.emoji}
                </button>

                <AnimatePresence>
                  {emojiPickerOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute left-0 top-13 z-40 p-1.5 bg-zinc-950 border border-white/10 rounded-xl shadow-2xl flex gap-1 flex-nowrap"
                    >
                      {DEFAULT_EMOJIS.map((e) => (
                        <button
                          key={e}
                          onClick={() => {
                            FocusAudio.playClick();
                            handleUpdatePageMeta({ emoji: e });
                            setEmojiPickerOpen(false);
                          }}
                          className="p-1 hover:bg-white/10 rounded text-base cursor-pointer transition-colors"
                        >
                          {e}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Seamless Title Input */}
              <div className="pt-8 mb-6 border-b border-white/5 pb-2">
                <input
                  type="text"
                  value={activePage.title === 'Sarlavhasiz' ? '' : activePage.title}
                  onChange={(e) => handleUpdatePageMeta({ title: e.target.value })}
                  placeholder="Sarlavhasiz"
                  className="bg-transparent border-none text-2xl font-black text-white focus:outline-none focus:ring-0 placeholder:text-zinc-750 w-full font-sans tracking-tight leading-none p-0"
                  style={{ color: !activePage.title || activePage.title === 'Sarlavhasiz' ? '#52525b' : '#f4f4f5' }}
                />
              </div>

              {/* List of dynamic content blocks */}
              <div className="space-y-1.5 py-1 select-text">
                {activeBlocks.map((block) => {
                  return (
                    <div 
                      key={block.id} 
                      className="relative group flex items-start gap-2.5 w-full select-text py-0.5"
                    >
                      
                      {/* Left Side icons */}
                      {block.type === 'bullet' && (
                        <div className="flex items-center justify-center h-6 w-5 select-none shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        </div>
                      )}

                      {block.type === 'todo' && (
                        <div className="flex items-center justify-center h-6 w-5 select-none shrink-0">
                          <button
                            onClick={() => handleToggleTodo(block.id)}
                            className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer ${
                              block.completed 
                                ? 'bg-cyan-500 text-zinc-950' 
                                : 'bg-transparent border border-white/20 hover:border-cyan-500/40'
                            }`}
                          >
                            {block.completed && (
                              <Check className="w-3.5 h-3.5 text-zinc-950 stroke-[3.5]" />
                            )}
                          </button>
                        </div>
                      )}

                      {/* Main scalable Text Editor or render block elements */}
                      <div className="flex-1 min-w-0 select-text relative">
                        {block.type === 'database' ? (
                          /* Interactive Rich Grid/Table Render block requested */
                          <div className="my-4 p-4.5 bg-zinc-950/40 border border-white/8 rounded-2xl shadow-xl overflow-hidden backdrop-blur-lg">
                            <div className="flex items-center justify-between mb-3.5">
                              <div className="flex items-center gap-2">
                                <TableIcon className="w-4 h-4 text-cyan-400" />
                                <span className="text-xs font-bold text-zinc-200 font-sans">{block.content}</span>
                              </div>
                              <button 
                                onClick={() => addDatabaseRow(block.id)}
                                className="p-1 px-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-[9px] font-mono text-zinc-300 transition-colors cursor-pointer"
                              >
                                + Add row
                              </button>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-white/5">
                                    <th className="pb-2 text-[10px] font-black uppercase font-mono tracking-wider text-zinc-500">Name</th>
                                    <th className="pb-2 text-[10px] font-black uppercase font-mono tracking-wider text-zinc-500">Status</th>
                                    <th className="pb-2 text-[10px] font-black uppercase font-mono tracking-wider text-zinc-500">Priority</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/2">
                                  {block.dbRows?.map((row) => (
                                    <tr key={row.id}>
                                      <td className="py-2 pr-2">
                                        <input 
                                          type="text" 
                                          value={row.name}
                                          onChange={(e) => handleDatabaseRowChange(block.id, row.id, 'name', e.target.value)}
                                          className="bg-transparent border-none p-0 text-xs text-zinc-200 focus:outline-none focus:ring-0 w-full"
                                        />
                                      </td>
                                      <td className="py-2 pr-2">
                                        <select 
                                          value={row.status}
                                          onChange={(e) => handleDatabaseRowChange(block.id, row.id, 'status', e.target.value)}
                                          className="bg-zinc-900 border-none text-[11px] text-zinc-300 font-sans p-1 focus:outline-none rounded w-full cursor-pointer"
                                        >
                                          <option value="To Do">To Do</option>
                                          <option value="In Progress">In Progress</option>
                                          <option value="Done">Done</option>
                                        </select>
                                      </td>
                                      <td className="py-2">
                                        <select 
                                          value={row.priority}
                                          onChange={(e) => handleDatabaseRowChange(block.id, row.id, 'priority', e.target.value)}
                                          className="bg-zinc-900 border-none text-[11px] text-zinc-300 font-sans p-1 focus:outline-none rounded w-full cursor-pointer"
                                        >
                                          <option value="High">High</option>
                                          <option value="Medium">Medium</option>
                                          <option value="Low">Low</option>
                                        </select>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : block.type === 'form' ? (
                          /* Interactive input form template block requested */
                          <div className="my-4 p-5 bg-zinc-950/40 border border-white/8 rounded-2xl shadow-xl backdrop-blur-lg">
                            <div className="flex items-center gap-2 mb-4">
                              <PenTool className="w-4 h-4 text-purple-400" />
                              <span className="text-xs font-bold text-zinc-200 font-sans">{block.content}</span>
                            </div>
                            
                            {block.formState?.submitted ? (
                              <div className="p-3 bg-emerald-500/10 border border-emerald-500/15 rounded-xl text-center">
                                <Check className="w-5 h-5 text-emerald-400 mx-auto mb-1 animate-bounce" />
                                <span className="text-xs text-emerald-300 font-sans font-bold block">Entry Saved Successfully!</span>
                                <span className="text-[10px] text-zinc-500 font-mono mt-0.5 block">Synced with localStorage database.</span>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div>
                                  <label className="text-[9px] font-mono uppercase tracking-wider text-zinc-500 block mb-1">Your Name</label>
                                  <input 
                                    type="text" 
                                    placeholder="Enter full name"
                                    value={block.formState?.name || ''}
                                    onChange={(e) => handleFormInputChange(block.id, 'name', e.target.value)}
                                    className="w-full bg-zinc-900/40 border border-white/5 focus:border-cyan-500/20 rounded-xl p-2 text-xs text-white placeholder:text-zinc-650 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] font-mono uppercase tracking-wider text-zinc-500 block mb-1">Work Email</label>
                                  <input 
                                    type="email" 
                                    placeholder="Enter work email"
                                    value={block.formState?.email || ''}
                                    onChange={(e) => handleFormInputChange(block.id, 'email', e.target.value)}
                                    className="w-full bg-zinc-900/40 border border-white/5 focus:border-cyan-500/20 rounded-xl p-2 text-xs text-white placeholder:text-zinc-650 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] font-mono uppercase tracking-wider text-zinc-500 block mb-1">Feedback Notes</label>
                                  <textarea 
                                    rows={2}
                                    placeholder="Type your notes or messages..."
                                    value={block.formState?.note || ''}
                                    onChange={(e) => handleFormInputChange(block.id, 'note', e.target.value)}
                                    className="w-full bg-zinc-900/40 border border-white/5 focus:border-cyan-500/20 rounded-xl p-2 text-xs text-white placeholder:text-zinc-650 focus:outline-none resize-none"
                                  ></textarea>
                                </div>
                                <button 
                                  onClick={() => submitFormBlock(block.id)}
                                  className="w-full py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 rounded-xl font-mono text-[10px] font-bold transition-all cursor-pointer"
                                >
                                  Submit Entry Form
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <textarea
                            ref={(el) => {
                              blockRefs.current[block.id] = el;
                              adjustHeight(el);
                            }}
                            value={block.content}
                            onChange={(e) => {
                              handleBlockChange(block.id, e.target.value);
                              adjustHeight(e.target);
                            }}
                            onKeyDown={(e) => handleKeyDown(block.id, e)}
                            onFocus={() => setFocusedBlockId(block.id)}
                            onBlur={() => {
                              setTimeout(() => setFocusedBlockId(null), 120);
                            }}
                            placeholder={
                              block.type === 'h1' 
                                ? 'Heading 1' 
                                : block.type === 'h2' 
                                ? 'Heading 2' 
                                : block.type === 'todo' 
                                ? 'To-do' 
                                : block.type === 'bullet' 
                                ? 'Roʻyxat' 
                                : "Yozish uchun '/' tugmasini bosing..."
                            }
                            rows={1}
                            className={`w-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 p-0 m-0 resize-none overflow-hidden select-text ${
                              block.type === 'h1'
                                ? 'text-lg font-black text-white tracking-tight py-1 font-sans'
                                : block.type === 'h2'
                                ? 'text-sm font-bold text-zinc-200 tracking-tight py-0.5 font-sans'
                                : block.type === 'todo' && block.completed
                                ? 'text-xs text-zinc-650 line-through py-0.5 font-sans leading-relaxed'
                                : 'text-xs text-zinc-200 py-0.5 font-sans leading-relaxed'
                            }`}
                          />
                        )}

                        {/* SLASH COMMAND POP-OVER */}
                        {slashActiveBlockId === block.id && (
                          <div className="absolute left-0 top-full mt-1 z-50 w-60 bg-zinc-950/95 border border-white/10 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.85)] p-1 backdrop-blur-2xl overflow-hidden select-none">
                            <div className="p-1 px-2 text-[8px] font-mono text-zinc-600 uppercase tracking-widest leading-none border-b border-white/5">
                              Blok turini oʻzgartirish
                            </div>
                            <div className="py-1 space-y-0.5 max-h-48 overflow-y-auto scrollbar-none animate-in fade-in slide-in-from-top-1 duration-100">
                              {SLASH_OPTIONS.map((opt) => {
                                const Icon = opt.icon;
                                return (
                                  <button
                                    key={opt.id}
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      transformBlockType(block.id, opt.id as any);
                                    }}
                                    className="w-full p-2 text-left hover:bg-white/5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
                                  >
                                    <div className="p-1.5 rounded-lg bg-zinc-900 border border-white/5 text-cyan-455">
                                      <Icon className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <span className="text-[11px] font-bold text-white font-sans block leading-none">{opt.label}</span>
                                      <span className="text-[9px] text-zinc-550 font-sans block mt-0.5 truncate">{opt.desc}</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>

            {/* 3. FOOTER SMART QUICK-ACTIONS BAR (AI-FREE, LIQUID GLASS DESIGN) */}
            <div className="p-4 shrink-0 border-t border-white/5 flex flex-col items-center justify-center bg-black/15 backdrop-blur-xl relative">
              <span className="text-[9px] font-black font-sans uppercase tracking-[0.2em] text-zinc-500 mb-2">
                Get started with
              </span>
              
              <div 
                className="flex items-center gap-2 bg-neutral-900/60 p-1.5 rounded-2xl border relative z-10 select-none scale-95 md:scale-100"
                style={{ 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  border: '1px solid rgba(255, 255, 255, 0.1)', 
                  backdropFilter: 'blur(10px)' 
                }}
              >
                <button
                  onClick={insertDatabaseBlock}
                  className="px-3.5 py-2 text-[10.5px] font-bold font-sans rounded-xl bg-white/2 hover:bg-white/10 text-zinc-100 flex items-center gap-2 transition-all hover:scale-103 cursor-pointer shadow border border-white/2"
                >
                  <TableIcon className="w-3.5 h-3.5 text-cyan-400" />
                  Database
                </button>

                <button
                  onClick={insertFormBlock}
                  className="px-3.5 py-2 text-[10.5px] font-bold font-sans rounded-xl bg-white/2 hover:bg-white/10 text-zinc-100 flex items-center gap-2 transition-all hover:scale-103 cursor-pointer shadow border border-white/2"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  Form
                </button>

                <div className="relative">
                  <button
                    onClick={() => {
                      FocusAudio.playClick();
                      setTemplateOpen(!templateOpen);
                    }}
                    className="px-3.5 py-2 text-[10.5px] font-bold font-sans rounded-xl bg-white/2 hover:bg-white/10 text-zinc-100 flex items-center gap-2 transition-all hover:scale-103 cursor-pointer shadow border border-white/2"
                  >
                    <PenTool className="w-3.5 h-3.5 text-pink-400" />
                    Templates
                    <ChevronDown className="w-3 h-3 text-zinc-500" />
                  </button>

                  <AnimatePresence>
                    {templateOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute bottom-full left-0 mb-2 z-50 w-44 bg-zinc-950 border border-white/10 rounded-xl p-1 shadow-2xl flex flex-col select-none"
                      >
                        <button 
                          onClick={() => selectTemplate('agenda')}
                          className="w-full p-2 text-left hover:bg-white/5 rounded-lg text-xs font-sans font-semibold text-zinc-200 cursor-pointer"
                        >
                          📝 Weekly Agenda
                        </button>
                        <button 
                          onClick={() => selectTemplate('student')}
                          className="w-full p-2 text-left hover:bg-white/5 rounded-lg text-xs font-sans font-semibold text-zinc-200 cursor-pointer"
                        >
                          🎓 Student Study Plan
                        </button>
                        <button 
                          onClick={() => selectTemplate('resume')}
                          className="w-full p-2 text-left hover:bg-white/5 rounded-lg text-xs font-sans font-semibold text-zinc-200 cursor-pointer"
                        >
                          💼 Resume Outline
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={() => {
                    FocusAudio.playClick();
                    showToast("Qo'shimcha modulli ilovalar tez kunda qo'shiladi!", "info");
                  }}
                  className="px-2.5 py-2 text-[10.5px] font-medium rounded-xl bg-white/2 hover:bg-white/10 text-zinc-100 transition-all hover:scale-103 cursor-pointer shadow border border-white/2"
                >
                  <MoreHorizontal className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-20 text-center h-full">
            <BookOpen className="w-10 h-10 text-zinc-700 mb-3 animate-pulse" />
            <h3 className="font-extrabold text-zinc-400 text-sm">Notion Workspace</h3>
            <p className="text-zinc-650 text-xs mt-1">Sizda sahifalar mavjud emas. Sahifa yaratish tugmasini bosing.</p>
          </div>
        )}
      </div>

      {/* Elegant Toast Announcement Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4.5 py-3 rounded-2xl border shadow-2xl backdrop-blur-2xl select-none ${
              toast.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/25 text-emerald-400'
                : toast.type === 'warn'
                ? 'bg-rose-950/80 border-rose-500/25 text-rose-400'
                : 'bg-zinc-950/80 border-white/10 text-zinc-200'
            }`}
          >
            <div className={`w-2 h-2 rounded-full bg-current ${toast.type === 'success' ? 'animate-pulse' : 'animate-ping'}`} />
            <span className="text-xs font-bold font-sans tracking-wide leading-none">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
