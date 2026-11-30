import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive?: boolean;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}

interface AuthStore {
  user: AuthUser | null;
  isLoading: boolean;
  initialized: boolean;
  checkAuth: () => Promise<AuthUser | null>;
  login: (emailOrPhone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<{ success: boolean; error?: string; user?: AuthUser }>;
  setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      initialized: false,

      setUser: (user) => set({ user }),

      checkAuth: async () => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/me", {
            method: "GET",
            headers: { "Cache-Control": "no-cache" },
          });
          const data = await res.json();
          if (data?.success && data.user) {
            set({ user: data.user, isLoading: false, initialized: true });
            return data.user;
          } else {
            set({ user: null, isLoading: false, initialized: true });
            return null;
          }
        } catch (err) {
          console.error("Auth check failed:", err);
          set({ isLoading: false, initialized: true });
          return null;
        }
      },

      login: async (emailOrPhone, password) => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ emailOrPhone, password }),
          });
          const data = await res.json();

          if (!res.ok || !data.success) {
            set({ isLoading: false });
            return { success: false, error: data.error || "ورود ناموفق بود." };
          }

          set({ user: data.user, isLoading: false, initialized: true });
          return { success: true };
        } catch (err: any) {
          set({ isLoading: false });
          return { success: false, error: err.message || "خطای برقراری ارتباط با سرور." };
        }
      },

      register: async (payload) => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();

          if (!res.ok || !data.success) {
            set({ isLoading: false });
            return { success: false, error: data.error || "ثبت‌نام ناموفق بود." };
          }

          set({ user: data.user, isLoading: false, initialized: true });
          return { success: true };
        } catch (err: any) {
          set({ isLoading: false });
          return { success: false, error: err.message || "خطای برقراری ارتباط با سرور." };
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } catch (err) {
          console.error("Logout request failed:", err);
        } finally {
          set({ user: null, isLoading: false });
        }
      },

      updateProfile: async (payload) => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();

          if (!res.ok || !data.success) {
            set({ isLoading: false });
            return { success: false, error: data.error || "به‌روزرسانی ناموفق بود." };
          }

          set({ user: data.user, isLoading: false });
          return { success: true, user: data.user };
        } catch (err: any) {
          set({ isLoading: false });
          return { success: false, error: err.message || "خطا در برقراری ارتباط." };
        }
      },
    }),
    {
      name: "az_pharmacy_auth_store",
      partialize: (state) => ({ user: state.user }),
    }
  )
);
