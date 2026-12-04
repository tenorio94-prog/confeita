"use client";

import { useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { addDaysISO } from "@/lib/format";
import { CustomSelect } from "./CustomSelect";

function toBRDisplay(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function toISOFromBR(br: string): string {
  const digits = br.replace(/\D/g, "");
  if (digits.length !== 8) return "";
  const d = Number(digits.slice(0, 2));
  const m = Number(digits.slice(2, 4));
  const y = Number(digits.slice(4, 8));
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return "";
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function maskDateBR(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function PtBrDateField({
  name,
  value: controlledISO,
  defaultValue = "",
  onChangeISO,
  required = false,
  todayISO,
  minISO,
  showQuickChips = false,
  placeholder = "DD/MM/AAAA",
}: {
  name: string;
  value?: string;
  defaultValue?: string;
  onChangeISO?: (iso: string) => void;
  required?: boolean;
  todayISO?: string;
  minISO?: string;
  showQuickChips?: boolean;
  placeholder?: string;
}) {
  const initialISO = controlledISO ?? defaultValue;
  const [text, setText] = useState(toBRDisplay(initialISO));
  const [iso, setIso] = useState(initialISO);

  const effectiveISO = controlledISO !== undefined ? controlledISO : iso;
  const displayText =
    controlledISO !== undefined && toISOFromBR(text) !== controlledISO
      ? toBRDisplay(controlledISO)
      : text;

  function handleInput(raw: string) {
    const masked = maskDateBR(raw);
    setText(masked);
    const parsed = toISOFromBR(masked);
    if (controlledISO === undefined) {
      setIso(parsed);
    }
    if (parsed || masked === "") {
      onChangeISO?.(parsed);
    }
  }

  function applyQuick(targetISO: string) {
    setText(toBRDisplay(targetISO));
    if (controlledISO === undefined) {
      setIso(targetISO);
    }
    onChangeISO?.(targetISO);
  }

  const isBeforeMin = Boolean(effectiveISO && minISO && effectiveISO < minISO);

  return (
    <div className="space-y-1.5">
      <input type="hidden" name={name} value={effectiveISO} />
      <div className="relative">
        <Calendar className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={displayText}
          onChange={(e) => handleInput(e.target.value)}
          required={required}
          pattern="\d{2}/\d{2}/\d{4}"
          title="Informe a data no formato DD/MM/AAAA"
          placeholder={placeholder}
          className={`input-field w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm tabular-nums ${
            isBeforeMin ? "border-[#DC2626] bg-[#FEF2F2]" : ""
          }`}
        />
      </div>
      {showQuickChips && todayISO && (
        <div className="flex flex-nowrap items-center gap-1">
          {[
            { label: "Hoje", offset: 0 },
            { label: "Amanhã", offset: 1 },
            { label: "+2 dias", offset: 2 },
          ].map((preset) => {
            const target = addDaysISO(todayISO, preset.offset);
            const active = effectiveISO === target;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyQuick(target)}
                className={`px-2.5 min-w-[44px] min-h-[28px] rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center cursor-pointer ${
                  active ? "btn-ink" : "btn-ghost"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const TIME_SLOTS_24H = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

export function PtBrTimeField({
  name,
  value,
  defaultValue = "15:00",
  onChange,
}: {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (val: string) => void;
}) {
  const initial = value ?? defaultValue;
  const allTimes = TIME_SLOTS_24H.includes(initial)
    ? TIME_SLOTS_24H
    : [initial, ...TIME_SLOTS_24H];

  return (
    <div className="relative">
      <CustomSelect
        name={name}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        ariaLabel="Horário de entrega ou retirada"
        options={allTimes.map((t) => ({
          value: t,
          label: t,
        }))}
      />
      <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)] pointer-events-none hidden" />
    </div>
  );
}
