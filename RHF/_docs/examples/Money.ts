export class Money {
  constructor(public readonly cents: number) {}
  toJSON() { return { cents: this.cents }; }
}
