import { useEffect } from "react";

import EventEmitter, { EventHandler } from "./EventEmitter";

const eventBus = new EventEmitter();

export default eventBus;

export function useEventBus<T = any>(event: string, cb: EventHandler<T>) {
  useEffect(() => {
    eventBus.on(event, cb);
    return () => {
      eventBus.off(event, cb);
    };
  });
}
