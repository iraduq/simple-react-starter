import React from "react";
import { Field, GhostButton, Modal, PrimaryButton, inputCls } from "../ui";
import type { AdminLoyaltyAccount } from "./loyaltyTypes";

export default function LoyaltyAdjustModal({
  target,
  points,
  setPoints,
  reason,
  setReason,
  saving,
  onClose,
  onConfirm,
}: {
  target: AdminLoyaltyAccount | null;
  points: number;
  setPoints: (n: number) => void;
  reason: string;
  setReason: (s: string) => void;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      title="Alocare / ajustare puncte VIP"
      subtitle={
        target
          ? `Modifici punctele pentru ${target.user_name} (sold curent: ${target.points_balance} pct)`
          : ""
      }
      footer={
        <>
          <GhostButton onClick={onClose}>Anulează</GhostButton>
          <PrimaryButton disabled={saving} onClick={onConfirm}>
            {saving ? "Se salvează..." : "Confirmă tranzacția"}
          </PrimaryButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[100, 250, 500, 1000, -100].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setPoints(preset)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer tabular-nums ${
                points === preset
                  ? "bg-[#0d2c5c] text-white border-[#0d2c5c]"
                  : preset < 0
                    ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70"
                    : "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20 hover:bg-[#d9ecdf]"
              }`}
            >
              {preset > 0 ? `+${preset} pct` : `${preset} pct`}
            </button>
          ))}
        </div>

        <Field label="Valoare puncte (pozitiv pentru acordare, negativ pentru deducere)">
          <input
            type="number"
            className={inputCls}
            value={points}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPoints(Number(e.target.value))}
            placeholder="Ex: 150 sau -50"
          />
        </Field>
        <Field label="Motivul / descrierea tranzacției">
          <input
            type="text"
            className={inputCls}
            value={reason}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReason(e.target.value)}
            placeholder="Ex: Sejur aniversar, Recompensă specială..."
          />
        </Field>
      </div>
    </Modal>
  );
}
