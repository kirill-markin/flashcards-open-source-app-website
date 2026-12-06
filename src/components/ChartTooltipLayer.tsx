"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import styles from "./PublicActivitySection.module.css";

export type ChartTooltipTarget = Readonly<{
  key: string;
  lines: ReadonlyArray<string>;
  leftRatio: number;
  widthRatio: number;
  topPx: number;
  heightPx: number;
}>;

type ChartTooltipLayerProps = Readonly<{
  targets: ReadonlyArray<ChartTooltipTarget>;
  keyboardAccessible?: boolean;
  startAtLatest?: boolean;
}>;

type TooltipAnchorRect = Readonly<{
  blockEnd: number;
  blockStart: number;
  centerX: number;
}>;

type ActiveTooltip = Readonly<{
  anchor: TooltipAnchorRect;
  lines: ReadonlyArray<string>;
}>;

type TooltipHit = Readonly<{
  element: HTMLElement;
  lines: ReadonlyArray<string>;
}>;

type TooltipCardPosition = Readonly<{
  left: number;
  top: number;
  clearsPlot: boolean;
}>;

const tooltipViewportMargin = 8;
const tooltipAnchorGap = 10;

// The card is portalled to document.body and positioned in viewport pixels, so
// it escapes every ancestor that clips the chart card.
function resolveTooltipCardPosition(
  anchor: TooltipAnchorRect,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): TooltipCardPosition {
  const topAboveAnchor = anchor.blockStart - cardHeight - tooltipAnchorGap;
  const preferredTop = topAboveAnchor >= tooltipViewportMargin
    ? topAboveAnchor
    : anchor.blockEnd + tooltipAnchorGap;
  const maxLeft = viewportWidth - cardWidth - tooltipViewportMargin;
  const maxTop = viewportHeight - cardHeight - tooltipViewportMargin;
  const centeredLeft = anchor.centerX - (cardWidth / 2);
  const top = Math.min(maxTop, Math.max(tooltipViewportMargin, preferredTop));

  return {
    left: Math.min(maxLeft, Math.max(tooltipViewportMargin, centeredLeft)),
    top,
    clearsPlot: top + cardHeight <= anchor.blockStart - tooltipAnchorGap
      || top >= anchor.blockEnd + tooltipAnchorGap,
  };
}

function isTooltipHitVisible(hit: HTMLElement): boolean {
  const rect = hit.getBoundingClientRect();
  const scroller = hit.closest('[role="region"]')?.getBoundingClientRect();
  return scroller !== undefined
    && rect.bottom > 0 && rect.top < window.innerHeight
    && rect.right > scroller.left && rect.left < scroller.right;
}

export function ChartTooltipLayer({
  targets,
  keyboardAccessible,
  startAtLatest,
}: ChartTooltipLayerProps): React.JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const activeHitRef = useRef<HTMLElement | null>(null);
  const focusedHitRef = useRef<TooltipHit | null>(null);
  const hoveredHitRef = useRef<TooltipHit | null>(null);
  const hitsRef = useRef<Array<HTMLElement | null>>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const [activeTooltip, setActiveTooltip] = useState<ActiveTooltip | null>(null);
  const [cardPosition, setCardPosition] = useState<TooltipCardPosition | null>(null);

  useLayoutEffect(() => {
    if (!startAtLatest) {
      return;
    }

    const hits = hitsRef.current;
    const scroller = hits[0]?.closest<HTMLElement>('[role="region"]');
    if (scroller === null || scroller === undefined) {
      throw new Error("A chart that starts at the latest column needs keyboard targets inside a scroll region.");
    }

    const scrollWidth = scroller.scrollWidth;
    if (scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scrollWidth;
      setFocusIndex(hits.length - 1);
    }
  }, [startAtLatest]);

  const hideTooltip = useCallback((): void => {
    activeHitRef.current = null;
    setActiveTooltip(null);
    setCardPosition(null);
  }, []);

  const showTooltip = useCallback((
    hit: HTMLElement,
    lines: ReadonlyArray<string>,
  ): void => {
    const hitRect = hit.getBoundingClientRect();

    activeHitRef.current = hit;
    setActiveTooltip({
      anchor: {
        blockEnd: hitRect.bottom,
        blockStart: hitRect.top,
        centerX: hitRect.left + (hitRect.width / 2),
      },
      lines,
    });
    setCardPosition(null);
  }, []);

  const dismissTooltip = useCallback((): void => {
    focusedHitRef.current = null;
    hoveredHitRef.current = null;
    hideTooltip();
  }, [hideTooltip]);

  function showRemainingTooltip(): void {
    const hit = hoveredHitRef.current ?? focusedHitRef.current;
    if (hit === null || !isTooltipHitVisible(hit.element)) {
      hideTooltip();
    } else {
      showTooltip(hit.element, hit.lines);
    }
  }

  function leaveHoveredHit(): void {
    hoveredHitRef.current = null;
    showRemainingTooltip();
  }

  useEffect(() => {
    // Touch and pen pointers get `pointerleave` right after `pointerup`, so the
    // card is dismissed by the next interaction outside the active hit target
    // instead. Capture runs before the React handler that opens the next card,
    // which also closes the other chart's card when that one is tapped.
    const handleOutsidePointerDown = (event: PointerEvent): void => {
      const activeHit = activeHitRef.current;
      const eventTarget = event.target;

      if (
        activeHit !== null
        && eventTarget instanceof Node
        && activeHit.contains(eventTarget)
      ) {
        return;
      }

      dismissTooltip();
    };

    const handleViewportChange = (): void => {
      hoveredHitRef.current = null;
      const focusedHit = focusedHitRef.current;
      if (focusedHit !== null && isTooltipHitVisible(focusedHit.element)) {
        showTooltip(focusedHit.element, focusedHit.lines);
      } else {
        hideTooltip();
      }
    };
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        dismissTooltip();
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [dismissTooltip, hideTooltip, showTooltip]);

  function handleTargetKey(event: ReactKeyboardEvent<HTMLElement>, index: number): void {
    const lastIndex = targets.length - 1;
    let nextIndex: number;
    switch (event.key) {
      case "ArrowLeft": nextIndex = Math.max(0, index - 1); break;
      case "ArrowRight": nextIndex = Math.min(lastIndex, index + 1); break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = lastIndex; break;
      default: return;
    }
    event.preventDefault();
    hitsRef.current[nextIndex]?.focus();
  }

  useLayoutEffect(() => {
    if (activeTooltip === null) {
      return;
    }

    const card = cardRef.current;

    if (card === null) {
      throw new Error("Chart tooltip card must be mounted before it is measured.");
    }

    const cardRect = card.getBoundingClientRect();

    setCardPosition(resolveTooltipCardPosition(
      activeTooltip.anchor,
      cardRect.width,
      cardRect.height,
      window.innerWidth,
      window.innerHeight,
    ));
  }, [activeTooltip]);

  // `dir="ltr"` keeps the logical inset properties aligned with the viewport
  // pixels measured above; the content wrapper restores the locale direction.
  const card = activeTooltip === null ? null : (
    <div
      ref={cardRef}
      className={keyboardAccessible && cardPosition?.clearsPlot
        ? `${styles.tooltipCard} ${styles.hoverableTooltip}`
        : styles.tooltipCard}
      dir="ltr"
      style={{
        "--tooltip-anchor-gap": `${tooltipAnchorGap}px`,
        insetBlockStart: `${cardPosition === null ? 0 : cardPosition.top}px`,
        insetInlineStart: `${cardPosition === null ? 0 : cardPosition.left}px`,
        opacity: cardPosition === null ? 0 : 1,
      } as CSSProperties}
      onPointerLeave={keyboardAccessible ? (event) => {
        const hit = hoveredHitRef.current?.element;
        if (
          event.pointerType === "mouse" && hit !== undefined
          && !(event.relatedTarget instanceof Node && hit.contains(event.relatedTarget))
        ) {
          leaveHoveredHit();
        }
      } : undefined}
      aria-hidden="true"
    >
      <div className={styles.tooltipCardContent} dir="auto">
        {activeTooltip.lines.map((line, index) => (
          <span
            key={`tooltip-line-${index}`}
            className={index === 0 ? styles.tooltipCardDate : styles.tooltipCardLine}
          >
            {line}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div className={styles.tooltipLayer}>
      {targets.map((target, index) => {
        const Hit = keyboardAccessible ? "button" : "div";
        return (
          <Hit
            key={target.key}
            className={styles.tooltipHit}
            type={keyboardAccessible ? "button" : undefined}
            aria-label={keyboardAccessible ? target.lines.join(" · ") : undefined}
            title={keyboardAccessible ? undefined : target.lines.join(" — ")}
            tabIndex={keyboardAccessible ? (index === focusIndex ? 0 : -1) : undefined}
            aria-keyshortcuts={keyboardAccessible ? "ArrowLeft ArrowRight Home End Escape" : undefined}
            ref={keyboardAccessible ? (hit: HTMLElement | null) => { hitsRef.current[index] = hit; } : undefined}
            style={{
              blockSize: `${target.heightPx}px`,
              inlineSize: `${target.widthRatio * 100}%`,
              insetBlockStart: `${target.topPx}px`,
              insetInlineStart: `${target.leftRatio * 100}%`,
            }}
            onFocus={keyboardAccessible ? (event) => {
              setFocusIndex(index);
              if (event.currentTarget.matches(":focus-visible")) {
                focusedHitRef.current = { element: event.currentTarget, lines: target.lines };
              }
              showTooltip(event.currentTarget, target.lines);
            } : undefined}
            onBlur={keyboardAccessible ? () => {
              focusedHitRef.current = null;
              showRemainingTooltip();
            } : undefined}
            onKeyDown={keyboardAccessible ? (event) => handleTargetKey(event, index) : undefined}
            onClick={keyboardAccessible ? (event) => {
              if (event.detail === 0 && document.activeElement === event.currentTarget) {
                focusedHitRef.current = { element: event.currentTarget, lines: target.lines };
                if (!isTooltipHitVisible(event.currentTarget)) {
                  return;
                }
              }
              showTooltip(event.currentTarget, target.lines);
            } : undefined}
            onPointerEnter={(event) => {
              if (keyboardAccessible && event.pointerType === "mouse") {
                hoveredHitRef.current = { element: event.currentTarget, lines: target.lines };
              }
              showTooltip(event.currentTarget, target.lines);
            }}
            onPointerDown={(event) => showTooltip(event.currentTarget, target.lines)}
            onPointerLeave={(event) => {
              if (
                event.pointerType === "mouse"
                && !(keyboardAccessible && event.relatedTarget instanceof Node && cardRef.current?.contains(event.relatedTarget))
              ) {
                leaveHoveredHit();
              }
            }}
          />
        );
      })}
      {card !== null ? createPortal(card, document.body) : null}
    </div>
  );
}
