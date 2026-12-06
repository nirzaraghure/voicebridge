import { useEffect } from 'react';

/**
 * Dwell mode — hover over any button for a moment to activate it.
 * Only enabled on devices with a real pointer (mouse/trackpad) so touch
 * devices keep their normal tap behaviour.
 */
export function useDwell(enabled, delay = 1100) {
  useEffect(() => {
    if (!enabled) return undefined;
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return undefined;

    let timer = null;
    let target = null;

    const clear = () => {
      if (timer) window.clearTimeout(timer);
      timer = null;
      if (target) {
        target.classList.remove('is-dwelling');
        target = null;
      }
    };

    const onPointerOver = (event) => {
      const el = event.target?.closest?.('button, [role="button"]');
      if (!el || el.disabled || el === target) return;
      clear();
      target = el;
      el.classList.add('is-dwelling');
      timer = window.setTimeout(() => {
        const node = target;
        const wasTimer = timer;
        clear();
        if (node && node.isConnected && wasTimer) {
          node.click();
        }
      }, delay);
    };

    const onPointerOut = (event) => {
      const el = event.target?.closest?.('button, [role="button"]');
      if (el && el === target) clear();
    };

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('pointerout', onPointerOut);
    document.addEventListener('pointerdown', clear);
    document.addEventListener('scroll', clear, true);
    document.addEventListener('keydown', clear);

    return () => {
      clear();
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('pointerdown', clear);
      document.removeEventListener('scroll', clear, true);
      document.removeEventListener('keydown', clear);
    };
  }, [enabled, delay]);
}
