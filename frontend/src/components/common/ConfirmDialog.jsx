import Modal from "./Modal";

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, danger = true }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-sm">
      <p className="text-zinc-400 text-sm mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button className="btn-secondary" onClick={onCancel}>Cancelar</button>
        <button className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm}>Confirmar</button>
      </div>
    </Modal>
  );
}
