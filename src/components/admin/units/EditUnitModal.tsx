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
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
            Status operațional
          </span>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/85 p-1.5 border border-slate-200/80">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setStatus(s.value)}
                className={`rounded-lg py-2.5 text-[12px] font-bold transition cursor-pointer ${
                  status === s.value ? s.btnActive : "text-slate-600 hover:text-[#0f2950] hover:bg-white/80"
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
