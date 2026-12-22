import type { User } from "firebase/auth";
import { create } from "zustand";
import type { PermissionCode, RoleCode } from "@/services/session";

type StartupPhase = "session" | "account" | "profile" | "access" | "ready";

export interface SessionState {
  appReady: boolean;
  authChecking: boolean;
  customPhotoUrl: string | null;
  error: string;
  initialized: boolean;
  loading: boolean;
  managedFacilityCategoryIds: string[];
  managedIssueCategoryIds: string[];
  permissions: PermissionCode[];
  roleLoading: boolean;
  roles: RoleCode[];
  setupCompleted: boolean;
  startupError: string;
  startupPhase: StartupPhase;
  startupSteps: readonly StartupPhase[];
  user: User | null;
  userRole: "admin" | "user";
}

const initialSessionState: SessionState = {
  appReady: false, authChecking: true, customPhotoUrl: null, error: "", initialized: false,
  loading: true, managedFacilityCategoryIds: [], managedIssueCategoryIds: [], permissions: [],
  roleLoading: false, roles: [], setupCompleted: false,
  startupError: "", startupPhase: "session", startupSteps: ["session"], user: null, userRole: "user",
};

export const useSessionStore = create<SessionState>(() => initialSessionState);

export const getSessionState = useSessionStore.getState;

export function patch(next: Partial<SessionState>) {
  useSessionStore.setState((state) => ({
    ...next,
    startupSteps: next.startupSteps ?? (next.startupPhase === "session"
      ? ["session"]
      : next.startupPhase && next.startupPhase !== state.startupPhase
        ? [...state.startupSteps, next.startupPhase]
        : state.startupSteps),
  }));
}
