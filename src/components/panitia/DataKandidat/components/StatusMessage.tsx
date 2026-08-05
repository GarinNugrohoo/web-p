import { useEffect } from "react";
import { RiCloseLine } from "react-icons/ri";
import type { StatusType } from "../types";
import { STATUS_DURATION } from "../constans";

interface StatusMessageProps {
  message: string;
  type: StatusType;
  onClose: () => void;
}

const bgColors: Record<StatusType, string> = {
  success: "bg-green-50 border-l-green-500",
  error: "bg-red-50 border-l-red-500",
  info: "bg-blue-50 border-l-blue-500",
};

export function StatusMessage({ message, type, onClose }: StatusMessageProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, STATUS_DURATION);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${bgColors[type]} border-l-4 p-3`}>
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
