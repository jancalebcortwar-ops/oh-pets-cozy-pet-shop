declare global {
  interface Window {
    startError: (reason?: string) => void;
    watchdog: number;
  }
}
// Let the inline HTML splash paint before evaluating the menu module.
await new Promise((resolve) =>
  requestAnimationFrame(() => setTimeout(resolve, 0)),
);
import("./main").catch((error) => {
  console.error(error);
  window.startError(error instanceof Error ? error.message : String(error));
});
export {};
