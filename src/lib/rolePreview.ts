import { apiFetch } from "./api";
import { fetchSession, notifySessionChange } from "./auth";
import { markAuthSession } from "./session";

export interface RolePermissionItem {
  code: string;
  label: string;
}

export interface PreviewRoleCard {
  key: "admin" | "receptionist" | "menajera" | "intretinere" | "bucatar" | "customer";
  label: string;
  subtitle: string;
  description: string;
  default_route: string;
  email: string;
  admin_tabs: string[];
  permissions: RolePermissionItem[];
}

export interface RolePreviewListResponse {
  admin_email: string;
  current_email: string;
  current_role: string;
  is_previewing: boolean;
  roles: PreviewRoleCard[];
}

export interface RoleSwitchResponse {
  message: string;
  email: string;
  role: string;
  default_route: string;
  is_previewing: boolean;
  admin_email: string;
}

export interface StoredRolePreview {
  role: string;
  label: string;
  email: string;
  adminEmail: string;
}

const PREVIEW_STORAGE_KEY = "hotelradu_role_preview_v1";
const PREVIEW_EVENT = "hotelradu-role-preview-changed";

export function getActiveRolePreview(): StoredRolePreview | null {
  try {
    const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredRolePreview>;
    if (typeof parsed.role === "string" && typeof parsed.label === "string") {
      return {
        role: parsed.role,
        label: parsed.label,
        email: typeof parsed.email === "string" ? parsed.email : "",
        adminEmail: typeof parsed.adminEmail === "string" ? parsed.adminEmail : "",
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function setActiveRolePreview(info: StoredRolePreview | null): void {
  try {
    if (info) {
      localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(info));
    } else {
      localStorage.removeItem(PREVIEW_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREVIEW_EVENT));
  }
}

export function onRolePreviewChange(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PREVIEW_EVENT, listener);
  return () => window.removeEventListener(PREVIEW_EVENT, listener);
}

export async function fetchRolePreviewList(): Promise<RolePreviewListResponse> {
  return apiFetch<RolePreviewListResponse>("/auth/role-preview/roles");
}

export async function switchToPreviewRole(
  roleKey: string,
  roleLabel: string,
): Promise<RoleSwitchResponse> {
  const res = await apiFetch<RoleSwitchResponse>("/auth/role-preview/switch", {
    method: "POST",
    body: JSON.stringify({ role: roleKey }),
  });
  markAuthSession();
  await fetchSession(true);
  notifySessionChange();

  if (res.is_previewing) {
    setActiveRolePreview({
      role: res.role,
      label: roleLabel,
      email: res.email,
      adminEmail: res.admin_email,
    });
  } else {
    setActiveRolePreview(null);
  }
  return res;
}

export async function restoreOriginalAdmin(): Promise<RoleSwitchResponse> {
  const res = await apiFetch<RoleSwitchResponse>("/auth/role-preview/restore", {
    method: "POST",
  });
  markAuthSession();
  await fetchSession(true);
  notifySessionChange();
  setActiveRolePreview(null);
  return res;
}
