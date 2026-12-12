"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Lock, Mail, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { adminLoginSchema, validateWithSchema } from "@/lib/validation";

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(adminLoginSchema, {
      email,
      password,
    });
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      toast({
        title: "Welcome back!",
        description: "Signed in to Orson InfoTech Admin CMS.",
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast({
        title: "Login Failed",
        description:
          err instanceof Error ? err.message : "Invalid credentials.",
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
              className="object-contain"
            />
          </div>
          <CardTitle className="text-2xl font-extrabold text-foreground">
            Orson Admin CMS
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Sign in to manage dynamic stats, services, projects, training courses, blogs & media.
          </p>
        </CardHeader>

        <CardContent>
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
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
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
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  className="pl-9 h-10 text-sm"
                  placeholder="Enter admin password"
                />
              </div>
              <FieldError message={errors.password} />
            </div>

            <Button
              type="submit"
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-[11px] text-center text-muted-foreground pt-2">
              Default seed credentials are configured in your{" "}
              <code className="px-1 py-0.5 rounded bg-muted">.env</code> file.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
