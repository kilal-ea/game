import { useEffect, useRef, useState } from "react";
import {
  CHARACTER_INPUT,
  resetCharacterInput,
} from "./characterInput";

const buttonBase: React.CSSProperties = {
  width: 58,
  height: 58,
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,.3)",
  background: "rgba(20,25,35,.82)",
  color: "white",
  fontSize: 25,
  fontWeight: 700,
  touchAction: "none",
  userSelect: "none",
  WebkitUserSelect: "none",
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
};

function AnalogStick() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const lastPointer = useRef<number | null>(null);
  const gestureDirection = useRef<{ x: number; y: number } | null>(null);
  const lastGesture = useRef<{ x: number; y: number; time: number } | null>(null);
  const dodgeTriggered = useRef(false);

  const updatePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (lastPointer.current !== event.pointerId) return;

    event.preventDefault();

    const rect = event.currentTarget.getBoundingClientRect();
    const radius = Math.min(rect.width, rect.height) * 0.36;

    let x = (event.clientX - (rect.left + rect.width / 2)) / radius;
    let y = -((event.clientY - (rect.top + rect.height / 2)) / radius);

    const length = Math.sqrt(x * x + y * y);

    if (length > 1) {
      x /= length;
      y /= length;
    }

    setPosition({ x, y });

    const deadzone = 0.14;
    const magnitude = Math.sqrt(x * x + y * y);

    if (magnitude < deadzone) {
      CHARACTER_INPUT.analogX = 0;
      CHARACTER_INPUT.analogY = 0;
      return;
    }

    const direction = {
      x: x / magnitude,
      y: y / magnitude,
    };

    CHARACTER_INPUT.analogX = x;
    CHARACTER_INPUT.analogY = y;

    if (!dodgeTriggered.current) {
      const previous = lastGesture.current;

      if (previous && event.timeStamp - previous.time <= 360) {
        const dot =
          direction.x * previous.x +
          direction.y * previous.y;

        if (dot >= 0.78) {
          CHARACTER_INPUT.dodgeX = direction.x;
          CHARACTER_INPUT.dodgeY = direction.y;
          dodgeTriggered.current = true;
        }
      }

      gestureDirection.current = direction;
    }
  };

  const finishPointer = (event?: React.PointerEvent<HTMLDivElement>) => {
    if (
      event &&
      lastPointer.current !== null &&
      event.pointerId !== lastPointer.current
    ) return;

    const direction = gestureDirection.current;

    if (direction) {
      lastGesture.current = {
        x: direction.x,
        y: direction.y,
        time: event?.timeStamp ?? performance.now(),
      };
    }

    lastPointer.current = null;
    gestureDirection.current = null;
    dodgeTriggered.current = false;

    CHARACTER_INPUT.analogX = 0;
    CHARACTER_INPUT.analogY = 0;

    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      aria-label="Eight direction movement analog"
      onPointerDown={(event) => {
        event.preventDefault();

        if (lastPointer.current !== null) return;

        lastPointer.current = event.pointerId;
        gestureDirection.current = null;
        dodgeTriggered.current = false;

        event.currentTarget.setPointerCapture(event.pointerId);
        updatePointer(event);
      }}
      onPointerMove={updatePointer}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onLostPointerCapture={finishPointer}
      onContextMenu={(event) => event.preventDefault()}
      style={{
        width: 142,
        height: 142,
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,.35)",
        background: "radial-gradient(circle, rgba(55,65,82,.65), rgba(10,14,23,.88))",
        boxShadow: "0 5px 18px rgba(0,0,0,.35), inset 0 0 18px rgba(255,255,255,.06)",
        touchAction: "none",
        userSelect: "none",
        position: "relative",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 88,
          height: 88,
          border: "1px dashed rgba(255,255,255,.16)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: "50%",
          background: "linear-gradient(145deg, #778397, #303b4d)",
          border: "2px solid rgba(255,255,255,.5)",
          boxShadow: "0 3px 10px rgba(0,0,0,.45)",
          transform: `translate(${position.x * 42}px, ${-position.y * 42}px)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          bottom: -22,
          color: "rgba(255,255,255,.7)",
          fontSize: 10,
          whiteSpace: "nowrap",
          pointerEvents: "none",
        }}
      >
        MOVE / DOUBLE FLICK TO DODGE
      </div>
    </div>
  );
}

function HoldButton({
  label,
  onDown,
  onUp,
  style,
}: {
  label: string;
  onDown: () => void;
  onUp: () => void;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      onPointerDown={(event) => {
        event.preventDefault();
        onDown();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onContextMenu={(event) => event.preventDefault()}
      style={{ ...buttonBase, ...style }}
    >
      {label}
    </button>
  );
}

function HandTouchpad() {
  const lastPointer = useRef<{
    x: number;
    y: number;
    time: number;
  } | null>(null);

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    lastPointer.current = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };

    CHARACTER_INPUT.handActive = true;
    CHARACTER_INPUT.handVelocityX = 0;
    CHARACTER_INPUT.handVelocityY = 0;
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (!lastPointer.current) return;

    event.preventDefault();

    const dx = event.clientX - lastPointer.current.x;
    const dy = event.clientY - lastPointer.current.y;
    const elapsed = Math.max(8, event.timeStamp - lastPointer.current.time);
    const sensitivity = 0.004;

    CHARACTER_INPUT.handX = Math.max(
      -1,
      Math.min(1, CHARACTER_INPUT.handX + dx * sensitivity),
    );

    CHARACTER_INPUT.handY = Math.max(
      -1,
      Math.min(1, CHARACTER_INPUT.handY - dy * sensitivity),
    );

    CHARACTER_INPUT.handVelocityX = Math.max(
      -3,
      Math.min(3, (dx / elapsed) * 16),
    );

    CHARACTER_INPUT.handVelocityY = Math.max(
      -3,
      Math.min(3, (-dy / elapsed) * 16),
    );

    lastPointer.current = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };
  };

  const finishPointer = () => {
    lastPointer.current = null;
    CHARACTER_INPUT.handActive = false;
    CHARACTER_INPUT.handVelocityX = 0;
    CHARACTER_INPUT.handVelocityY = 0;
  };

  return (
    <div
      aria-label="Right hand and weapon touchpad"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onLostPointerCapture={finishPointer}
      onContextMenu={(event) => event.preventDefault()}
      style={{
        width: 250,
        height: 170,
        boxSizing: "border-box",
        border: "2px solid rgba(255,255,255,.38)",
        borderRadius: 15,
        background: "linear-gradient(145deg, rgba(35,43,58,.58), rgba(10,14,23,.76))",
        boxShadow: "inset 0 1px 8px rgba(255,255,255,.07), 0 5px 18px rgba(0,0,0,.25)",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        cursor: "crosshair",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          color: "rgba(255,255,255,.48)",
          fontSize: 12,
          letterSpacing: 1.5,
          pointerEvents: "none",
        }}
      >
        MOVE HAND
      </div>

      <div
        style={{
          position: "absolute",
          left: 10,
          right: 10,
          bottom: 9,
          display: "flex",
          justifyContent: "space-between",
          color: "rgba(255,255,255,.35)",
          fontSize: 9,
          pointerEvents: "none",
        }}
      >
        <span>← LEFT</span>
        <span>RIGHT →</span>
      </div>
    </div>
  );
}


function LookTouchArea() {
  const pointerId = useRef<number | null>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const finishPointer = (event?: React.PointerEvent<HTMLDivElement>) => {
    if (
      event &&
      pointerId.current !== null &&
      event.pointerId !== pointerId.current
    ) return;

    pointerId.current = null;
    lastPoint.current = null;
    CHARACTER_INPUT.cameraLookActive = false;
  };

  return (
    <div
      aria-label="Camera look touch area"
      onPointerDown={(event) => {
        if (pointerId.current !== null) return;

        event.preventDefault();
        pointerId.current = event.pointerId;
        lastPoint.current = {
          x: event.clientX,
          y: event.clientY,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
        CHARACTER_INPUT.cameraLookActive = true;
      }}
      onPointerMove={(event) => {
        if (pointerId.current !== event.pointerId || !lastPoint.current) return;

        event.preventDefault();

        const dx = event.clientX - lastPoint.current.x;
        const dy = event.clientY - lastPoint.current.y;

        CHARACTER_INPUT.cameraYaw += dx * 0.005;
        CHARACTER_INPUT.cameraPitch = Math.max(
          -0.65,
          Math.min(0.65, CHARACTER_INPUT.cameraPitch - dy * 0.004),
        );

        lastPoint.current = {
          x: event.clientX,
          y: event.clientY,
        };
      }}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onLostPointerCapture={finishPointer}
      onContextMenu={(event) => event.preventDefault()}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 72,
        bottom: 290,
        pointerEvents: "auto",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        background: "transparent",
        cursor: "grab",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          color: "rgba(255,255,255,.22)",
          fontSize: 10,
          letterSpacing: 2,
          pointerEvents: "none",
        }}
      >
        DRAG TO LOOK
      </div>
    </div>
  );
}
export function CharacterControls({
  cameraMode,
  onCameraModeChange,
  armRigVisible,
  onArmRigVisibleChange,
}: {
  cameraMode: boolean;
  onCameraModeChange: (enabled: boolean) => void;
  armRigVisible: boolean;
  onArmRigVisibleChange: (visible: boolean) => void;
}) {
  const keys = useRef<Record<string, boolean>>({});
  const lastKeyRelease = useRef<Record<string, number>>({});

  useEffect(() => {
    const directions: Record<string, { x: number; y: number }> = {
      w: { x: 0, y: 1 },
      arrowup: { x: 0, y: 1 },
      s: { x: 0, y: -1 },
      arrowdown: { x: 0, y: -1 },
      a: { x: -1, y: 0 },
      arrowleft: { x: -1, y: 0 },
      d: { x: 1, y: 0 },
      arrowright: { x: 1, y: 0 },
    };

    const movementKeys = new Set(Object.keys(directions));

    const updateKeyboardMovement = () => {
      const x =
        Number(!!keys.current.d || !!keys.current.arrowright) -
        Number(!!keys.current.a || !!keys.current.arrowleft);

      const y =
        Number(!!keys.current.w || !!keys.current.arrowup) -
        Number(!!keys.current.s || !!keys.current.arrowdown);

      const length = Math.sqrt(x * x + y * y);
      const scale = length > 1 ? 1 / length : 1;

      CHARACTER_INPUT.keyboardX = x * scale;
      CHARACTER_INPUT.keyboardY = y * scale;
      CHARACTER_INPUT.sprint = !!keys.current.shift;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) return;

      const key = event.key.toLowerCase();

      if (key === "shift") {
        keys.current.shift = true;
        updateKeyboardMovement();
        return;
      }

      if (!movementKeys.has(key)) return;

      event.preventDefault();

      if (keys.current[key]) return;

      keys.current[key] = true;

      const previousRelease = lastKeyRelease.current[key];
      const direction = directions[key];

      if (
        previousRelease !== undefined &&
        event.timeStamp - previousRelease <= 360
      ) {
        CHARACTER_INPUT.dodgeX += direction.x;
        CHARACTER_INPUT.dodgeY += direction.y;
      }

      updateKeyboardMovement();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (key === "shift") {
        keys.current.shift = false;
        updateKeyboardMovement();
        return;
      }

      if (!movementKeys.has(key)) return;

      keys.current[key] = false;
      lastKeyRelease.current[key] = event.timeStamp;

      updateKeyboardMovement();
    };

    const onBlur = () => {
      keys.current = {};
      lastKeyRelease.current = {};
      resetCharacterInput();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      resetCharacterInput();
    };
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 10,
        pointerEvents: "none",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          display: "flex",
          gap: 8,
          pointerEvents: "auto",
        }}
      >
        <button
          type="button"
          aria-pressed={cameraMode}
          onClick={() => onCameraModeChange(!cameraMode)}
          style={{
            ...buttonBase,
            width: 112,
            height: 44,
            borderRadius: 10,
            fontSize: 12,
            background: cameraMode ? "rgba(25,115,75,.95)" : "rgba(20,25,35,.88)",
          }}
        >
          {cameraMode ? "CAMERA ON" : "CAMERA"}
        </button>

        <button
          type="button"
          aria-pressed={armRigVisible}
          onClick={() => onArmRigVisibleChange(!armRigVisible)}
          style={{
            ...buttonBase,
            width: 112,
            height: 44,
            borderRadius: 10,
            fontSize: 12,
            background: armRigVisible ? "rgba(25,90,125,.95)" : "rgba(20,25,35,.88)",
          }}
        >
          {armRigVisible ? "HIDE ARM RIG" : "ARM RIG"}
        </button>
      </div>

      <LookTouchArea />

      <div
        style={{
          position: "absolute",
          left: 24,
          bottom: 42,
          pointerEvents: "auto",
        }}
      >
        <AnalogStick />
      </div>

      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 218,
          pointerEvents: "auto",
        }}
      >
        <HoldButton
          label="RUN"
          onDown={() => { CHARACTER_INPUT.sprint = true; }}
          onUp={() => { CHARACTER_INPUT.sprint = false; }}
          style={{
            width: 68,
            height: 48,
            borderRadius: 12,
            fontSize: 13,
            background: "rgba(130,75,20,.9)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 24,
          pointerEvents: "auto",
        }}
      >
        <HandTouchpad />
      </div>

      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          color: "white",
          background: "rgba(0,0,0,.55)",
          padding: "8px 14px",
          borderRadius: 8,
          fontSize: 12,
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        WASD / Arrows: Move | Double tap: Dodge | Shift: Run
      </div>
    </div>
  );
}


