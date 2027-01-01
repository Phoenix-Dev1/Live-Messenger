"use client";

import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { HiXMark } from "react-icons/hi2";

import IconButton from "./IconButton";

interface ModalProps {
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => (
  <Dialog open={!!isOpen} onClose={onClose} className="relative z-50">
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-black/50 transition duration-200 data-[closed]:opacity-0"
    />
    <div className="fixed inset-0 overflow-y-auto">
      <div className="flex min-h-full items-end sm:items-center justify-center sm:p-4">
        <DialogPanel
          transition
          className="w-full sm:max-w-md bg-panel text-ink rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl transition duration-200 data-[closed]:opacity-0 data-[closed]:translate-y-6"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <DialogTitle className="text-2xl font-bold tracking-tight">
              {title}
            </DialogTitle>
            <IconButton label="Close" onClick={onClose} className="-mr-2">
              <HiXMark size={24} />
            </IconButton>
          </div>
          {children}
        </DialogPanel>
      </div>
    </div>
  </Dialog>
);

export default Modal;
