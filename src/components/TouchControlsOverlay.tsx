import React, { useEffect, useRef, useState } from 'react';
import { Car, Flame, Hand, Smartphone } from 'lucide-react';

interface TouchControlsOverlayProps {
  visible: boolean;
  isDriving: boolean;
  hasNearbyInteraction: boolean;
  interactionLabel?: string;
  onStickChange: (moveX: number, moveY: number, boost: boolean) => void;
  onCameraDrag: (deltaYaw: number, deltaPitch: number) => void;
  onInteract: () => void;
  onToggleVehicle: () => void;
  onOpenPhone: () => void;
}

/**
 * Native-style iPhone / iPad virtual dual-thumb touch controls:
 *  - Left bottom thumbstick: walk / steer supercar
 *  - Right open region drag: smooth 3D camera orbit
 *  - Right thumb action buttons: Interact [E], Drive [F], Nitro/Sprint, Phone [Tab]
 */
export const TouchControlsOverlay: React.FC<TouchControlsOverlayProps> = ({
  visible,
  isDriving,
  hasNearbyInteraction,
  interactionLabel,
  onStickChange,
  onCameraDrag,
  onInteract,
  onToggleVehicle,
  onOpenPhone,
}) => {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [boosting, setBoosting] = useState(false);
  const stickTouchId = useRef<number | null>(null);
  const stickCenter = useRef({ x: 0, y: 0 });
  const stickVec = useRef({ x: 0, y: 0 });
  const camTouchId = useRef<number | null>(null);
  const camLast = useRef({ x: 0, y: 0 });
  const boostRef = useRef(false);
  const maxRadius = 42;

  useEffect(() => {
    if (!visible) {
      stickTouchId.current = null;
      camTouchId.current = null;
      stickVec.current = { x: 0, y: 0 };
      boostRef.current = false;
      setKnob({ x: 0, y: 0 });
      setBoosting(false);
      onStickChange(0, 0, false);
    }
  }, [visible, onStickChange]);

  if (!visible) return null;

  const pushStick = (nx: number, ny: number, b = boostRef.current) => {
    stickVec.current = { x: nx, y: ny };
    onStickChange(nx, ny, b);
  };

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none select-none"
      style={{
        paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
        paddingLeft: 'max(14px, env(safe-area-inset-left))',
        paddingRight: 'max(14px, env(safe-area-inset-right))',
      }}
    >
      {/* Right-half invisible swipe pad for smooth camera orbit */}
      <div
        className="absolute right-0 top-16 bottom-40 w-1/2 pointer-events-auto"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          if (camTouchId.current !== null) return;
          camTouchId.current = e.pointerId;
          camLast.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (camTouchId.current !== e.pointerId) return;
          const dx = e.clientX - camLast.current.x;
          const dy = e.clientY - camLast.current.y;
          camLast.current = { x: e.clientX, y: e.clientY };
          onCameraDrag(dx * 0.0052, dy * 0.0036);
        }}
        onPointerUp={(e) => {
          if (camTouchId.current === e.pointerId) camTouchId.current = null;
        }}
        onPointerCancel={(e) => {
          if (camTouchId.current === e.pointerId) camTouchId.current = null;
        }}
      />

      {/* Left Virtual Thumbstick */}
      <div
        className="absolute bottom-6 left-5 w-28 h-28 rounded-full border-2 border-amber-300/45 bg-black/35 flex items-center justify-center pointer-events-auto shadow-lg"
        style={{
          touchAction: 'none',
          bottom: 'max(22px, env(safe-area-inset-bottom))',
          left: 'max(18px, env(safe-area-inset-left))',
        }}
        onPointerDown={(e) => {
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          stickTouchId.current = e.pointerId;
          stickCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          const dx = e.clientX - stickCenter.current.x;
          const dy = e.clientY - stickCenter.current.y;
          const dist = Math.hypot(dx, dy);
          const scale = dist > maxRadius ? maxRadius / dist : 1;
          const cx = dx * scale;
          const cy = dy * scale;
          setKnob({ x: cx, y: cy });
          pushStick(cx / maxRadius, -cy / maxRadius);
        }}
        onPointerMove={(e) => {
          if (stickTouchId.current !== e.pointerId) return;
          const dx = e.clientX - stickCenter.current.x;
          const dy = e.clientY - stickCenter.current.y;
          const dist = Math.hypot(dx, dy);
          const scale = dist > maxRadius ? maxRadius / dist : 1;
          const cx = dx * scale;
          const cy = dy * scale;
          setKnob({ x: cx, y: cy });
          pushStick(cx / maxRadius, -cy / maxRadius);
        }}
        onPointerUp={(e) => {
          if (stickTouchId.current !== e.pointerId) return;
          stickTouchId.current = null;
          setKnob({ x: 0, y: 0 });
          pushStick(0, 0);
        }}
        onPointerCancel={(e) => {
          if (stickTouchId.current !== e.pointerId) return;
          stickTouchId.current = null;
          setKnob({ x: 0, y: 0 });
          pushStick(0, 0);
        }}
      >
        <div
          className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-200 to-amber-500 border-2 border-white/70 shadow-md"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Thumb Action Buttons */}
      <div
        className="absolute right-5 bottom-6 flex flex-col items-end gap-2.5 pointer-events-auto"
        style={{
          bottom: 'max(22px, env(safe-area-inset-bottom))',
          right: 'max(18px, env(safe-area-inset-right))',
        }}
      >
        {hasNearbyInteraction && (
          <button
            onClick={onInteract}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-black text-xs tracking-wide shadow-lg flex items-center gap-1.5 active:scale-95"
          >
            <Hand className="w-4 h-4" />
            <span className="max-w-[140px] truncate">{interactionLabel || 'Interact'}</span>
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenPhone}
            aria-label="Open AurumOS Phone"
            className="w-12 h-12 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center active:scale-90"
          >
            <Smartphone className="w-5 h-5 text-cyan-300" />
          </button>

          <button
            onClick={onToggleVehicle}
            aria-label={isDriving ? 'Exit Car' : 'Drive Car'}
            className={`w-13 h-13 rounded-full border-2 flex items-center justify-center active:scale-90 ${
              isDriving
                ? 'bg-rose-500/75 border-rose-200 text-white'
                : 'bg-black/60 border-amber-300/60 text-amber-200'
            }`}
          >
            <Car className="w-5 h-5" />
          </button>

          <button
            aria-label={isDriving ? 'Nitro Boost' : 'Sprint'}
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              boostRef.current = true;
              setBoosting(true);
              pushStick(stickVec.current.x, stickVec.current.y, true);
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerUp={() => {
              boostRef.current = false;
              setBoosting(false);
              pushStick(stickVec.current.x, stickVec.current.y, false);
            }}
            onPointerCancel={() => {
              boostRef.current = false;
              setBoosting(false);
              pushStick(stickVec.current.x, stickVec.current.y, false);
            }}
            className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center font-black text-[10px] tracking-wider active:scale-95 ${
              boosting
                ? 'bg-gradient-to-br from-orange-400 to-rose-500 border-white text-white shadow-[0_0_20px_rgba(251,146,60,0.7)]'
                : 'bg-amber-400/30 border-amber-300 text-amber-100'
            }`}
          >
            <Flame className="w-5 h-5" />
            <span>{isDriving ? 'NITRO' : 'RUN'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
