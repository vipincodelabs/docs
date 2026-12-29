import type { Money } from "./Money";

declare module "react-hook-form" {
  interface OpaqueTypes {
    money: Money;
  }
}
export {};
