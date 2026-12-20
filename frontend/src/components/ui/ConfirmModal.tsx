// Promise-based imperative confirm: `const ok = await confirm('Approve?')`.
// The modal lives at the root and survives navigation. Angular replica: a ConfirmService
// backed by the CDK Dialog, turning the dialog's close observable into a Promise.

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { useApp } from '../../state/AppContext';

interface ConfirmApi { confirm: (message: string) => Promise<boolean>; }
const ConfirmContext = createContext<ConfirmApi>({ confirm: async () => false });

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const resolver = useRef<(v: boolean) => void>(() => {});
  const { setConfirmDialogOpen } = useApp();

  const confirm = useCallback((msg: string) => {
    setMessage(msg);
    setConfirmDialogOpen(true);
    return new Promise<boolean>((resolve) => { resolver.current = resolve; });
  }, [setConfirmDialogOpen]);

  const close = (result: boolean) => {
    setMessage(null);
    setConfirmDialogOpen(false);
    resolver.current(result);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {message !== null && (
        <div className="modal-backdrop" onClick={() => close(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <p>{message}</p>
            <div className="modal__actions">
              <Button variant="ghost" onClick={() => close(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => close(true)}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
