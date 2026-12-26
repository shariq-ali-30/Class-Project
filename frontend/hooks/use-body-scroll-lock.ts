"use client";

import { useEffect } from "react";

let activeLocks = 0;
let previousStyles: {
  bodyOverflow: string;
  bodyPaddingRight: string;
  htmlOverflow: string;
} | null = null;

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    if (activeLocks === 0) {
      const body = document.body;
      const html = document.documentElement;
      const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
      const computedPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

      previousStyles = {
        bodyOverflow: body.style.overflow,
        bodyPaddingRight: body.style.paddingRight,
        htmlOverflow: html.style.overflow,
      };

      body.style.overflow = "hidden";
      html.style.overflow = "hidden";

      if (scrollbarWidth > 0) {
        body.style.paddingRight = computedPadding + scrollbarWidth + "px";
      }
    }

    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);

      if (activeLocks === 0 && previousStyles) {
        document.body.style.overflow = previousStyles.bodyOverflow;
        document.body.style.paddingRight = previousStyles.bodyPaddingRight;
        document.documentElement.style.overflow = previousStyles.htmlOverflow;
        previousStyles = null;
      }
    };
  }, [locked]);
}
