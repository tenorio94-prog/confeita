"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ATELIER_PALETTES,
  DEFAULT_SANDBOX,
  isPaletteKey,
  patchSimulatedOrderStatus,
  readSandboxFromStorage,
  slugifyAtelierName,
  writeSandboxToStorage,
  type AtelierSandboxState,
  type PaletteKey,
  type SimulatedOrder,
} from "@/lib/atelier-sandbox";
import type { OrderItemDTO } from "@/lib/types";

export interface NewSimulatedOrderInput {
  customerName: string;
  customerPhone: string;
  deliveryDate: string;
  deliveryTime: string;
  deliveryType: "retirada" | "entrega";
  address: string;
  totalAmount: number;
  notes: string;
  items: OrderItemDTO[];
}

export function useAtelierSandbox() {
  const [state, setState] = useState<AtelierSandboxState>(DEFAULT_SANDBOX);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readSandboxFromStorage();
    const params = new URLSearchParams(window.location.search);
    const qAtelier = params.get("atelier");
    const qPalette = params.get("palette");

    let next = stored;
    let changed = false;

    if (qAtelier && qAtelier.trim()) {
      const trimmed = qAtelier.trim().slice(0, 60);
      next = {
        ...next,
        atelierName: trimmed,
        slug: slugifyAtelierName(trimmed),
      };
      changed = true;
    }
    if (isPaletteKey(qPalette)) {
      next = { ...next, palette: qPalette };
      changed = true;
    }

    setState(next);
    setHydrated(true);
    if (changed) {
      writeSandboxToStorage(next);
    }

    const sync = () => setState(readSandboxFromStorage());
    window.addEventListener("storage", sync);
    window.addEventListener("confeita:sandbox-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("confeita:sandbox-updated", sync);
    };
  }, []);

  const commit = useCallback(
    (updater: (prev: AtelierSandboxState) => AtelierSandboxState) => {
      setState((prev) => {
        const next = updater(prev);
        writeSandboxToStorage(next);
        return next;
      });
    },
    []
  );

  const setAtelierName = useCallback(
    (rawName: string) => {
      commit((prev) => ({
        ...prev,
        atelierName: rawName,
        slug: slugifyAtelierName(rawName),
      }));
    },
    [commit]
  );

  const setPalette = useCallback(
    (palette: PaletteKey) => {
      commit((prev) => ({ ...prev, palette }));
    },
    [commit]
  );

  const setDailyLimit = useCallback(
    (dailyLimit: number) => {
      const clamped = Math.max(1, Math.min(50, Math.round(dailyLimit || 5)));
      commit((prev) => ({ ...prev, dailyLimit: clamped }));
    },
    [commit]
  );

  const addSimulatedOrder = useCallback(
    (input: NewSimulatedOrderInput, minNextSeq = 1050): SimulatedOrder => {
      const current = readSandboxFromStorage();
      const existingNums = current.simulatedOrders
        .map((o) => Number(o.code.replace(/\D/g, "")))
        .filter((n) => Number.isFinite(n));
      const baseFloor = Math.max(1050, minNextSeq - 1);
      const nextNum = Math.max(baseFloor, ...existingNums) + 1;
      const code = `#CF-${nextNum}`;
      const id = `sim_${nextNum}_${Date.now()}`;

      const order: SimulatedOrder = {
        id,
        tenantId: "sandbox",
        customerId: `sim_cust_${nextNum}`,
        code,
        status: "orcamento",
        deliveryDate: input.deliveryDate,
        deliveryTime: input.deliveryTime,
        deliveryType: input.deliveryType,
        address: input.address,
        totalAmount: input.totalAmount,
        depositPaid: 0,
        notes: input.notes,
        source: "catalogo",
        createdAt: new Date().toISOString(),
        items: input.items,
        isSimulated: true,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
      };

      const next: AtelierSandboxState = {
        ...current,
        simulatedOrders: [order, ...current.simulatedOrders],
      };
      setState(next);
      writeSandboxToStorage(next);
      return order;
    },
    []
  );

  const updateSimulatedOrder = useCallback(
    (
      orderId: string,
      patch: Partial<
        Pick<
          SimulatedOrder,
          | "status"
          | "depositPaid"
          | "notes"
          | "deliveryDate"
          | "deliveryTime"
          | "deliveryType"
          | "address"
          | "totalAmount"
        >
      >
    ) => {
      commit((prev) => ({
        ...prev,
        simulatedOrders: prev.simulatedOrders.map((o) =>
          o.id === orderId ? patchSimulatedOrderStatus(o, patch) : o
        ),
      }));
    },
    [commit]
  );

  const deleteSimulatedOrder = useCallback(
    (orderId: string) => {
      commit((prev) => ({
        ...prev,
        simulatedOrders: prev.simulatedOrders.filter((o) => o.id !== orderId),
      }));
    },
    [commit]
  );

  const reserveLink = useCallback(
    (contact: string) => {
      commit((prev) => ({ ...prev, reservedContact: contact.trim() }));
    },
    [commit]
  );

  return {
    ...state,
    hydrated,
    activePalette: ATELIER_PALETTES[state.palette],
    setAtelierName,
    setPalette,
    setDailyLimit,
    addSimulatedOrder,
    updateSimulatedOrder,
    deleteSimulatedOrder,
    reserveLink,
  };
}
