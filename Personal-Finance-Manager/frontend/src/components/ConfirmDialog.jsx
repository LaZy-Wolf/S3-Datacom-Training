import Modal from "./Modal.jsx";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  isConfirming = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} description={message} size="small">
      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="button button--danger"
          onClick={onConfirm}
          disabled={isConfirming}
          aria-busy={isConfirming}
        >
          {isConfirming ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
