declare global {
  interface Window {
    startError: () => void;
    watchdog: number;
  }
}
import("./main").catch((error) => {
  console.error(error);
  window.startError();
});
export {};
