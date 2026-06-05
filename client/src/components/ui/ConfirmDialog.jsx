import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';

const ICON_ACCENT = {
  danger: 'bg-red-500/10 text-red-400',
  primary: 'bg-brand-500/10 text-brand-400',
  amber: 'bg-amber-500/10 text-amber-400',
};

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  loading = false,
  variant = 'danger',
}) {
  const confirmVariant = variant === 'danger' ? 'danger' : 'primary';
  const accent = ICON_ACCENT[variant] || ICON_ACCENT.danger;

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={[
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            accent,
          ].join(' ')}
        >
          <AlertTriangle size={20} />
        </div>
        <p className="pt-1 text-sm leading-relaxed text-slate-300">
          {message}
        </p>
      </div>
    </Modal>
  );
}
