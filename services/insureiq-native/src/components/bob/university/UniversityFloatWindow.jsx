import { useEffect, useRef, useState } from 'react';
import { X, Minus, Square, PanelBottom, Maximize2 } from 'lucide-react';
import { createPortal } from 'react-dom';

const DEFAULT_RECT = { x: 90, y: 150, w: 470, h: 500 };
const clampNum = (v, min, max) => Math.max(min, Math.min(max, v));

function clampLive(rect, minWidth, minHeight) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = clampNum(rect.w, minWidth, Math.max(minWidth, vw - 12));
  const h = clampNum(rect.h, minHeight, Math.max(minHeight, vh - 16));
  return {
    x: Math.round(clampNum(rect.x, -w + 140, Math.max(8, vw - 140))),
    y: Math.round(clampNum(rect.y, 0, Math.max(8, vh - 48))),
    w: Math.round(w),
    h: Math.round(h),
  };
}

/**
 * In-app floating window: drag, resize, dock and minimize — never a browser popup.
 * Position and size are owned by the saved workspace layout.
 */
export default function UniversityFloatWindow({
  id, title, icon, visible, onClose, rect, onRectChange,
  minWidth = 320, minHeight = 220, docked = false, onToggleDock, minimized = false, onToggleMinimize,
  zIndex = 30000, onFocus, headerExtra = null, inline = false, theme='dark', children,
}) {
  const [draft, setDraft] = useState(() => ({ ...DEFAULT_RECT, ...(rect || {}) }));
  const [dragging, setDragging] = useState(false);
  const live = useRef(draft);

  useEffect(() => {
    if (dragging) return;
    const next={ ...DEFAULT_RECT, ...(rect || {}) };
    live.current=next;
    setDraft(next);
  }, [rect?.x, rect?.y, rect?.w, rect?.h, dragging]);

  if (!visible) return null;

  const apply = (next) => {
    live.current = next;
    setDraft(next);
  };

  const commit = () => {
    setDragging(false);
    onRectChange?.(clampLive(live.current, minWidth, minHeight));
  };

  const startDrag = (event) => {
    if (event.target.closest('button')) return;
    if (docked || inline) return;
    const start = { x: event.clientX, y: event.clientY, rect: { ...live.current } };
    setDragging(true);
    const move = (e) => apply(clampLive({
      ...start.rect,
      x: start.rect.x + e.clientX - start.x,
      y: start.rect.y + e.clientY - start.y,
    }, minWidth, minHeight));
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      commit();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    event.preventDefault();
  };

  const startResize = (event) => {
    if (docked || inline) return;
    const start = { x: event.clientX, y: event.clientY, rect: { ...live.current } };
    setDragging(true);
    const move = (e) => apply(clampLive({
      ...start.rect,
      w: start.rect.w + e.clientX - start.x,
      h: start.rect.h + e.clientY - start.y,
    }, minWidth, minHeight));
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      commit();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    event.preventDefault();
    event.stopPropagation();
  };

  const node = (
    <div
      className={`iu-float${docked ? ' docked' : ''}${minimized ? ' minimized' : ''}`}
      data-window={id}
      data-theme={theme}
      style={inline ? { position:'relative',left:'auto',top:'auto',width:'100%',height:minimized?'auto':'100%',zIndex:'auto' } : {
        left: draft.x, top: draft.y, width: draft.w, height: minimized ? 'auto' : draft.h, zIndex,
      }}
      onPointerDown={() => onFocus?.(id)}
    >
      <div className="iu-float-head" onPointerDown={inline ? undefined : startDrag}>
        <span className="t">{icon}{title}</span>
        <div className="iu-float-tools">
          {headerExtra}
          {onToggleMinimize && (
            <button type="button" onClick={() => onToggleMinimize(id)} aria-label={minimized ? `Expand ${title}` : `Minimize ${title}`}>
              {minimized ? <Square size={13} /> : <Minus size={13} />}
            </button>
          )}
          {onToggleDock && (
            <button type="button" onClick={() => onToggleDock(id)} aria-label={inline ? `Pop out ${title}` : `Dock ${title}`}>
              {inline ? <Maximize2 size={13} /> : <PanelBottom size={13} />}
            </button>
          )}
          <button type="button" onClick={onClose} aria-label={`Close ${title}`}><X size={15} /></button>
        </div>
      </div>
      {!minimized && <div className="iu-float-body">{children}</div>}
      {!minimized && !docked && !inline && <span className="iu-float-resize" role="presentation" onPointerDown={startResize} />}
    </div>
  );
  return inline ? node : createPortal(node, document.body);
}
