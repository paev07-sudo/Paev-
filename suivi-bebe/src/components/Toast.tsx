import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

interface ToastMsg { id: number; text: string; action?: { label: string; run: () => void } }
const Ctx = createContext<(t: Omit<ToastMsg, 'id'>) => void>(() => {})

export function useToast() { return useContext(Ctx) }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const show = useCallback((t: Omit<ToastMsg, 'id'>) => {
    clearTimeout(timer.current)
    setMsg({ ...t, id: Date.now() })
    timer.current = setTimeout(() => setMsg(null), 5000)
  }, [])
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none pt-safe fixed inset-x-0 top-0 z-50 flex justify-center px-4">
        <AnimatePresence>
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ y: -30, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -20, opacity: 0 }}
              className="pointer-events-auto flex items-center gap-4 mt-1 rounded-2xl bg-[#262a40]/90 px-4 py-3 text-[15px] shadow-2xl ring-1 ring-white/15 backdrop-blur-xl"
            >
              <span>{msg.text}</span>
              {msg.action && (
                <button className="font-semibold text-indigo-300 active:opacity-60" onClick={() => { msg.action!.run(); setMsg(null) }}>
                  {msg.action.label}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}
