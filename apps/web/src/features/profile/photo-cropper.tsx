'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from '@/components/ui/button';

/** The saved picture's side in pixels: plenty for the small icons, and light to store. */
const OUTPUT_SIZE = 256;
/** The square the player frames their photo in, in CSS pixels. */
const STAGE_SIZE = 260;
const MAX_ZOOM = 3;
const JPEG_QUALITY = 0.85;

type Natural = { readonly width: number; readonly height: number };

/** How far the photo is zoomed, and how far its centre is moved from the middle of the square. */
type Frame = { readonly zoom: number; readonly x: number; readonly y: number };

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** Where the photo is drawn on the square: it always covers the square, and zoom scales it up from there. */
const layoutOf = (natural: Natural, { zoom, x, y }: Frame) => {
  const scale = (STAGE_SIZE / Math.min(natural.width, natural.height)) * zoom;
  const drawnWidth = natural.width * scale;
  const drawnHeight = natural.height * scale;
  return {
    scale,
    left: (STAGE_SIZE - drawnWidth) / 2 + x,
    top: (STAGE_SIZE - drawnHeight) / 2 + y,
    drawnWidth,
    drawnHeight,
  };
};

/** Stops the photo being dragged off the square, so the crop is always full. */
const clampFrame = (natural: Natural, frame: Frame): Frame => {
  const { drawnWidth, drawnHeight } = layoutOf(natural, { ...frame, x: 0, y: 0 });
  const maxX = Math.max(0, (drawnWidth - STAGE_SIZE) / 2);
  const maxY = Math.max(0, (drawnHeight - STAGE_SIZE) / 2);
  return { zoom: frame.zoom, x: clamp(frame.x, -maxX, maxX), y: clamp(frame.y, -maxY, maxY) };
};

/** Draws the part of the photo inside the square onto a small canvas and returns it as a JPEG data URL. */
const cropToJpeg = (image: HTMLImageElement, natural: Natural, frame: Frame): string => {
  const { scale, left, top } = layoutOf(natural, frame);
  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas_unavailable');
  const side = STAGE_SIZE / scale;
  context.drawImage(image, -left / scale, -top / scale, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
};

type PhotoCropperProps = {
  readonly file: File;
  readonly isSaving: boolean;
  readonly onCancel: () => void;
  readonly onSave: (photo: string) => void;
};

/** Frame a chosen photo in a square, drag to move it and slide to zoom. Saves the square as a small JPEG. */
export const PhotoCropper = ({ file, isSaving, onCancel, onSave }: PhotoCropperProps) => {
  const [url, setUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<Natural | null>(null);
  const [frame, setFrame] = useState<Frame>({ zoom: 1, x: 0, y: 0 });
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; startY: number; x: number; y: number } | null>(
    null,
  );

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const layout = natural ? layoutOf(natural, frame) : null;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: frame.x,
      y: frame.y,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId || !natural) return;
    const moved = {
      zoom: frame.zoom,
      x: start.x + event.clientX - start.startX,
      y: start.y + event.clientY - start.startY,
    };
    setFrame(clampFrame(natural, moved));
  };

  const endDrag = () => {
    drag.current = null;
  };

  const changeZoom = (zoom: number) => {
    if (!natural) return;
    setFrame((current) => clampFrame(natural, { ...current, zoom }));
  };

  const save = () => {
    if (!imageRef.current || !natural) return;
    onSave(cropToJpeg(imageRef.current, natural, frame));
  };

  if (failed) {
    return (
      <div className="mt-4 rounded-xl bg-pitch-night p-4 text-small">
        <p role="alert">That picture didn’t open. Try a JPEG or PNG.</p>
        <Button className="mt-3" variant="ghost" onClick={onCancel}>
          Choose another
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 grid gap-3 rounded-xl bg-pitch-night p-4 sm:max-w-[316px]">
      <div
        role="img"
        aria-label="Drag to move your photo, then slide to zoom"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative mx-auto size-[260px] max-w-full touch-none cursor-grab overflow-hidden rounded-lg bg-black/30 active:cursor-grabbing"
      >
        {url ? (
          // A picked file is a local blob URL, so next/image's optimiser does not apply.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={imageRef}
            src={url}
            alt=""
            draggable={false}
            onLoad={(event) =>
              setNatural({
                width: event.currentTarget.naturalWidth,
                height: event.currentTarget.naturalHeight,
              })
            }
            onError={() => setFailed(true)}
            className="pointer-events-none absolute max-w-none select-none"
            style={
              layout
                ? { width: layout.drawnWidth, height: layout.drawnHeight, left: layout.left, top: layout.top }
                : { visibility: 'hidden' }
            }
          />
        ) : null}
      </div>
      <label className="grid gap-1 text-caption">
        <span className="font-semibold">Zoom</span>
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={frame.zoom}
          disabled={!natural}
          onChange={(event) => changeZoom(Number(event.currentTarget.value))}
          className="w-full accent-referee"
        />
      </label>
      <p className="text-caption opacity-75">It’s shown in a circle everywhere your picture appears.</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="contrast"
          className="bg-referee text-referee-ink hover:bg-referee/90"
          disabled={!natural || isSaving}
          onClick={save}
        >
          {isSaving ? 'Saving…' : 'Use this photo'}
        </Button>
        <Button
          variant="ghost"
          className="border-chalk/40 text-chalk hover:bg-chalk/10"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};
