"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Loader2, AtSign, Check, X, ShieldCheck, Sparkles } from "lucide-react";

export function SetDisplayNameForm() {
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const { refreshUser } = useAuth();

  // Validate format locally
  const validateFormat = (name: string) => {
    if (name.length < 2) return "Must be at least 2 characters";
    if (name.length > 30) return "Must be at most 30 characters";
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 ]*[a-zA-Z0-9]$/.test(name)) {
      return "Only letters, numbers, and spaces (no leading/trailing spaces)";
    }
    return null;
  };

  // Check availability with debounce
  const checkAvailability = async (name: string) => {
    const formatError = validateFormat(name);
    if (formatError) {
      setError(formatError);
      setIsAvailable(null);
      return;
    }

    setError("");
    setIsChecking(true);

    try {
      const res = await fetch(
        `/api/users/search?q=${encodeURIComponent(name)}&exact=true`,
      );
      const data = await res.json();
      const taken = data.users?.some(
        (u: { displayName: string }) =>
          u.displayName.toLowerCase() === name.toLowerCase(),
      );
      setIsAvailable(!taken);
      if (taken) setError("This display name is already taken");
    } catch {
      setIsAvailable(null);
    } finally {
      setIsChecking(false);
    }
  };

  const handleChange = (value: string) => {
    setDisplayName(value);
    setIsAvailable(null);
    setError("");

    // Debounced check
    if (value.length >= 2) {
      const timer = setTimeout(() => checkAvailability(value), 500);
      return () => clearTimeout(timer);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formatError = validateFormat(displayName);
    if (formatError) {
      setError(formatError);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to set display name");
        return;
      }

      toast.success("Display name set successfully!");
      await refreshUser();
      router.push("/dashboard");
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const checks = [
    {
      label: "2–30 characters",
      met: displayName.length >= 2 && displayName.length <= 30,
    },
    {
      label: "Letters, numbers & spaces only",
      met: /^[a-zA-Z0-9][a-zA-Z0-9 ]*[a-zA-Z0-9]$/.test(displayName),
    },
    { label: "Unique display name", met: isAvailable === true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-md"
    >
      <Card className="border-0 bg-surface shadow-2xl">
        <CardHeader className="space-y-4 pb-2 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-brand-dark shadow-lg"
          >
            <AtSign className="h-8 w-8 text-white" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-heading">
              Choose Your Display Name
            </h1>
            <p className="mt-1 text-sm text-subtle">
              This is how others will tag you in chat with{" "}
              <span className="font-semibold text-brand-fg">@mentions</span>
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="text-sm font-medium">
                Display Name
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-hint font-medium">
                  @
                </span>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => handleChange(e.target.value)}
                  placeholder="JohnDoe"
                  className="h-12 pl-8 pr-10 rounded-xl border-surface-border text-base focus:border-brand focus:ring-brand"
                  disabled={isLoading}
                  autoFocus
                />
                {displayName.length >= 2 && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    {isChecking ? (
                      <Loader2 className="h-4 w-4 animate-spin text-hint" />
                    ) : isAvailable === true ? (
                      <Check className="h-4 w-4 text-success-fg" />
                    ) : isAvailable === false ? (
                      <X className="h-4 w-4 text-danger-fg" />
                    ) : null}
                  </span>
                )}
              </div>
              {error && <p className="text-sm text-danger-fg">{error}</p>}
            </div>

            {displayName.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-2 rounded-xl bg-surface-raised p-3"
              >
                {checks.map((check, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    {check.met ? (
                      <Check className="h-4 w-4 text-success-fg" />
                    ) : (
                      <X className="h-4 w-4 text-hint" />
                    )}
                    <span
                      className={check.met ? "text-success-fg" : "text-subtle"}
                    >
                      {check.label}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}

            <div className="rounded-xl border border-surface-border bg-surface-raised/50 p-3">
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 text-brand-fg shrink-0" />
                <p className="text-xs text-subtle leading-relaxed">
                  Your display name will appear in the team chat. Other members
                  can tag you using{" "}
                  <strong className="text-heading">
                    @{displayName || "YourName"}
                  </strong>
                </p>
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-xl bg-linear-to-r from-brand to-brand-dark text-base font-semibold shadow-lg hover:from-brand-dark hover:to-brand-dark disabled:opacity-50"
              disabled={
                isLoading ||
                isChecking ||
                !isAvailable ||
                displayName.length < 2
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Continue to Dashboard
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
