"use client";

import { createContext, useCallback, useContext, useState } from "react";

const SUCCESS_DURATION_MS = 6000;

interface Notice {
  id: number;
  tone: "success" | "error";
  text: string;
}

type Notify = (tone: Notice["tone"], text: string) => void;

const NotifyContext = createContext<Notify | null>(null);

export const useNotify = (): Notify => {
  const notify = useContext(NotifyContext);
  if (!notify) throw new Error("useNotify requiere NoticesProvider");
  return notify;
};

let nextId = 0;

export function NoticesProvider({ children }: { children: React.ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);

  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  const notify = useCallback<Notify>(
    (tone, text) => {
      const id = nextId++;
      setNotices((current) => [...current, { id, tone, text }]);
      // Los errores se quedan hasta que alguien los cierra.
      if (tone === "success") {
        setTimeout(() => dismiss(id), SUCCESS_DURATION_MS);
      }
    },
    [dismiss],
  );

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {notices.map((notice) => (
          <div
            key={notice.id}
            role={notice.tone === "error" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-lg p-4 text-white shadow-lg ${
              notice.tone === "error" ? "bg-red-700" : "bg-green-700"
            }`}
          >
            <p className="min-w-0 flex-1 break-words">{notice.text}</p>
            <button
              type="button"
              aria-label="Cerrar aviso"
              onClick={() => dismiss(notice.id)}
              className="cursor-pointer px-1 text-lg leading-none"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </NotifyContext.Provider>
  );
}
