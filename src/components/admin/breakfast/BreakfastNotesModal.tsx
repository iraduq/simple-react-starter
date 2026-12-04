import React from "react";
import { Field, GhostButton, Modal, PrimaryButton, Textarea } from "../ui";
import type { BreakfastItem } from "./breakfastTypes";

export default function BreakfastNotesModal({
  item,
  draft,
  saving,
  onChangeDraft,
  onClose,
  onSave,
}: {
  item: BreakfastItem | null;
  draft: string;
  saving: boolean;
  onChangeDraft: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title="Notă internă bucătărie / recepție"
      subtitle={
        item ? `${item.room_label} · ${item.guest_name} (${item.service_date})` : undefined
      }
      footer={
        <>
          <GhostButton size="sm" onClick={onClose}>
            Anulează
          </GhostButton>
          <PrimaryButton size="sm" disabled={saving} onClick={onSave}>
            {saving ? "Se salvează..." : "Salvează nota"}
          </PrimaryButton>
        </>
      }
    >
      <Field label="Observații pentru echipa de dimineață (ex: oră livrare, masă rezervată, alergeni)">
        <Textarea
          rows={4}
          value={draft}
          onChange={(e) => onChangeDraft(e.target.value)}
          placeholder="Ex: Masă la geam pregătită la 08:30, omletă fără lactate pentru copil..."
        />
      </Field>
    </Modal>
  );
}
