"use client";

import Button from "./Button";
import Modal from "./Modal";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  title: string;
  text: string;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  title,
  text,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title}>
    <p className="text-dim">{text}</p>
    <div className="mt-6 grid grid-cols-2 gap-3">
      <Button secondary disabled={isLoading} onClick={onClose}>
        Cancel
      </Button>
      <Button danger disabled={isLoading} onClick={onConfirm}>
        Delete
      </Button>
    </div>
  </Modal>
);

export default ConfirmDialog;
