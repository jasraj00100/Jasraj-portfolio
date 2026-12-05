import { useEffect, useRef, useState } from 'react';

export function ImageCropModal({
  imageSrc,
  onCancel,
  onSave,
}: {
  imageSrc: string;
  onCancel: () => void;
  onSave: (blob: Blob) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    if (!loaded || !imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0c1425';
    ctx.fillRect(0, 0, size, size);

    const img = imgRef.current;
    const baseScale = Math.max(size / img.width, size / img.height);
    const scale = baseScale * zoom;
    const w = img.width * scale;
    const h = img.height * scale;
    const x = (size - w) / 2 + offsetX;
    const y = (size - h) / 2 + offsetY;

    ctx.drawImage(img, x, y, w, h);
  }, [loaded, zoom, offsetX, offsetY]);

  const handleApply = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob(
      (blob) => {
        if (blob) onSave(blob);
      },
      'image/webp',
      0.9,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#2b3b5e] bg-[#111a2e] p-6 shadow-2xl">
        <h3 className="font-display text-lg font-semibold">Crop &amp; Adjust Profile Picture</h3>
        <p className="mt-1 text-xs text-[#a5b1cd]">Drag the image to position and use the slider to zoom.</p>

        <div className="mt-4 flex justify-center">
          <div className="relative overflow-hidden rounded-full border-2 border-[#7db2ff] shadow-lg">
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              onPointerDown={(e) => {
                setDragging(true);
                dragStart.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                setOffsetX(dragStart.current.ox + (e.clientX - dragStart.current.x));
                setOffsetY(dragStart.current.oy + (e.clientY - dragStart.current.y));
              }}
              onPointerUp={() => setDragging(false)}
              className="h-64 w-64 cursor-grab touch-none active:cursor-grabbing"
            />
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex justify-between text-xs text-[#a5b1cd]">
            <span>Zoom</span>
            <span>{Math.round(zoom * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-[#7db2ff]"
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-sm text-[#a5b1cd] hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-lg bg-[#7db2ff] px-4 py-2 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]"
          >
            Apply &amp; Save
          </button>
        </div>
      </div>
    </div>
  );
}
