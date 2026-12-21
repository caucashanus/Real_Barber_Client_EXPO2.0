import { useCallback, useRef, useState, type RefObject } from 'react';
import type { ScrollView, View } from 'react-native';

/** Pin sticky lišty po scrollu za CTA Rezervovat + sekční taby (parita web). */
export function useBarberReserveStickyPin(scrollRef: RefObject<ScrollView | null>) {
  const scrollContentRef = useRef<View>(null);
  const reservePinSentinelRef = useRef<View>(null);
  const sectionTabsPinSentinelRef = useRef<View>(null);
  const stickyVisibleRef = useRef(false);
  const sectionTabsStickyVisibleRef = useRef(false);
  const measureRafRef = useRef<number | null>(null);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [sectionTabsStickyVisible, setSectionTabsStickyVisible] = useState(false);

  const setSticky = useCallback((visible: boolean) => {
    if (stickyVisibleRef.current === visible) return;
    stickyVisibleRef.current = visible;
    setStickyVisible(visible);
  }, []);

  const setSectionTabsSticky = useCallback((visible: boolean) => {
    if (sectionTabsStickyVisibleRef.current === visible) return;
    sectionTabsStickyVisibleRef.current = visible;
    setSectionTabsStickyVisible(visible);
  }, []);

  const measureSentinelPastViewportTop = useCallback(
    (sentinel: View, scrollTop: number, onResult: (past: boolean) => void) => {
      sentinel.measureInWindow((_sx, sentinelTop, _sw, sentinelHeight) => {
        const sentinelBottom = sentinelTop + sentinelHeight;
        onResult(sentinelBottom <= scrollTop + 0.5);
      });
    },
    []
  );

  const updateStickyFromViewport = useCallback(() => {
    const scrollView = scrollRef.current;
    if (!scrollView) return;

    scrollView.measureInWindow((_scrollX, scrollTop) => {
      const reserveSentinel = reservePinSentinelRef.current;
      if (reserveSentinel) {
        measureSentinelPastViewportTop(reserveSentinel, scrollTop, setSticky);
      }

      const tabsSentinel = sectionTabsPinSentinelRef.current;
      if (tabsSentinel) {
        measureSentinelPastViewportTop(tabsSentinel, scrollTop, setSectionTabsSticky);
      }
    });
  }, [scrollRef, measureSentinelPastViewportTop, setSticky, setSectionTabsSticky]);

  /** Max 1× measureInWindow na animační snímek při scrollu. */
  const scheduleStickyFromViewport = useCallback(() => {
    if (measureRafRef.current != null) return;
    measureRafRef.current = requestAnimationFrame(() => {
      measureRafRef.current = null;
      updateStickyFromViewport();
    });
  }, [updateStickyFromViewport]);

  const remeasureReservePin = useCallback(() => {
    scheduleStickyFromViewport();
  }, [scheduleStickyFromViewport]);

  const resetStickyPin = useCallback(() => {
    if (measureRafRef.current != null) {
      cancelAnimationFrame(measureRafRef.current);
      measureRafRef.current = null;
    }
    stickyVisibleRef.current = false;
    sectionTabsStickyVisibleRef.current = false;
    setStickyVisible(false);
    setSectionTabsStickyVisible(false);
  }, []);

  return {
    scrollContentRef,
    reservePinSentinelRef,
    sectionTabsPinSentinelRef,
    remeasureReservePin,
    scheduleStickyFromViewport,
    updateStickyFromViewport,
    resetStickyPin,
    stickyVisible,
    sectionTabsStickyVisible,
  };
}