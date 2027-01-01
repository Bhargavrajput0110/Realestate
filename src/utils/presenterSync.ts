/**
 * Dual-transport Live Presenter Sync Engine for Raamah ELLEMENTO:
 *  1) BroadcastChannel (0ms latency, works 100% offline on Dual-Screen / HDMI / Extended Display)
 *  2) HTTPS SSE Pub/Sub via ntfy.sh (works wirelessly from ANY iPhone/iPad to an 85" TV over Wi-Fi/4G)
 */

export type PresenterCommand =
  | { type: 'ping'; sender: 'remote' | 'display'; ts: number }
  | { type: 'set-stage'; stage: 'tower-hub' | 'map' | 'site-video' | 'booking' }
  | { type: 'set-time-hour'; hour: number }
  | { type: 'highlight-floor'; floorNumber: number }
  | { type: 'enter-floor'; floorNumber: number }
  | { type: 'set-room-mood'; mood: 'day' | 'sunset' | 'evening' }
  | { type: 'toggle-kiosk-loop'; enabled: boolean };

const STORAGE_SESSION_KEY = 'ellemento_presenter_session';

export function getOrCreateSessionCode(): string {
  try {
    const existing = window.sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (existing && /^[A-Z0-9]{4,8}$/.test(existing)) return existing;
    const code = String(Math.floor(1000 + Math.random() * 9000));
    window.sessionStorage.setItem(STORAGE_SESSION_KEY, code);
    return code;
  } catch {
    return '2026';
  }
}

export class PresenterSyncChannel {
  private code: string;
  private bc: BroadcastChannel | null = null;
  private es: EventSource | null = null;
  private lastSeenTs = 0;
  private listeners = new Set<(cmd: PresenterCommand) => void>();

  constructor(sessionCode: string) {
    this.code = sessionCode.toUpperCase();

    // 1. Instant local BroadcastChannel (0ms offline dual-screen)
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.bc = new BroadcastChannel(`raamah-ellemento-sync-${this.code}`);
        this.bc.onmessage = (ev) => {
          this.dispatch(ev.data as PresenterCommand);
        };
      } catch {
        // Ignore if unavailable
      }
    }

    // 2. Wireless cross-device SSE listener (iPhone/iPad -> 85" TV over Wi-Fi/4G)
    if (typeof EventSource !== 'undefined') {
      try {
        const topic = `raamah-ellemento-sync-${this.code.toLowerCase()}`;
        this.es = new EventSource(`https://ntfy.sh/${topic}/sse`);
        this.es.onmessage = (ev) => {
          try {
            const envelope = JSON.parse(ev.data) as { event?: string; message?: string };
            if (envelope.event !== 'message' || !envelope.message) return;
            const parsed = JSON.parse(envelope.message) as { ts?: number; cmd?: PresenterCommand };
            if (!parsed.cmd) return;
            if (parsed.ts && parsed.ts <= this.lastSeenTs) return;
            if (parsed.ts) this.lastSeenTs = parsed.ts;
            this.dispatch(parsed.cmd);
          } catch {
            // Ignore malformed keepalive frames
          }
        };
      } catch {
        // Offline fallback gracefully stays on BroadcastChannel
      }
    }
  }

  private dispatch(cmd: PresenterCommand) {
    if (!cmd || typeof cmd !== 'object' || !('type' in cmd)) return;
    this.listeners.forEach((fn) => fn(cmd));
  }

  onCommand(fn: (cmd: PresenterCommand) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  send(cmd: PresenterCommand) {
    const ts = Date.now();
    this.lastSeenTs = ts;

    // Local dual-screen broadcast (0ms)
    try {
      this.bc?.postMessage(cmd);
    } catch {
      // ignore
    }

    // Wireless relay for iPhone/iPad -> TV
    const topic = `raamah-ellemento-sync-${this.code.toLowerCase()}`;
    fetch(`https://ntfy.sh/${topic}`, {
      method: 'POST',
      body: JSON.stringify({ ts, cmd }),
      keepalive: true,
    }).catch(() => {
      // Offline mode safely uses BroadcastChannel only
    });
  }

  close() {
    try {
      this.bc?.close();
    } catch {
      // ignore
    }
    try {
      this.es?.close();
    } catch {
      // ignore
    }
    this.listeners.clear();
  }
}
