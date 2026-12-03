import { motion } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sound } from '../lib/sound';

type Variant = 'primary' | 'soft' | 'ghost' | 'good' | 'bad' | 'fire';

export function Button({
  variant = 'soft',
  className = '',
  onClick,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={(event) => {
        sound.click();
        onClick?.(event);
      }}
      {...rest}
    />
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>;
}

export function Bar({ value, color = 'var(--primary)', className = '' }: { value: number; color?: string; className?: string }) {
  const pct = Math.max(0, Math.min(1, value || 0)) * 100;
  return (
    <div className={`h-2.5 overflow-hidden rounded-full bg-surface-2 ${className}`} role="progressbar" aria-valuenow={Math.round(pct)}>
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={false} animate={{ width: `${pct}%` }} />
    </div>
  );
}

/** Podporuje **zvýraznění** a `kód`. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
          return (
            <strong key={i} className="hl">
              {part.slice(2, -2)}
            </strong>
          );
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
          return (
            <code key={i} className="code">
              {part.slice(1, -1)}
            </code>
          );
        return part;
      })}
    </>
  );
}

export function Chip({ color, children }: { color?: string; children: ReactNode }) {
  return (
    <span className="chip" style={color ? { color, borderColor: color } : undefined}>
      {children}
    </span>
  );
}

export function Screen({ title, hint, actions, children }: { title: string; hint?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-5xl">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">{title}</h1>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
        </div>
        {actions}
      </header>
      {children}
    </motion.section>
  );
}

/** Dvě kliknutí místo nativního confirm() dialogu. */
export function ConfirmButton({
  armed,
  onArm,
  onConfirm,
  label,
  confirmLabel,
}: {
  armed: boolean;
  onArm: () => void;
  onConfirm: () => void;
  label: ReactNode;
  confirmLabel: string;
}) {
  return (
    <Button variant={armed ? 'bad' : 'ghost'} onClick={armed ? onConfirm : onArm}>
      {armed ? confirmLabel : label}
    </Button>
  );
}
