import { useEffect, useId, useRef, useState } from "react";
import { formatCurrency } from "../utils/format.js";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function AuroraBackdrop() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="aurora__field aurora__field--one" />
      <span className="aurora__field aurora__field--two" />
      <span className="aurora__field aurora__field--three" />
    </div>
  );
}

export function AnimatedNumber({ value, format = formatCurrency, duration = 900, className = "" }) {
  const targetValue = Number(value) || 0;
  const [displayedValue, setDisplayedValue] = useState(() => (prefersReducedMotion() ? targetValue : 0));
  const displayedRef = useRef(displayedValue);

  useEffect(() => {
    if (prefersReducedMotion()) {
      displayedRef.current = targetValue;
      setDisplayedValue(targetValue);
      return undefined;
    }

    const startValue = displayedRef.current;
    const startTime = performance.now();
    let frameId;

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = startValue + (targetValue - startValue) * eased;
      displayedRef.current = nextValue;
      setDisplayedValue(nextValue);
      if (progress < 1) frameId = requestAnimationFrame(step);
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetValue, duration]);

  return (
    <span className={`display ${className}`.trim()}>
      <span aria-hidden="true">{format(displayedValue)}</span>
      <span className="visually-hidden">{format(targetValue)}</span>
    </span>
  );
}

export function Sparkline({ values, tone = "var(--color-chart-income)", height = 40, label }) {
  const gradientId = useId();
  const points = values.map(Number).filter((point) => Number.isFinite(point));
  if (points.length < 2) return null;

  const width = 100;
  const lowest = Math.min(...points);
  const highest = Math.max(...points);
  const range = highest - lowest || 1;
  const coordinates = points.map((point, index) => [
    (index / (points.length - 1)) * width,
    height - 4 - ((point - lowest) / range) * (height - 8),
  ]);
  const linePath = coordinates.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ height }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.32" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path className="sparkline__line" d={linePath} stroke={tone} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ProgressRing({ percent, size = 64, strokeWidth = 7, tone = "var(--color-chart-income)", label, children }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const offset = circumference * (1 - clampedPercent / 100);

  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg
        className="ring"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={label ?? `${Math.round(clampedPercent)} percent`}
      >
        <circle className="ring__track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
        <circle
          className="ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={tone}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ "--ring-circumference": circumference }}
        />
      </svg>
      {children && <div className="progress-ring__content">{children}</div>}
    </div>
  );
}

export function installPointerSpotlight() {
  let latestEvent = null;
  let isFrameQueued = false;

  function paintSpotlight() {
    isFrameQueued = false;
    const spotlightElement = latestEvent.target.closest?.("[data-spotlight]");
    if (!spotlightElement) return;
    const bounds = spotlightElement.getBoundingClientRect();
    spotlightElement.style.setProperty("--spot-x", `${latestEvent.clientX - bounds.left}px`);
    spotlightElement.style.setProperty("--spot-y", `${latestEvent.clientY - bounds.top}px`);
  }

  function handlePointerMove(event) {
    if (event.pointerType !== "mouse") return;
    latestEvent = event;
    if (isFrameQueued) return;
    isFrameQueued = true;
    requestAnimationFrame(paintSpotlight);
  }

  document.addEventListener("pointermove", handlePointerMove, { passive: true });
}
