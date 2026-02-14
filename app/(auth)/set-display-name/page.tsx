import { SetDisplayNameForm } from "@/components/auth/set-display-name-form";

export default function SetDisplayNamePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-surface via-brand-light to-surface p-4">
      <div className="relative z-10 w-full">
        <SetDisplayNameForm />
      </div>
    </div>
  );
}
