/* Pixel icons — drawn on a 16×16 grid as rects, crispEdges, currentColor. */

interface IconProps {
  size?: number;
  className?: string;
}

function Px({
  size = 16,
  className,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconMic(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="6" y="1" width="4" height="8" />
      <rect x="5" y="2" width="6" height="6" />
      <rect x="3" y="6" width="2" height="4" />
      <rect x="11" y="6" width="2" height="4" />
      <rect x="4" y="10" width="2" height="1" />
      <rect x="10" y="10" width="2" height="1" />
      <rect x="6" y="11" width="4" height="1" />
      <rect x="7" y="12" width="2" height="2" />
      <rect x="5" y="14" width="6" height="1" />
    </Px>
  );
}

export function IconNotes(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="2" y="2" width="12" height="1" />
      <rect x="2" y="3" width="1" height="11" />
      <rect x="13" y="3" width="1" height="11" />
      <rect x="2" y="14" width="12" height="1" />
      <rect x="4" y="5" width="8" height="1" />
      <rect x="4" y="8" width="8" height="1" />
      <rect x="4" y="11" width="5" height="1" />
    </Px>
  );
}

export function IconGear(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="7" y="1" width="2" height="3" />
      <rect x="7" y="12" width="2" height="3" />
      <rect x="1" y="7" width="3" height="2" />
      <rect x="12" y="7" width="3" height="2" />
      <rect x="3" y="3" width="2" height="2" />
      <rect x="11" y="3" width="2" height="2" />
      <rect x="3" y="11" width="2" height="2" />
      <rect x="11" y="11" width="2" height="2" />
      <rect x="5" y="5" width="6" height="6" />
      <rect x="7" y="7" width="2" height="2" fill="var(--c-bg)" />
    </Px>
  );
}

export function IconPlay(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="4" y="2" width="2" height="12" />
      <rect x="6" y="3" width="2" height="10" />
      <rect x="8" y="5" width="2" height="6" />
      <rect x="10" y="6" width="2" height="4" />
      <rect x="12" y="7" width="1" height="2" />
    </Px>
  );
}

export function IconPause(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="3" y="2" width="4" height="12" />
      <rect x="9" y="2" width="4" height="12" />
    </Px>
  );
}

export function IconStop(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="3" y="3" width="10" height="10" />
    </Px>
  );
}

export function IconCopy(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="2" y="2" width="9" height="1" />
      <rect x="2" y="3" width="1" height="8" />
      <rect x="10" y="3" width="1" height="2" />
      <rect x="2" y="11" width="3" height="1" />
      <rect x="5" y="5" width="9" height="1" />
      <rect x="5" y="6" width="1" height="8" />
      <rect x="13" y="6" width="1" height="8" />
      <rect x="5" y="13" width="9" height="1" />
    </Px>
  );
}

export function IconTrash(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="6" y="1" width="4" height="1" />
      <rect x="2" y="3" width="12" height="2" />
      <rect x="3" y="5" width="1" height="9" />
      <rect x="12" y="5" width="1" height="9" />
      <rect x="4" y="14" width="8" height="1" />
      <rect x="6" y="7" width="1" height="5" />
      <rect x="9" y="7" width="1" height="5" />
    </Px>
  );
}

export function IconSpark(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="7" y="1" width="2" height="4" />
      <rect x="7" y="11" width="2" height="4" />
      <rect x="1" y="7" width="4" height="2" />
      <rect x="11" y="7" width="4" height="2" />
      <rect x="6" y="6" width="4" height="4" />
      <rect x="3" y="3" width="2" height="2" />
      <rect x="11" y="11" width="2" height="2" />
    </Px>
  );
}

export function IconBack(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="7" y="2" width="2" height="2" />
      <rect x="5" y="4" width="2" height="2" />
      <rect x="3" y="6" width="2" height="4" />
      <rect x="5" y="10" width="2" height="2" />
      <rect x="7" y="12" width="2" height="2" />
      <rect x="5" y="7" width="9" height="2" />
    </Px>
  );
}

export function IconRefresh(p: IconProps) {
  return (
    <Px {...p}>
      <rect x="4" y="2" width="8" height="2" />
      <rect x="2" y="4" width="2" height="6" />
      <rect x="12" y="4" width="2" height="3" />
      <rect x="10" y="6" width="2" height="1" />
      <rect x="9" y="5" width="1" height="1" />
      <rect x="4" y="12" width="8" height="2" />
      <rect x="12" y="9" width="2" height="3" />
      <rect x="2" y="11" width="2" height="1" />
    </Px>
  );
}

/** Closed-mouth pac frame + open-mouth frame, toggled by CSS. */
export function IconPac(p: IconProps & { open?: boolean }) {
  const { open, ...rest } = p;
  return (
    <Px {...rest}>
      <rect x="4" y="2" width="8" height="2" />
      <rect x="2" y="4" width="12" height="2" />
      <rect x="2" y="6" width={open ? 8 : 12} height="2" />
      <rect x="2" y="8" width={open ? 6 : 14} height="2" />
      <rect x="2" y="10" width={open ? 8 : 12} height="2" />
      <rect x="4" y="12" width="8" height="2" />
    </Px>
  );
}
