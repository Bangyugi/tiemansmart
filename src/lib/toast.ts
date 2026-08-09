import { ToastItemData, ToastListener, ToastType } from '@/types/toast';

class ToastManager {
  private listeners: Set<ToastListener> = new Set();

  subscribe(listener: ToastListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notify(title: string, description?: string, type: ToastType = 'info', duration = 3500) {
    const id = Math.random().toString(36).substring(2, 9);
    const toastData: ToastItemData = { id, title, description, type, duration };
    this.listeners.forEach((listener) => listener(toastData));
  }

  success(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'success', duration);
  }

  error(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'error', duration);
  }

  warning(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'warning', duration);
  }

  info(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'info', duration);
  }
}

export const toast = new ToastManager();
