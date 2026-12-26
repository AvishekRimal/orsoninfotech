"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import {
  adminLoginSchema,
  adminSetupSchema,
  validateWithSchema,
} from "@/lib/validation";

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await apiFetch<{ hasAdmin: boolean }>(
          "/api/auth/setup-status"
        );
        setHasAdmin(res.hasAdmin);
      } catch {
        setHasAdmin(true);
      } finally {
        setCheckingSetup(false);
      }
    };
    checkStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = hasAdmin ? adminLoginSchema : adminSetupSchema;
    const values = hasAdmin
      ? { email, password }
      : { email, password, confirmPassword };

    const fieldErrors = await validateWithSchema(schema, values);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      if (hasAdmin) {
        await apiFetch("/api/auth/login", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({ email, password }),
        });
        toast({
          title: "Welcome back!",
          description: "Signed in to Orson InfoTech Admin CMS.",
        });
      } else {
        await apiFetch("/api/auth/setup", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({ email, password, confirmPassword }),
        });
        toast({
          title: "Admin Account Created!",
          description: "Your administrator account is ready.",
        });
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast({
        title: hasAdmin ? "Login Failed" : "Setup Failed",
        description:
          err instanceof Error ? err.message : "Authentication failed.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-4 py-12 relative">
      <div className="absolute top-5 left-5 right-5 flex items-center justify-between max-w-5xl mx-auto">
        <Button variant="outline" size="sm" asChild>
          <Link href="/">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
        </Button>
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-md border border-border shadow-elevated">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-secondary/12 border border-secondary/20 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="Orson InfoTech"
              width={28}
              height={28}
              className="rounded-full object-contain"
            />
          </div>
          <CardTitle className="text-2xl font-extrabold text-foreground">
            {checkingSetup
              ? "Orson Admin CMS"
              : hasAdmin
                ? "Orson Admin CMS"
                : "Create Admin Account"}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {checkingSetup
              ? "Checking administrator setup..."
              : hasAdmin
                ? "Sign in to manage dynamic stats, services, projects, training courses, blogs & media."
                : "No admin account found in the database. Create your administrator credentials to continue."}
          </p>
        </CardHeader>

        <CardContent>
          {checkingSetup ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-secondary" />
              Checking database...
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: "" }));
                      }
                    }}
                    className="pl-9 h-10 text-sm"
                    placeholder="Enter admin email"
                  />
                </div>
                <FieldError message={errors.email} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: "" }));
                      }
                    }}
                    className="pl-9 pr-10 h-10 text-sm"
                    placeholder={
                      hasAdmin
                        ? "Enter admin password"
                        : "Create a password (min 6 chars)"
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-2.5 p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <FieldError message={errors.password} />
              </div>

              {!hasAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) {
                          setErrors((prev) => ({
                            ...prev,
                            confirmPassword: "",
                          }));
                        }
                      }}
                      className="pl-9 pr-10 h-10 text-sm"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2.5 p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <FieldError message={errors.confirmPassword} />
                </div>
              )}

              <Button
                type="submit"
                variant="gradient"
                size="lg"
                className="w-full"
                loading={loading}
              >
                {hasAdmin ? (
                  <>
                    {loading ? "Signing in..." : "Sign In"}
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </>
                ) : (
                  <>
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                    {loading ? "Creating Account..." : "Create Admin Account"}
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
