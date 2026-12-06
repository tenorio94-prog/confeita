"use client";

import { useRef, useState } from "react";
import { Camera, Check, Loader2 } from "lucide-react";
import { compressImageToWebP } from "@/lib/image-compress";
import { CustomSelect } from "./ui/CustomSelect";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  isDemoMode?: boolean;
  onRequireAuth?: () => void;
  presetOptions?: Array<{ value: string; label: string }>;
  aspect?: "square" | "wide";
  maxDimension?: number;
  inputName?: string;
  helperText?: string;
  requiresFormSave?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  isDemoMode = false,
  onRequireAuth,
  presetOptions,
  aspect = "square",
  maxDimension = 1200,
  inputName,
  helperText,
  requiresFormSave = false,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (isDemoMode) {
      onRequireAuth?.();
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const compressed = await compressImageToWebP(file, { maxDimension });
      const fd = new FormData();
      fd.append(
        "file",
        compressed.blob,
        `upload.${compressed.extension}`
      );

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        url?: string;
        sizeBytes?: number;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Não foi possível enviar esta foto.");
        return;
      }

      onChange(data.url);
      const kb = Math.max(
        1,
        Math.round((data.sizeBytes ?? compressed.compressedSize) / 1024)
      );
      setStatusMsg(
        requiresFormSave
          ? `Foto carregada (${kb} KB) · clique em "Salvar configurações" abaixo`
          : `Foto pronta (${kb} KB) · clique em "Salvar" para confirmar`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Não foi possível processar a imagem."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[var(--ink-soft)]">
        {label}
      </label>

      {inputName && <input type="hidden" name={inputName} value={value} />}

      <div className="flex flex-wrap items-center gap-3">
        <div
          className={`bg-[#EFE7DC] rounded-xl overflow-hidden ring-1 ring-black/5 shrink-0 flex items-center justify-center ${
            aspect === "wide" ? "w-24 h-14" : "w-14 h-14"
          }`}
        >
          {value.trim() ? (
            <img
              src={value}
              alt={label}
              width={96}
              height={96}
              className="w-full h-full object-cover"
            />
          ) : (
            <Camera className="w-5 h-5 text-[var(--ink-muted)]" />
          )}
        </div>

        <div className="flex-1 min-w-[180px] space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              if (isDemoMode) {
                onRequireAuth?.();
                return;
              }
              inputRef.current?.click();
            }}
            className="btn-ghost w-full sm:w-auto px-3.5 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Otimizando e enviando...</span>
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>Enviar foto</span>
              </>
            )}
          </button>

          {statusMsg && (
            <p className="text-[11px] font-semibold text-[#1F5B40] flex items-center gap-1">
              <Check className="w-3 h-3" />
              <span>{statusMsg}</span>
            </p>
          )}
          {errorMsg && (
            <p className="text-[11px] font-semibold text-[var(--danger)]">
              {errorMsg}
            </p>
          )}
          {helperText && !statusMsg && !errorMsg && (
            <p className="text-[11px] text-[var(--ink-muted)]">{helperText}</p>
          )}
        </div>
      </div>

      {presetOptions && presetOptions.length > 0 && (() => {
        const matchesPreset = presetOptions.some((o) => o.value === value);
        const selectOptions = matchesPreset
          ? presetOptions
          : [{ value, label: "Foto enviada por você ✓" }, ...presetOptions];
        return (
          <div className="pt-0.5 space-y-1">
            <span className="block text-[11px] font-semibold text-[var(--ink-muted)]">
              Ou escolha uma foto modelo:
            </span>
            <CustomSelect
              name={`${inputName || "image"}-preset`}
              value={value}
              onChange={(next) => {
                setStatusMsg(null);
                setErrorMsg(null);
                onChange(next);
              }}
              ariaLabel="Ou escolher foto modelo"
              options={selectOptions}
            />
          </div>
        );
      })()}
    </div>
  );
}
