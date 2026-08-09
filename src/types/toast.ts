export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItemData {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number; // duration in ms, default 3500ms
}

export type ToastListener = (toast: ToastItemData) => void;
