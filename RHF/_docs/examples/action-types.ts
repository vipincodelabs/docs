export type { ProfileInput } from "./profile-action-schema";
export type ProfileActionState = {
  status: "idle" | "error" | "success";
  fieldErrors?: { name?: string };
  message?: string;
};
