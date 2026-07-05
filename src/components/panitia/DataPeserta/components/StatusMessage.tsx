// src/components/panitia/DataPeserta/components/StatusMessage.tsx
import { useEffect } from "react";
import { RiCloseLine } from "react-icons/ri";
import type { StatusType } from "../types";

interface StatusMessageProps {
  message: string;
  type: StatusType;
  onClose: () => void;
}

const styles: Record<StatusType, string> = {
  success: "bg-green-50 border-l-green-500 text-green-700",
  error: "bg-red-50 border-l-red-500 text-red-700",
  info: "bg-blue-50 border-l-blue-500 text-blue-700",
  warning: "bg-yellow-50 border-l-yellow-500 text-yellow-700",
};

export function StatusMessage({ message, type, onClose }: StatusMessageProps) {
  useEffect(() => {
    if (type !== "error") {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [type, onClose]);

  return (
    <div className={`${styles[type]} border-l-4 p-3`}>
      <div className="flex justify-between items-start gap-3">
        <p className="text-[11px] font-mono flex-1 whitespace-pre-wrap">
          {message}
        </p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
        >
          <RiCloseLine size={14} />
        </button>
      </div>
    </div>
  );
}
