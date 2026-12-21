import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState } from "react";

const TOAST_DURATION_MILLISECONDS = 4500;

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextToastId = useRef(1);

  const dismissToast = useCallback((toastId) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== toastId));
  }, []);

  const showToast = useCallback(
    ({ message, tone = "success", actionLabel, onAction }) => {
      const toastId = nextToastId.current++;
      setToasts((currentToasts) => [...currentToasts.slice(-2), { id: toastId, message, tone, actionLabel, onAction }]);
      window.setTimeout(() => dismissToast(toastId), TOAST_DURATION_MILLISECONDS);
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((toast) => {
          const ToneIcon = toast.tone === "error" ? CircleAlert : CircleCheck;
          return (
            <div key={toast.id} className={`toast toast--${toast.tone}`}>
              <ToneIcon className="toast__icon" aria-hidden="true" />
              <span className="toast__message">{toast.message}</span>
              {toast.actionLabel && (
                <button
                  type="button"
                  className="toast__action"
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast(toast.id);
                  }}
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
