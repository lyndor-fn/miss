import React, { useRef, useEffect, useCallback } from 'react';

interface SignatureCanvasProps {
  onSave: (dataUrl: string) => void;
  onClear: () => void;
}

interface SignaturePoint {
  x: number;
  y: number;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({ onSave, onClear }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef<SignaturePoint[][]>([]);
  const currentStrokeRef = useRef<SignaturePoint[]>([]);

  const configureContext = useCallback((ctx: CanvasRenderingContext2D) => {
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    const pixelRatio = rect?.width ? canvas.width / rect.width : 1;

    ctx.strokeStyle = '#1A5C4A';
    ctx.lineWidth = 2 * pixelRatio;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const redrawStrokes = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    configureContext(ctx);

    strokesRef.current.forEach((stroke) => {
      if (stroke.length === 0) return;

      ctx.beginPath();
      stroke.forEach((point, index) => {
        const x = point.x * canvas.width;
        const y = point.y * canvas.height;

        if (index === 0) {
          ctx.moveTo(x, y);
          return;
        }

        ctx.lineTo(x, y);
      });
      ctx.stroke();
    });
  }, [configureContext]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

      const pixelRatio = window.devicePixelRatio || 1;
      const width = parent.clientWidth;
      const height = 150;

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      redrawStrokes();
  }, [redrawStrokes]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', resizeCanvas);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('orientationchange', resizeCanvas);
    };
  }, [resizeCanvas]);

  const getPointFromEvent = (e: React.MouseEvent | React.TouchEvent): SignaturePoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const source = 'touches' in e ? e.touches[0] : e;

    if (!source) return null;

    return {
      x: Math.min(Math.max((source.clientX - rect.left) / rect.width, 0), 1),
      y: Math.min(Math.max((source.clientY - rect.top) / rect.height, 0), 1),
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) {
      e.preventDefault();
    }

    const point = getPointFromEvent(e);
    if (!point) return;

    isDrawingRef.current = true;
    currentStrokeRef.current = [point];
    strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
    redrawStrokes();
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;

    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    currentStrokeRef.current = [];

    if (canvas) {
      onSave(canvas.toDataURL());
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;

    if ('touches' in e) {
      e.preventDefault();
    }

    const point = getPointFromEvent(e);
    if (!point) return;

    currentStrokeRef.current.push(point);
    redrawStrokes();
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      strokesRef.current = [];
      currentStrokeRef.current = [];
      isDrawingRef.current = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onClear();
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs uppercase tracking-widest text-medical-slate opacity-60 font-medium">
        Signature du médecin
      </label>
      <div className="border border-medical-slate/20 rounded-lg bg-white overflow-hidden relative">
        <canvas
          ref={canvasRef}
          className="signature-canvas w-full cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          onTouchCancel={stopDrawing}
        />
        <button
          type="button"
          onClick={clear}
          className="signature-canvas-clear absolute bottom-2 right-2 text-[10px] uppercase tracking-tighter text-medical-blue hover:text-medical-green transition-colors font-bold"
        >
          Effacer
        </button>
      </div>
    </div>
  );
};
