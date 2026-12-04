import { useEffect, useRef } from "react";
import {
  CHARACTER_INPUT,
  resetCharacterInput,
  type CharacterMovementControl,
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

function HoldButton({
  label,
  control,
  style,
}: {
  label: string;
  control: CharacterMovementControl;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        CHARACTER_INPUT[control] = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={() => {
        CHARACTER_INPUT[control] = false;
      }}
      onPointerCancel={() => {
        CHARACTER_INPUT[control] = false;
      }}
      onLostPointerCapture={() => {
        CHARACTER_INPUT[control] = false;
      }}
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
    const elapsed = Math.max(
      8,
      event.timeStamp - lastPointer.current.time,
    );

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
        background:
          "linear-gradient(145deg, rgba(35,43,58,.58), rgba(10,14,23,.76))",
        boxShadow:
          "inset 0 1px 8px rgba(255,255,255,.07), 0 5px 18px rgba(0,0,0,.25)",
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
  useEffect(() => {
    const keyMap: Record<string, CharacterMovementControl> = {
      w: "forward",
      arrowup: "forward",
      s: "backward",
      arrowdown: "backward",
      a: "turnLeft",
      arrowleft: "turnLeft",
      d: "turnRight",
      arrowright: "turnRight",
      shift: "sprint",
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) return;

      const control = keyMap[event.key.toLowerCase()];

      if (control) {
        event.preventDefault();
        CHARACTER_INPUT[control] = true;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const control = keyMap[event.key.toLowerCase()];
      if (control) CHARACTER_INPUT[control] = false;
    };

    const onBlur = () => resetCharacterInput();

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

      <div
        style={{
          position: "absolute",
          left: 22,
          bottom: 24,
          display: "grid",
          gridTemplateColumns: "58px 58px 58px",
          gridTemplateRows: "58px 58px 58px",
          gap: 7,
          pointerEvents: "auto",
        }}
      >
        <div />
        <HoldButton label="▲" control="forward" />
        <div />

        <HoldButton label="◀" control="turnLeft" />
        <HoldButton
          label="●"
          control="backward"
          style={{
            fontSize: 18,
            background: "rgba(90,45,35,.88)",
          }}
        />
        <HoldButton label="▶" control="turnRight" />

        <div />
        <HoldButton label="▼" control="backward" />
        <div />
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
          control="sprint"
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
        }}
      >
        WASD / Arrows: Move | Shift: Run
      </div>
    </div>
  );
}



