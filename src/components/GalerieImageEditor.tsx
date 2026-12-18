"use client";


import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";

export type EditorMode = "rogner" | "recadrer" | "pivoter" | "redresser";

type Props = {
  mode: EditorMode;
  source: string;
  onCancel: () => void;
  onApply: (file: File) => void;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Impossible de lire cette photographie."));
    image.src = src;
  });
}

async function cropToFile(src: string, area: Area, rotation: number): Promise<File> {
  const image = await loadImage(src);
  const radians = rotation * Math.PI / 180;
  const rotatedWidth = Math.abs(Math.cos(radians) * image.naturalWidth) + Math.abs(Math.sin(radians) * image.naturalHeight);
  const rotatedHeight = Math.abs(Math.sin(radians) * image.naturalWidth) + Math.abs(Math.cos(radians) * image.naturalHeight);
  // Limite les dimensions en mémoire pendant l'édition.
  const scale = Math.min(1, 2400 / Math.max(rotatedWidth, rotatedHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(rotatedWidth * scale));
  canvas.height = Math.max(1, Math.round(rotatedHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Édition graphique indisponible dans ce navigateur.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(radians);
  ctx.drawImage(image, -image.naturalWidth * scale / 2, -image.naturalHeight * scale / 2,
    image.naturalWidth * scale, image.naturalHeight * scale);

  const result = document.createElement("canvas");
  result.width = Math.max(1, Math.round(area.width * scale));
  result.height = Math.max(1, Math.round(area.height * scale));
  const rctx = result.getContext("2d");
  if (!rctx) throw new Error("Impossible de créer le recadrage.");
  rctx.drawImage(canvas, area.x * scale, area.y * scale, area.width * scale, area.height * scale,
    0, 0, result.width, result.height);
  const blob = await new Promise<Blob>((resolve, reject) => {
    result.toBlob((b) => b ? resolve(b) : reject(new Error("Impossible d'exporter l'image.")), "image/jpeg", 0.87);
  });
  if (blob.size > 8 * 1024 * 1024) throw new Error("L'image obtenue dépasse 8 Mo. Rognez davantage.");
  return new File([blob], `oeuvre-retouchee-${Date.now()}.jpg`, { type: "image/jpeg" });
}

 function AdvancedEditor({ source, onCancel, onApply }: Props) {
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [ratio, setRatio] = useState("original");
  const [naturalAspect, setNaturalAspect] = useState(4 / 3);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onCancel, busy]);

  async function apply() {
    if (!area || busy) return;
    setBusy(true);
    setError("");
    try { onApply(await cropToFile(source, area, rotation)); }
    catch (e) { setError(e instanceof Error ? e.message : "Erreur de recadrage."); }
    finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-black/85 p-3 md:p-8" role="presentation">
      <section role="dialog" aria-modal="true" aria-label="Retoucher la photographie"
        className="mx-auto max-w-4xl rounded-2xl bg-white p-4 text-slate-900 shadow-xl md:p-6">
        <h2 className="text-xl font-bold">Recadrer, rogner et pivoter</h2>
        <p className="mt-1 text-sm text-slate-600">Déplacez la photographie, zoomez puis appliquez le cadrage.</p>
        <div className="relative mt-4 h-[44vh] min-h-[220px] max-h-[480px] overflow-hidden rounded-lg bg-slate-900">
          <Cropper
            image={source} crop={position} zoom={zoom} rotation={rotation}
            aspect={ratio === "original" ? naturalAspect : Number(ratio)}
            onCropChange={setPosition} onZoomChange={setZoom}
            onCropComplete={(_percentage, pixels) => setArea(pixels)}
            onMediaLoaded={(size) => setNaturalAspect(size.naturalWidth / size.naturalHeight)}
          />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">Zoom : {zoom.toFixed(1)}×
            <input aria-label="Zoom" type="range" min="1" max="3" step="0.1" value={zoom}
              onChange={e => setZoom(Number(e.target.value))} className="mt-2 w-full" />
          </label>
          <label className="block text-sm font-medium">Rotation : {rotation}°
            <input aria-label="Rotation" type="range" min="-180" max="180" step="1" value={rotation}
              onChange={e => setRotation(Number(e.target.value))} className="mt-2 w-full" />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setRotation(r => r - 90)} className="rounded-lg border px-4 py-2">↶ 90°</button>
          <button type="button" onClick={() => setRotation(r => r + 90)} className="rounded-lg border px-4 py-2">↷ 90°</button>
          <button type="button" onClick={() => { setPosition({x:0,y:0}); setZoom(1); setRotation(0); }} className="rounded-lg border px-4 py-2">Réinitialiser</button>
        </div>
        <div className="mt-4">
          <label htmlFor="ratio-image" className="mr-3 text-sm font-medium">Format de cadrage</label>
          <select id="ratio-image" value={ratio} onChange={e => {
            setRatio(e.target.value);
            setPosition({ x: 0, y: 0 });
            setZoom(1);
          }} className="rounded-lg border p-2">
            <option value="original">Original</option>
            <option value="1">Carré (1:1)</option>
            <option value="1.3333333333333333">4:3</option>
            <option value="1.5">3:2</option>
            <option value="1.7777777777777777">16:9</option>
          </select>
        </div>
        {error && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-red-700">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" disabled={busy} onClick={onCancel} className="rounded-lg border px-5 py-3">Annuler</button>
          <button type="button" disabled={busy || !area} onClick={() => void apply()}
            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {busy ? "Traitement..." : "Appliquer le recadrage"}
          </button>
        </div>
      </section>
    </div>
  );
}

// Découpe libre des marges, avec des poignées sur les quatre bords.
type Edge = "top" | "bottom" | "left" | "right";
type Margins = { top: number; bottom: number; left: number; right: number };
const DEFAULT_MARGINS: Margins = { top: 0, bottom: 0, left: 0, right: 0 };

function RognerEditor({ source, onCancel, onApply }: Omit<Props, "mode">) {
  const [margins, setMargins] = useState<Margins>(DEFAULT_MARGINS);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<Edge | null>(null);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [onCancel, busy]);

  function onMove(event: ReactPointerEvent<HTMLButtonElement>, edge: Edge) {
    if (drag.current !== edge || !imgRef.current) return;
    const bounds = imgRef.current.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));
    const x = clamp((event.clientX - bounds.left) / bounds.width * 100, 0, 100);
    const y = clamp((event.clientY - bounds.top) / bounds.height * 100, 0, 100);
    setMargins(previous => {
      if (edge === "top") return { ...previous, top: clamp(y, 0, 95 - previous.bottom) };
      if (edge === "bottom") return { ...previous, bottom: clamp(100 - y, 0, 95 - previous.top) };
      if (edge === "left") return { ...previous, left: clamp(x, 0, 95 - previous.right) };
      return { ...previous, right: clamp(100 - x, 0, 95 - previous.left) };
    });
  }

  function handle(edge: Edge, style: CSSProperties, symbol: string) {
    return <button type="button" key={edge} aria-label={`Déplacer la poignée ${edge}`}
      title={`Rogner : ${edge}`} style={{ ...style, touchAction: "none" }}
      onPointerDown={event => { drag.current = edge; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={event => onMove(event, edge)}
      onPointerUp={event => { drag.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
      onPointerCancel={() => { drag.current = null; }}
      className="absolute z-20 flex h-8 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize items-center justify-center rounded border-2 border-white bg-slate-950 text-xl font-black leading-none text-white shadow-lg focus:outline focus:outline-2 focus:outline-blue-500"
    >{symbol}</button>;
  }

  async function apply() {
    if (busy || !ready) return;
    setBusy(true);
    setError("");
    try {
      const image = await loadImage(source);
      const w = image.naturalWidth;
      const h = image.naturalHeight;
      const x = margins.left / 100 * w;
      const y = margins.top / 100 * h;
      const cropW = (100 - margins.left - margins.right) / 100 * w;
      const cropH = (100 - margins.top - margins.bottom) / 100 * h;
      const factor = Math.min(1, 2400 / Math.max(cropW, cropH));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(cropW * factor));
      canvas.height = Math.max(1, Math.round(cropH * factor));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Édition graphique indisponible.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, x, y, cropW, cropH, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error("Échec de l'export.")), "image/jpeg", 0.9);
      });
      if (blob.size > 8 * 1024 * 1024) throw new Error("Image trop volumineuse (8 Mo maximum).");
      onApply(new File([blob], `oeuvre-rognee-${Date.now()}.jpg`, { type: "image/jpeg" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de rognage.");
    } finally { setBusy(false); }
  }

  const left = margins.left;
  const top = margins.top;
  const width = 100 - margins.left - margins.right;
  const height = 100 - margins.top - margins.bottom;
  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-black/85 p-3 md:p-8">
      <section role="dialog" aria-modal="true" aria-label="Rogner la photographie"
        className="mx-auto max-w-4xl rounded-2xl bg-white p-4 text-slate-900 shadow-xl md:p-6">
        <h2 className="text-xl font-bold">✂️ Rogner la photographie</h2>
        <p className="mt-2 text-sm text-slate-600">Faites glisser les poignées noires vers l'intérieur : celle du haut supprime le fond supérieur et celle du bas le fond inférieur. Les bords grisés seront supprimés.</p>
        <div className="mt-5 overflow-auto rounded-lg bg-slate-200 p-5 text-center">
          <div className="relative inline-block max-w-full leading-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={imgRef} src={source} alt="Image à rogner" onLoad={() => setReady(true)}
              onError={() => setError("Impossible de charger cette photographie.")}
              className="block max-h-[55vh] max-w-full object-contain" draggable={false} />
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `linear-gradient(to bottom, rgba(0,0,0,.55) 0 ${top}%, transparent ${top}% ${top + height}%, rgba(0,0,0,.55) ${top + height}% 100%)`
            }} />
            <div className="absolute pointer-events-none bg-black/55" style={{ left: 0, top: `${top}%`, width: `${left}%`, height: `${height}%` }} />
            <div className="absolute pointer-events-none bg-black/55" style={{ left: `${left + width}%`, top: `${top}%`, right: 0, height: `${height}%` }} />
            <div className="absolute pointer-events-none border-2 border-white" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} />
            {handle("top", { left: `${left + width / 2}%`, top: `${top}%` }, "━")}
            {handle("bottom", { left: `${left + width / 2}%`, top: `${top + height}%` }, "━")}
            <button type="button" aria-label="Poignée gauche" title="Rogner à gauche"
              style={{ left: `${left}%`, top: `${top + height / 2}%`, touchAction: "none" }}
              onPointerDown={e => { drag.current = "left"; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={e => onMove(e, "left")}
              onPointerUp={e => { drag.current = null; e.currentTarget.releasePointerCapture(e.pointerId); }}
              onPointerCancel={() => { drag.current = null; }}
              className="absolute z-20 flex h-12 w-8 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded border-2 border-white bg-slate-950 text-white shadow-lg">┃</button>
            <button type="button" aria-label="Poignée droite" title="Rogner à droite"
              style={{ left: `${left + width}%`, top: `${top + height / 2}%`, touchAction: "none" }}
              onPointerDown={e => { drag.current = "right"; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={e => onMove(e, "right")}
              onPointerUp={e => { drag.current = null; e.currentTarget.releasePointerCapture(e.pointerId); }}
              onPointerCancel={() => { drag.current = null; }}
              className="absolute z-20 flex h-12 w-8 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded border-2 border-white bg-slate-950 text-white shadow-lg">┃</button>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-600">Haut : {Math.round(margins.top)} % · Bas : {Math.round(margins.bottom)} % · Gauche : {Math.round(margins.left)} % · Droite : {Math.round(margins.right)} %</p>
        <button type="button" disabled={busy} onClick={() => setMargins(DEFAULT_MARGINS)} className="mt-3 rounded-lg border px-4 py-2">Réinitialiser</button>
        {error && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-red-700">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" disabled={busy} onClick={onCancel} className="rounded-lg border px-5 py-3">Annuler</button>
          <button type="button" disabled={busy || !ready} onClick={() => void apply()}
            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {busy ? "Traitement..." : "Appliquer le rognage"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function GalerieImageEditor(props: Props) {
  return props.mode === "rogner"
    ? <RognerEditor source={props.source} onCancel={props.onCancel} onApply={props.onApply} />
    : <AdvancedEditor {...props} />;
}
