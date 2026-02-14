import { ChangePasswordForm } from "@/components/auth/change-password-form";

export default function ChangePasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 via-emerald-50/30 to-slate-50 p-4">
      <div className="relative z-10 w-full">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
