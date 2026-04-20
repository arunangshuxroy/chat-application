import React, { useRef, useState, useEffect, useCallback } from 'react';
import { IoClose, IoArrowUndo, IoTrash, IoSend } from 'react-icons/io5';

const COLORS = ['#ffffff', '#ff4444', '#44ff44', '#4488ff', '#ffcc00', '#ff66ff', '#00ffff', '#ff8800'];
const STROKE_WIDTHS = [2, 4, 6, 10];

const DrawingCanvas = ({ onSend, onClose }) => {
    const canvasRef = useRef(null);
    const ctxRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#ffffff');
    const [strokeWidth, setStrokeWidth] = useState(4);
    const [history, setHistory] = useState([]);
    const [hasDrawn, setHasDrawn] = useState(false);

    // Initialize canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        // High-DPI support
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        // Dark background like a chalkboard
        ctx.fillStyle = '#1e1e2e';
        ctx.fillRect(0, 0, rect.width, rect.height);
        ctxRef.current = ctx;
        // Save initial state
        saveToHistory();
        // eslint-disable-next-line
    }, []);

    // Update stroke style when color/width changes
    useEffect(() => {
        if (ctxRef.current) {
            ctxRef.current.strokeStyle = color;
            ctxRef.current.lineWidth = strokeWidth;
        }
    }, [color, strokeWidth]);

    const saveToHistory = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        setHistory(prev => [...prev, canvas.toDataURL()]);
    };

    const getPos = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        if (e.touches) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        return {
            x: e.nativeEvent.offsetX,
            y: e.nativeEvent.offsetY
        };
    };

    const startDrawing = useCallback((e) => {
        e.preventDefault();
        const ctx = ctxRef.current;
        const { x, y } = getPos(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    }, []);

    const draw = useCallback((e) => {
        e.preventDefault();
        if (!isDrawing) return;
        const ctx = ctxRef.current;
        const { x, y } = getPos(e);
        ctx.lineTo(x, y);
        ctx.stroke();
        setHasDrawn(true);
    }, [isDrawing]);

    const stopDrawing = useCallback((e) => {
        if (e) e.preventDefault();
        if (isDrawing) {
            ctxRef.current.closePath();
            setIsDrawing(false);
            saveToHistory();
        }
    }, [isDrawing]);

    const handleUndo = () => {
        if (history.length <= 1) return;
        const newHistory = [...history];
        newHistory.pop(); // remove current
        const lastState = newHistory[newHistory.length - 1];
        setHistory(newHistory);

        const img = new Image();
        img.onload = () => {
            const canvas = canvasRef.current;
            const ctx = ctxRef.current;
            const rect = canvas.getBoundingClientRect();
            ctx.clearRect(0, 0, rect.width, rect.height);
            ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = lastState;
    };

    const handleClear = () => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;
        const rect = canvas.getBoundingClientRect();
        ctx.fillStyle = '#1e1e2e';
        ctx.fillRect(0, 0, rect.width, rect.height);
        // Reset stroke style after fill
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        setHasDrawn(false);
        saveToHistory();
    };

    const handleSend = () => {
        if (!hasDrawn) return;
        const canvas = canvasRef.current;

        // Scale down to a smaller canvas and export as compressed JPEG
        // to keep file size within limits
        const maxWidth = 400;
        const maxHeight = 200;
        const rect = canvas.getBoundingClientRect();
        const scale = Math.min(maxWidth / rect.width, maxHeight / rect.height, 1);
        
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.round(rect.width * scale);
        offscreen.height = Math.round(rect.height * scale);
        const offCtx = offscreen.getContext('2d');
        
        // Draw the original canvas content scaled down
        offCtx.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);
        
        // Export as JPEG with compression (quality 0.6) for much smaller size
        const dataUrl = offscreen.toDataURL('image/jpeg', 0.6);
        const base64 = dataUrl.split(',')[1];
        const fileSize = Math.round((base64.length * 3) / 4);

        onSend({
            data: base64,
            fileName: `handwriting_${Date.now()}.jpg`,
            fileType: 'image/jpeg',
            fileSize: fileSize
        });
    };

    return (
        <div className='drawing-canvas-overlay'>
            <div className='drawing-canvas-container'>
                {/* Header */}
                <div className='flex items-center justify-between px-4 py-2 bg-zinc-900 rounded-t-xl'>
                    <div className='flex items-center gap-2'>
                        <span className='text-lg'>✍️</span>
                        <span className='text-white font-medium text-sm'>Handwriting Mode</span>
                    </div>
                    <button onClick={onClose} className='text-gray-400 hover:text-white transition-colors'>
                        <IoClose size={22} />
                    </button>
                </div>

                {/* Canvas */}
                <div className='relative bg-[#1e1e2e] border-y border-zinc-700'>
                    <canvas
                        ref={canvasRef}
                        className='drawing-canvas'
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                    />
                    {!hasDrawn && (
                        <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
                            <span className='text-zinc-500 text-sm italic'>Draw something here... ✏️</span>
                        </div>
                    )}
                </div>

                {/* Toolbar */}
                <div className='flex items-center justify-between px-4 py-3 bg-zinc-900 rounded-b-xl'>
                    {/* Colors */}
                    <div className='flex items-center gap-1.5'>
                        {COLORS.map(c => (
                            <button
                                key={c}
                                onClick={() => setColor(c)}
                                className={`w-6 h-6 rounded-full border-2 transition-all duration-150 hover:scale-110 ${
                                    color === c ? 'border-white scale-110' : 'border-zinc-600'
                                }`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>

                    {/* Stroke width */}
                    <div className='flex items-center gap-1.5'>
                        {STROKE_WIDTHS.map(w => (
                            <button
                                key={w}
                                onClick={() => setStrokeWidth(w)}
                                className={`flex items-center justify-center w-7 h-7 rounded-full transition-all ${
                                    strokeWidth === w ? 'bg-zinc-600' : 'hover:bg-zinc-700'
                                }`}
                                title={`${w}px`}
                            >
                                <span
                                    className='rounded-full bg-white'
                                    style={{ width: w + 2, height: w + 2 }}
                                />
                            </button>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className='flex items-center gap-2'>
                        <button onClick={handleUndo} className='text-gray-400 hover:text-yellow-400 transition-colors' title='Undo'>
                            <IoArrowUndo size={20} />
                        </button>
                        <button onClick={handleClear} className='text-gray-400 hover:text-red-400 transition-colors' title='Clear'>
                            <IoTrash size={18} />
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={!hasDrawn}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                                hasDrawn
                                    ? 'bg-green-600 hover:bg-green-500 text-white'
                                    : 'bg-zinc-700 text-zinc-500 cursor-not-allowed'
                            }`}
                        >
                            <IoSend size={14} />
                            <span>Send</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DrawingCanvas;
