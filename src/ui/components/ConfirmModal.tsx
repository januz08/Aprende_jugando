export function ConfirmModal({
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
      <div className="card">
        <h3 id="confirmTitle" style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 700 }}>
          {title}
        </h3>
        <p className="sub">{description}</p>
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="btn warn" onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button type="button" className="btn alt" onClick={onCancel}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
