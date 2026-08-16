"use client";
import { useEffect } from "react";
import { TRACK_EVENT_NAME, TrackEvent } from "@/components/toast/ToastProvider";

/** Subscribes a component to live tracking events broadcast by ToastProvider. */
export function useLiveTrack(onEvent: (e: TrackEvent) => void) {
  useEffect(() => {
    const handler = (e: Event) => onEvent((e as CustomEvent<TrackEvent>).detail);
    window.addEventListener(TRACK_EVENT_NAME, handler);
    return () => window.removeEventListener(TRACK_EVENT_NAME, handler);
  }, [onEvent]);
}
