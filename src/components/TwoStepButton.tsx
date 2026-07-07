import { useEffect, useRef, useState } from 'react';

/** Arcade-style destructive confirm: first press arms it, second fires. */
export function TwoStepButton({
  label,
  armedLabel,
  onConfirm,
  icon,
}: {
  label: string;
  armedLabel: string;
  onConfirm: () => void;
  icon?: React.ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const press = () => {
    if (armed) {
      window.clearTimeout(timer.current);
      setArmed(false);
      onConfirm();
      return;
    }
    setArmed(true);
    timer.current = window.setTimeout(() => setArmed(false), 2500);
  };

  return (
    <button
      type="button"
      className={`px-btn px-btn--small ${armed ? 'px-btn--danger' : 'px-btn--ghost'}`}
      onClick={press}
    >
      {icon}
      {armed ? armedLabel : label}
    </button>
  );
}
