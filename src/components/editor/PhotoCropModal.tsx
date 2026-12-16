"use client";

import * as React from "react";
import { Image as ImageIcon, Trash, UploadSimple, X } from "@phosphor-icons/react";
import type { PhotoConfig } from "@/types/folio";
import { readFileAsDataUrl } from "@/lib/resume/image-utils";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface PhotoCropModalProps {
  open: boolean;
  photo: PhotoConfig;
  onClose: () => void;
  onSave: (nextPhoto: PhotoConfig) => void;
}

export function PhotoCropModal({
  open,
  photo,
  onClose,
  onSave,
}: PhotoCropModalProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const dragStartRef = React.useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const [sourceUrl, setSourceUrl] = React.useState<string | null>(photo.dataUrl);
  const [shape, setShape] = React.useState<PhotoConfig["shape"]>(photo.shape);
  const [zoom, setZoom] = React.useState<number>(photo.zoom || 1);
  const [offsetX, setOffsetX] = React.useState<number>(photo.offsetX || 0);
  const [offsetY, setOffsetY] = React.useState<number>(photo.offsetY || 0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setSourceUrl(photo.dataUrl);
    setShape(photo.shape);
    setZoom(photo.zoom || 1);
    setOffsetX(photo.offsetX || 0);
    setOffsetY(photo.offsetY || 0);
    setErrorMsg(null);
  }, [open, photo]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const url = await readFileAsDataUrl(file);
      setSourceUrl(url);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    } catch {
      setErrorMsg("Не удалось загрузить изображение.");
    }
  };

  const handleSave = async () => {
    if (!sourceUrl) {
      onSave({
        dataUrl: null,
        shape,
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        visible: photo.visible,
      });
      onClose();
      return;
    }

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("decode error"));
        el.src = sourceUrl;
      });

      const outSize = 360;
      const previewSize = 200;
      const scaleFactor = outSize / previewSize;

      const canvas = document.createElement("canvas");
      canvas.width = outSize;
      canvas.height = outSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas error");

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, outSize, outSize);

      const coverScale = Math.max(outSize / img.width, outSize / img.height) * zoom;
      const drawW = img.width * coverScale;
      const drawH = img.height * coverScale;
      const drawX = (outSize - drawW) / 2 + offsetX * scaleFactor;
      const drawY = (outSize - drawH) / 2 + offsetY * scaleFactor;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.88);

      onSave({
        dataUrl: croppedDataUrl,
        shape,
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        visible: true,
      });
      onClose();
    } catch {
      setErrorMsg("Ошибка обработки изображения. Попробуйте другой файл.");
    }
  };

  const frameRadius =
    shape === "circle"
      ? "rounded-full"
      : shape === "rounded"
        ? "rounded-2xl"
        : "rounded-sm";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-crop-title"
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 id="photo-crop-title" className="text-base font-bold text-[var(--text-primary)]">
            Фото профиля и кадрирование
          </h2>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Закрыть">
            <X size={16} />
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => void handleFileChange(e.target.files?.[0])}
        />

        <div className="mt-4 space-y-4">
          {/* Превью кадрирования */}
          <div className="flex flex-col items-center gap-3">
            <div
              onPointerDown={(e) => {
                if (!sourceUrl) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                dragStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  ox: offsetX,
                  oy: offsetY,
                };
              }}
              onPointerMove={(e) => {
                const start = dragStartRef.current;
                if (!start) return;
                const nx = Math.max(-80, Math.min(80, Math.round(start.ox + (e.clientX - start.x))));
                const ny = Math.max(-80, Math.min(80, Math.round(start.oy + (e.clientY - start.y))));
                setOffsetX(nx);
                setOffsetY(ny);
              }}
              onPointerUp={() => {
                dragStartRef.current = null;
              }}
              className={cn(
                "relative flex h-[200px] w-[200px] items-center justify-center overflow-hidden border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] select-none",
                sourceUrl && "cursor-grab active:cursor-grabbing border-solid border-[var(--accent-primary)]",
                frameRadius
              )}
            >
              {sourceUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sourceUrl}
                  alt="Предпросмотр фото"
                  draggable={false}
                  className="h-full w-full object-cover pointer-events-none"
                  style={{
                    transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                  }}
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <ImageIcon size={28} />
                  <span>Выберите фото</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadSimple size={14} />
                <span>{sourceUrl ? "Заменить фото" : "Загрузить фото"}</span>
              </Button>
              {sourceUrl && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600"
                  onClick={() => setSourceUrl(null)}
                >
                  <Trash size={14} />
                  <span>Удалить</span>
                </Button>
              )}
            </div>
          </div>

          {/* Форма рамки */}
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">Форма рамки</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "circle", label: "Круг" },
                  { id: "rounded", label: "Скруглённый" },
                  { id: "rect", label: "Прямоугольник" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setShape(item.id)}
                  className={cn(
                    "h-8 rounded-lg border text-xs font-medium cursor-pointer",
                    shape === item.id
                      ? "border-[var(--accent-primary)] bg-blue-500/8 text-[var(--accent-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ползунки масштаба и сдвига */}
          {sourceUrl && (
            <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Масштаб</span>
                  <span className="font-mono font-semibold">{zoom.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="mt-1 w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Сдвиг X</span>
                    <span className="font-mono">{offsetX}</span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </div>
                <div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Сдвиг Y</span>
                    <span className="font-mono">{offsetY}</span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="mt-1 w-full accent-[var(--accent-primary)]"
                  />
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-xs font-medium text-red-600">{errorMsg}</p>
          )}

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
            <Button variant="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button variant="primary" onClick={() => void handleSave()}>
              Сохранить фото
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
