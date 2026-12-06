"use client";

import { useRef, useState } from "react";
import { Upload, X, ImageIcon } from "lucide-react";

// Reads the picked file, shrinks it (max 800px) and returns a compressed JPEG data URL.
async function toCompressedDataUrl(file: File, max = 800, quality = 0.8): Promise<string> {
  const raw = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file); });
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = raw; });
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export default function ImageUpload({ value, onChange }: { value: string; onChange: (dataUrl: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) { setError("Please choose an image file (JPG, PNG, WEBP)."); return; }
    if (file.size > 8 * 1024 * 1024) { setError("Image is too large (max 8 MB)."); return; }
    setBusy(true);
    try { onChange(await toCompressedDataUrl(file)); }
    catch { setError("Could not read that image. Try another file."); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1">Product Image</label>
      <div className="border-2 border-dashed border-orange-200 rounded-xl p-4 flex flex-col items-center gap-3">
        {value ? (
          <div className="relative w-44 h-44">
            <img src={value} alt="Preview" className="w-full h-full object-cover rounded-lg shadow" />
            <button type="button" onClick={() => onChange("")} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center"><ImageIcon className="w-10 h-10 text-orange-400" /></div>
        )}
        <input ref={inputRef} type="file" accept="image/*" onChange={pick} className="hidden" />
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg hover:bg-orange-200 flex items-center gap-2 disabled:opacity-50">
          <Upload className="w-4 h-4" />{busy ? "Processing..." : value ? "Change Image" : "Upload Image"}
        </button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>
    </div>
  );
}
