"use client";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import Image from "next/image";
import { HiXMark } from "react-icons/hi2";

import IconButton from "@/app/components/IconButton";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, src }) => (
  <Dialog open={isOpen} onClose={onClose} className="relative z-50">
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-black/90 transition duration-200 data-[closed]:opacity-0"
    />
    <div className="fixed inset-0 grid place-items-center p-4">
      <DialogPanel
        transition
        className="transition duration-200 data-[closed]:opacity-0 data-[closed]:scale-95"
      >
        <IconButton
          label="Close photo"
          onClick={onClose}
          className="fixed top-3 right-3 z-10 bg-black/50 text-white hover:bg-black/80"
        >
          <HiXMark size={26} />
        </IconButton>
        <Image
          alt="Photo"
          src={src}
          width={1600}
          height={1600}
          className="w-auto h-auto max-w-full max-h-[88dvh] rounded-2xl"
        />
      </DialogPanel>
    </div>
  </Dialog>
);

export default ImageModal;
