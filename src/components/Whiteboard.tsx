import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Edit2, 
  Trash2, 
  Eraser, 
  Square, 
  Circle, 
  Minus, 
  Sparkles,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Grid,
  ChevronUp,
  ChevronDown,
  BookOpen
} from 'lucide-react';
import { FocusAudio } from '../utils/audio';

type ToolType = 'pen' | 'highlighter' | 'eraser' | 'line' | 'circle' | 'square';
type GridType = 'blank' | 'grid' | 'lined';

interface DrawPoint {
  x: number;
  y: number;
}

interface DrawPath {
  id: string;
  tool: ToolType;
  color: string;
  thickness: number;
  points: DrawPoint[];
}

export const Whiteboard: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Design configuration state
  const [tool, setTool] = useState<ToolType>('pen');
  const [color, setColor] = useState<string>('#06b6d4'); // Default to glowing Cyan
  const [thickness, setThickness] = useState<number>(3); // Standard default thickness
  const [gridBackground, setGridBackground] = useState<GridType>('grid');
  const [isToolbarCollapsed, setIsToolbarCollapsed] = useState<boolean>(false);
  
  // Undo / Redo active path history stacks
  const [paths, setPaths] = useState<DrawPath[]>([]);
  const [redoStack, setRedoStack] = useState<DrawPath[]>([]);

  // Internal drawing session variables
  const isDrawing = useRef<boolean>(false);
  const activePathPoints = useRef<DrawPoint[]>([]);
  const currentPathId = useRef<string | null>(null);

  // Quick Preset options
  const colorPresets = [
    { value: '#ffffff', label: 'Oq' },
    { value: '#06b6d4', label: 'Neon Cyan' },
    { value: '#10b981', label: 'Emerald' },
    { value: '#facc15', label: 'Lemon Yellow' },
    { value: '#ef4444', label: 'Coral Red' },
    { value: '#a855f7', label: 'Amethyst' }
  ];

  const thicknessPresets = [
    { value: 2.5, label: 'Nozik' },
    { value: 5.5, label: 'Oʻrtacha' },
    { value: 11, label: 'Qalin' }
  ];

  // Helper to get exact localized pointer coordinates calibrated for High-DPI screen dimensions
  const getCoordinates = (e: MouseEvent | TouchEvent): DrawPoint => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Redraw the entire path collections cleanly keeping resolution & scaling
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear buffer
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw saved path sequences
    paths.forEach(path => {
      drawPathOnCtx(ctx, path);
    });

    // Draw active drawing pen state in real-time
    if (isDrawing.current && activePathPoints.current.length > 0) {
      const activePath: DrawPath = {
        id: currentPathId.current || 'active',
        tool,
        color,
        thickness,
        points: activePathPoints.current
      };
      drawPathOnCtx(ctx, activePath);
    }
  };

  // Continuous curve line drawing algorithms (Quadratic interpolation)
  const drawPathOnCtx = (ctx: CanvasRenderingContext2D, path: DrawPath) => {
    const pts = path.points;
    if (pts.length === 0) return;

    ctx.save();
    ctx.beginPath();

    // Context brush composite modes selection
    if (path.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = path.thickness * 4;
    } else if (path.tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = path.thickness * 4.5;
      ctx.strokeStyle = `${path.color}35`; // Translucent glow ink overlay
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = path.thickness;
      ctx.strokeStyle = path.color;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (path.tool === 'pen' || path.tool === 'highlighter' || path.tool === 'eraser') {
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = path.tool === 'eraser' ? 'rgba(0,0,0,1)' : (path.tool === 'highlighter' ? `${path.color}35` : path.color);
        ctx.fill();
      } else if (pts.length === 2) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.stroke();
      } else {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 2; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        // Gracefully connect the final terminal strokes
        ctx.quadraticCurveTo(
          pts[pts.length - 2].x,
          pts[pts.length - 2].y,
          pts[pts.length - 1].x,
          pts[pts.length - 1].y
        );
        ctx.stroke();
      }
    } else {
      // Geometric Shapes
      const start = pts[0];
      const end = pts[pts.length - 1];
      
      if (path.tool === 'line') {
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      } else if (path.tool === 'circle') {
        const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
        ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (path.tool === 'square') {
        const width = end.x - start.x;
        const height = end.y - start.y;
        ctx.rect(start.x, start.y, width, height);
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  // Adjust high resolution scale and preserve canvas on window/main panel updates
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Lock correct drawing backing scale matching high-DPI screens
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
      
      // Perform loss-free high resolution redraw immediately
      redrawCanvas();
    };

    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });

    observer.observe(container);
    resizeCanvas(); // Trigger first setup

    return () => {
      observer.disconnect();
    };
  }, [paths, tool, color, thickness]);

  // --- STRICT CANVAS DRAWING INTERACTION LOOPS ---

  const handleStartDrawing = (e: MouseEvent | TouchEvent) => {
    isDrawing.current = true;
    const pt = getCoordinates(e);
    activePathPoints.current = [pt];
    currentPathId.current = Date.now().toString();
  };

  const handleMoveDrawing = (e: MouseEvent | TouchEvent) => {
    if (!isDrawing.current) return;
    const pt = getCoordinates(e);
    
    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      activePathPoints.current.push(pt);
      
      // Fast incremental updates - directly render latest quadratic line increments for fluid feedback
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        redrawCanvas();
      }
    } else {
      // Shapes only require initial click and active cursor endpoint
      activePathPoints.current = [activePathPoints.current[0], pt];
      redrawCanvas();
    }
  };

  const handleStopDrawing = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    if (activePathPoints.current.length > 0) {
      const newPath: DrawPath = {
        id: currentPathId.current || Date.now().toString(),
        tool,
        color,
        thickness,
        points: [...activePathPoints.current]
      };

      setPaths(prev => [...prev, newPath]);
      setRedoStack([]); // Clear redo stack on new stroke insertion
    }

    activePathPoints.current = [];
    currentPathId.current = null;
  };

  // --- DYNAMICALLY BIND ACTIVE NON-PASSIVE TOUCH TO PREVENT SCROLL (ABSOLUTE RIGIDITY) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1) return; // Allow pinch zooming if custom
      e.preventDefault();
      handleStartDrawing(e);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) return;
      e.preventDefault();
      handleMoveDrawing(e);
    };

    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      handleStopDrawing();
    };

    // Force non-passive to fully block scrolling, zooming, or window wiggles
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });

    // Also block context menus on long touch
    const onContextMenu = (e: Event) => e.preventDefault();
    canvas.addEventListener('contextmenu', onContextMenu);

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, [tool, color, thickness, paths]);

  // Bind Mouse fallbacks cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return; // Left click only
      handleStartDrawing(e);
    };

    const onMouseMove = (e: MouseEvent) => {
      handleMoveDrawing(e);
    };

    const onMouseUp = () => {
      handleStopDrawing();
    };

    const onMouseLeave = () => {
      handleStopDrawing();
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [tool, color, thickness, paths]);

  // --- ACTIONS HANDLERS ---

  const handleUndo = () => {
    if (paths.length === 0) return;
    FocusAudio.playClick();
    const lastPath = paths[paths.length - 1];
    setPaths(prev => prev.slice(0, prev.length - 1));
    setRedoStack(prev => [...prev, lastPath]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    FocusAudio.playClick();
    const nextPath = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, prev.length - 1));
    setPaths(prev => [...prev, nextPath]);
  };

  const handleClearAll = () => {
    if (paths.length === 0) return;
    FocusAudio.playClick();
    setRedoStack([]);
    setPaths([]);
  };

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl flex flex-col flex-grow min-h-0 select-none bg-zinc-950/75 border border-white/5">
      
      {/* FLOATING LIQUID-GLASS TOOLBAR AT TOP-CENTER */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 pointer-events-auto">
        <div className={`flex items-center gap-2.5 p-2 px-3 bg-zinc-950/85 border border-white/10 rounded-2xl backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] transition-all ${isToolbarCollapsed ? 'h-11 w-11 justify-center rounded-full' : ''}`}>
          
          {isToolbarCollapsed ? (
            /* Collapsed Single button */
            <button
              onClick={() => {
                FocusAudio.playClick();
                setIsToolbarCollapsed(false);
              }}
              className="h-7 w-7 flex items-center justify-center rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all cursor-pointer"
              title="Asboblar panelini ochish"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          ) : (
            /* Active Full GoodNotes Style Floating Toolbar Controls */
            <div className="flex items-center gap-2 sm:gap-3 flex-nowrap overflow-x-auto max-w-[90vw] scrollbar-none py-0.5">
              
              {/* Left segment toggle indicator */}
              <button
                onClick={() => {
                  FocusAudio.playClick();
                  setIsToolbarCollapsed(true);
                }}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-all cursor-pointer shrink-0"
                title="Paneli qisqartirish"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>

              <div className="h-4.5 w-[1px] bg-white/10 shrink-0" />

              {/* Background switch icon */}
              <div className="flex items-center bg-zinc-900/60 p-0.5 rounded-xl border border-white/5 shrink-0">
                {[
                  { id: 'blank', label: 'Oddiy' },
                  { id: 'grid', label: 'Kataklik' },
                  { id: 'lined', label: 'Chiziqli' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      FocusAudio.playClick();
                      setGridBackground(item.id as GridType);
                    }}
                    className={`px-2.5 py-1 text-[9.5px] font-mono rounded-lg transition-all cursor-pointer ${
                      gridBackground === item.id
                        ? 'bg-zinc-800 border border-zinc-700/60 text-cyan-400 font-bold'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {item.id === 'blank' ? 'Oq' : item.id === 'grid' ? 'Matem' : 'Satr'}
                  </button>
                ))}
              </div>

              <div className="h-4.5 w-[1px] bg-white/10 shrink-0" />

              {/* Tool selects */}
              <div className="flex items-center gap-0.5 bg-zinc-900/40 p-0.5 rounded-xl shrink-0">
                {[
                  { id: 'pen', icon: <Edit2 className="w-3.5 h-3.5" />, label: 'Qalam' },
                  { id: 'highlighter', icon: <Sparkles className="w-3.5 h-3.5 text-yellow-500" />, label: 'Marker' },
                  { id: 'eraser', icon: <Eraser className="w-3.5 h-3.5" />, label: 'Oʻchirgich' },
                  { id: 'line', icon: <Minus className="w-3.5 h-3.5" />, label: 'Chiziq' },
                  { id: 'circle', icon: <Circle className="w-3.5 h-3.5" />, label: 'Aylana' },
                  { id: 'square', icon: <Square className="w-3.5 h-3.5" />, label: 'Toʻrtburchak' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      FocusAudio.playClick();
                      setTool(t.id as ToolType);
                    }}
                    className={`p-1.5 px-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      tool === t.id
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20 font-bold scale-[1.03]'
                        : 'text-zinc-450 hover:text-zinc-200 hover:bg-white/5 border border-transparent'
                    }`}
                    title={t.label}
                  >
                    {t.icon}
                  </button>
                ))}
              </div>

              <div className="h-4.5 w-[1px] bg-white/10 shrink-0" />

              {/* Preset Color Selection circles */}
              <div className="flex items-center gap-1 shrink-0">
                {colorPresets.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => {
                      FocusAudio.playClick();
                      setColor(c.value);
                      if (tool === 'eraser') setTool('pen');
                    }}
                    className={`w-5.5 h-5.5 rounded-full border-1.5 transition-all cursor-pointer relative ${
                      color === c.value && tool !== 'eraser'
                        ? 'scale-110 border-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.5)]'
                        : 'border-zinc-800 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                  >
                    {color === c.value && tool !== 'eraser' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.value === '#ffffff' ? '#000000' : '#ffffff' }} />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="h-4.5 w-[1px] bg-white/10 shrink-0" />

              {/* Preset stroke thickness selectors */}
              <div className="flex items-center gap-1 shrink-0">
                {thicknessPresets.map((preset) => {
                  const isSelected = thickness === preset.value;
                  return (
                    <button
                      key={preset.value}
                      onClick={() => {
                        FocusAudio.playClick();
                        setThickness(preset.value);
                      }}
                      className={`px-2 py-0.5 pb-1 rounded-lg border text-[9px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center ${
                        isSelected 
                          ? 'bg-zinc-800 border-zinc-650 text-cyan-400 font-extrabold'
                          : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-350'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span 
                          className="rounded-full bg-current transition-all"
                          style={{ 
                            width: `${Math.max(1.5, preset.value / 2.5)}px`, 
                            height: `${Math.max(1.5, preset.value / 2.5)}px` 
                          }} 
                        />
                        <span className="text-[7.5px] uppercase tracking-tight">{preset.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="h-4.5 w-[1px] bg-white/10 shrink-0" />

              {/* Undo/Redo & Clear operations */}
              <div className="flex items-center gap-0.5 shrink-0">
                {/* Undo */}
                <button
                  onClick={handleUndo}
                  disabled={paths.length === 0}
                  className={`p-1.5 rounded-lg border border-transparent transition-colors cursor-pointer ${
                    paths.length > 0
                      ? 'text-zinc-350 hover:bg-white/5'
                      : 'text-zinc-700 pointer-events-none'
                  }`}
                  title="Orqaga (Undo)"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>

                {/* Redo */}
                <button
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  className={`p-1.5 rounded-lg border border-transparent transition-colors cursor-pointer ${
                    redoStack.length > 0
                      ? 'text-zinc-350 hover:bg-white/5'
                      : 'text-zinc-700 pointer-events-none'
                  }`}
                  title="Oldinga (Redo)"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>

                {/* Trash clear all */}
                <button
                  onClick={handleClearAll}
                  disabled={paths.length === 0}
                  className={`p-1.5 rounded-lg border border-transparent hover:bg-rose-500/10 text-zinc-450 hover:text-rose-400 transition-all cursor-pointer ${
                    paths.length > 0 ? '' : 'text-zinc-700 pointer-events-none'
                  }`}
                  title="Butunlay tozalash"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* BACKPLANE AND CANVAS CONTAINER */}
      <div 
        ref={containerRef}
        className={`w-full flex-grow relative overflow-hidden bg-zinc-950 cursor-crosshair transition-all h-full ${
          gridBackground === 'grid'
            ? 'bg-grid-pattern'
            : gridBackground === 'lined'
            ? 'bg-lined-pattern'
            : 'bg-zinc-950'
        }`}
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block w-full h-full outline-none select-none touch-none bg-transparent"
          style={{ touchAction: 'none' }}
        />

        {/* Subtle high performance SVG inline background pattern loaders */}
        <style dangerouslySetInnerHTML={{__html: `
          .bg-grid-pattern {
            background-color: #0c0c0e;
            background-image: 
              linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
            background-size: 24px 24px;
          }
          .bg-lined-pattern {
            background-color: #0c0c0e;
            background-image: linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px);
            background-size: 100% 28px;
          }
        `}} />

        {/* Ink status and coordinates calibration metrics */}
        <div className="absolute bottom-3 left-4 pointer-events-none select-none text-[8.5px] font-mono text-zinc-650 flex items-center gap-3 bg-zinc-950/40 p-1 px-1.5 rounded-md border border-white/2">
          <span>STYLUS PEN & MULTI-TOUCH ACTIVE</span>
          <span className="opacity-50">•</span>
          <span>{paths.length} SHAPES</span>
          {redoStack.length > 0 && (
            <>
              <span className="opacity-50">•</span>
              <span className="text-cyan-400">{redoStack.length} REDOABLE</span>
            </>
          )}
        </div>
      </div>

    </div>
  );
};
