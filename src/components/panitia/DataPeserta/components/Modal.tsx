import {
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiAlertLine,
} from "react-icons/ri";
import type { ModalType } from "../types";
import type { JSX } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type: ModalType;
}

const icons: Record<ModalType, JSX.Element> = {
  success: <RiCheckLine className="text-green-500" size={24} />,
  error: <RiErrorWarningLine className="text-red-500" size={24} />,
  info: <RiInformationLine className="text-blue-500" size={24} />,
  warning: <RiAlertLine className="text-amber-500" size={24} />,
};

const borderColors: Record<ModalType, string> = {
  success: "border-green-500",
  error: "border-red-500",
  info: "border-blue-500",
  warning: "border-amber-500",
};

export function Modal({ isOpen, onClose, title, message, type }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative bg-white border-2 border-slate-800 max-w-md w-full border-t-4 ${borderColors[type]}`}
      >
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {icons[type]}
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 transition-colors"
          >
            <RiCloseLine size={20} />
          </button>
        </div>
        <div className="p-6">
          <p className="font-mono text-sm text-slate-600 leading-relaxed">
            {message}
          </p>
        </div>
        <div className="border-t-2 border-slate-800 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
