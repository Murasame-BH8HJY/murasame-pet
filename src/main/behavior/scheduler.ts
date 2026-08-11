export class AmbientScheduler {
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly minMs: number,
    private readonly maxMs: number,
    private readonly onTick: () => void,
  ) {}

  start(): void {
    this.stop();
    this.scheduleNext();
  }

  stop(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private scheduleNext(): void {
    const delay = this.minMs + Math.floor(Math.random() * Math.max(1, this.maxMs - this.minMs));
    this.timer = setTimeout(() => {
      this.onTick();
      this.scheduleNext();
    }, delay);
  }
}
