import { useState } from "react";
import type { RoomUnit } from "../../../lib/admin";
import { Field, GhostButton, Modal, PrimaryButton, inputCls } from "../ui";
import { STATUSES, unitLabel } from "./unitsHelpers";

export default function EditUnitModal({
  unit,
  index,
  onClose,
  onSave,
}: {
  unit: RoomUnit;
  index: number;
  onClose: () => void;
  onSave: (payload: { unitNumber: string; status: string }) => Promise<void>;
}) {
  const [unitNumber, setUnitNumber] = useState(unitLabel(unit, index));
  const [status, setStatus] = useState(unit.status || "active");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!unitNumber.trim()) return;
    setSaving(true);
    try {
      await onSave({ unitNumber: unitNumber.trim(), status });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      width="max-w-md"
      title={`Editează unitatea ${unitLabel(unit, index)}`}
      subtitle="Modifică numărul afișat sau starea operațională a unității."
      footer={
        <>
          <GhostButton onClick={onClose}>Anulează</GhostButton>
          <PrimaryButton disabled={saving || !unitNumber.trim()} onClick={() => void handleSave()}>
            {saving ? "Se salvează…" : "Salvează"}
          </PrimaryButton>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Număr unitate">
          <input value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} className={inputCls} />
        </Field>
        <div>
          <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">Status</span>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setStatus(s.value)}
                className={`rounded-lg py-2 text-[11.5px] font-bold transition cursor-pointer ${
                  status === s.value ? s.btnActive : "text-slate-500 hover:text-slate-900 hover:bg-white/70"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
