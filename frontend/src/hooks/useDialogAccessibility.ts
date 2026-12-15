"use client";

import { useEffect, useState, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

let openDialogCount = 0;
let savedHtmlOverflow = "";
let savedHtmlOverscroll = "";
let savedBodyPaddingRight = "";

function lockPageScroll() {
  if (openDialogCount === 0) {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    savedBodyPaddingRight = document.body.style.paddingRight;

    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      const header = document.querySelector<HTMLElement>("header");
      if (header) {
        header.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
  }
  openDialogCount += 1;
  if (openDialogCount === 1) {
    window.dispatchEvent(
      new CustomEvent("bawaal:scrolllock", { detail: { locked: true } })
    );
  }
}

function unlockPageScroll() {
  openDialogCount = Math.max(0, openDialogCount - 1);
  if (openDialogCount === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.documentElement.style.overscrollBehavior = savedHtmlOverscroll;
    document.body.style.paddingRight = savedBodyPaddingRight;
    const header = document.querySelector<HTMLElement>("header");
    if (header) {
      header.style.paddingRight = "";
    }
    window.dispatchEvent(
      new CustomEvent("bawaal:scrolllock", { detail: { locked: false } })
    );
  }
}

export function useAnimatedModal(open: boolean, closeDurationMs = 160) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      const raf1 = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => window.cancelAnimationFrame(raf1);
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, closeDurationMs);
    return () => window.clearTimeout(timer);
  }, [open, closeDurationMs]);

  return { rendered, visible };
}

export function useDialogAccessibility(
  open: boolean,
  onClose: () => void,
  containerRef: RefObject<HTMLElement | null>,
  initialFocusRef?: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;

    const previousActive = document.activeElement as HTMLElement | null;
    lockPageScroll();

    const focusTimer = window.setTimeout(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
      } else {
        const focusables =
          containerRef.current?.querySelectorAll<HTMLElement>(
            FOCUSABLE_SELECTOR
          );
        focusables?.[0]?.focus();
      }
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== "Tab" || !containerRef.current) return;

      const focusables = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      if (e.shiftKey) {
        if (
          document.activeElement === first ||
          !containerRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !containerRef.current.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      unlockPageScroll();
      if (previousActive && typeof previousActive.focus === "function") {
        window.requestAnimationFrame(() => previousActive.focus());
      }
    };
  }, [open, onClose, containerRef, initialFocusRef]);
}
