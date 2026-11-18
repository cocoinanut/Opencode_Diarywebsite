"use client";

import { useI18n } from "@/components/LocaleProvider";
import { useRef, useState, useCallback, useEffect } from "react";

interface DrawingCanvasProps {
  onCanvasChange?: (canvas: HTMLCanvasElement) => void;
  width?: number;
  height?: number;
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  lineWidth: number;
  isEraser: boolean;
}

const COLORS = [
  "#000000", "#FF0000", "#FF6600", "#FFD700",
  "#00CC00", "#0066FF", "#9933FF", "#FF69B4",
  "#8B4513", "#FFFFFF",
];

const BRUSH_SIZES = [3, 6, 10, 16, 24];

export default function DrawingCanvas({
  onCanvasChange,
  width = 600,
  height = 450,
}: DrawingCanvasProps) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);

  const redrawCanvas = useCallback(
    (strokeList: Stroke[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const stroke of strokeList) {
        if (stroke.points.length < 2) continue;
        ctx.beginPath();
        ctx.strokeStyle = stroke.isEraser ? "#FFFFFF" : stroke.color;
        ctx.lineWidth = stroke.lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCanvasPoint = useCallback(
    (e: React.MouseEvent | React.TouchEvent): Point => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      let clientX: number, clientY: number;
      if ("touches" in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    },
    []
  );

  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const point = getCanvasPoint(e);
      const stroke: Stroke = {
        points: [point],
        color,
        lineWidth,
        isEraser,
      };
      currentStrokeRef.current = stroke;
      setIsDrawing(true);
    },
    [color, lineWidth, isEraser, getCanvasPoint]
  );

  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      if (!isDrawing || !currentStrokeRef.current) return;

      const point = getCanvasPoint(e);
      currentStrokeRef.current.points.push(point);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const pts = currentStrokeRef.current.points;
      if (pts.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = currentStrokeRef.current.isEraser
        ? "#FFFFFF"
        : currentStrokeRef.current.color;
      ctx.lineWidth = currentStrokeRef.current.lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    },
    [isDrawing, getCanvasPoint]
  );

  const stopDrawing = useCallback(() => {
    if (!isDrawing || !currentStrokeRef.current) return;
    setIsDrawing(false);

    const newStrokes = [...strokes, currentStrokeRef.current];
    setStrokes(newStrokes);
    currentStrokeRef.current = null;

    if (onCanvasChange && canvasRef.current) {
      onCanvasChange(canvasRef.current);
    }
  }, [isDrawing, strokes, onCanvasChange]);

  const handleUndo = useCallback(() => {
    const newStrokes = strokes.slice(0, -1);
    setStrokes(newStrokes);
    redrawCanvas(newStrokes);
    if (onCanvasChange && canvasRef.current) {
      onCanvasChange(canvasRef.current);
    }
  }, [strokes, redrawCanvas, onCanvasChange]);

  const handleClear = useCallback(() => {
    setStrokes([]);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (onCanvasChange) {
      onCanvasChange(canvas);
    }
  }, [onCanvasChange]);

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="rounded-xl border-2 border-gray-200 bg-white cursor-crosshair touch-none shadow-inner w-full max-w-[600px] aspect-[4/3]"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />

      <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-[600px]">
        <div className="flex items-center gap-1.5 bg-white rounded-lg px-2 py-1.5 shadow-sm border border-gray-100">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setIsEraser(false);
              }}
              className={`w-7 h-7 rounded-full transition-all duration-150 ${
                color === c && !isEraser
                  ? "ring-2 ring-offset-2 ring-blue-500 scale-110"
                  : "hover:scale-110"
              } ${c === "#FFFFFF" ? "border border-gray-300" : ""}`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-white rounded-lg px-2 py-1.5 shadow-sm border border-gray-100">
          {BRUSH_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => setLineWidth(size)}
              className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
                lineWidth === size && !isEraser
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
              title={`${size}px`}
            >
              <span
                className="rounded-full bg-current"
                style={{ width: size, height: size }}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsEraser(!isEraser)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isEraser
                ? "bg-yellow-100 text-yellow-700 shadow-sm"
                : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
            }`}
          >
            {t("🧹 橡皮擦")}
          </button>
          <button
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {t("↩ 撤销")}
          </button>
          <button
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-red-500 hover:bg-red-50 border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {t("🗑 清空")}
          </button>
        </div>
      </div>
    </div>
  );
}
