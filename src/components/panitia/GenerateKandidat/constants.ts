import React from "react";
import {
  RiCheckLine,
  RiErrorWarningLine,
  RiInformationLine,
} from "react-icons/ri";
import type { ModalType, StatusType } from "./types";

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
export const MAX_IMAGE_SIZE_MB = 2;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const MODAL_ICONS: Record<ModalType, React.ReactNode> = {
  success: React.createElement(RiCheckLine, {
    className: "text-green-500",
    size: 24,
  }),
  error: React.createElement(RiErrorWarningLine, {
    className: "text-red-500",
    size: 24,
  }),
  info: React.createElement(RiInformationLine, {
    className: "text-blue-500",
    size: 24,
  }),
  warning: React.createElement(RiErrorWarningLine, {
    className: "text-amber-500",
    size: 24,
  }),
};

export const STATUS_BG_COLORS: Record<StatusType, string> = {
  success: "bg-green-50 border-l-green-500",
  error: "bg-red-50 border-l-red-500",
  info: "bg-blue-50 border-l-blue-500",
};
