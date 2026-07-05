import { useEffect } from "react";
import { RiCloseLine } from "react-icons/ri";
import { STATUS_BG_COLORS } from "../constants";
import type { StatusType } from "../types";

interface StatusMessageProps {
  message: string;
  type: StatusType;
  onClose: () => void;
}

export function StatusMessage({ message, type, onClose }: StatusMessageProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${STATUS_BG_COLORS[type]} border-l-4 p-3`}>
      <div className="flex justify-between items-start gap-3">
        <p className="text-[11px] font-mono flex-1">{message}</p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600"
        >
          <RiCloseLine size={14} />
        </button>
      </div>
    </div>
  );
}
