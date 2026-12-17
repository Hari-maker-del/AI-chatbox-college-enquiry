import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, User, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useOnyxTheme } from "@/hooks/useOnyxTheme";
import { safeRedirectPath } from "@/lib/onyx";
import { isNativeApp } from "@/lib/platform";
import { toast } from "sonner";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState<string | null>(null);
  const { user, isLoading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirectTo = safeRedirectPath(params.get("redirect"));
  useOnyxTheme();

  useEffect(() => {
    document.title = isLogin ? "Sign in · ONYX" : "Create account · ONYX";
  }, [isLogin]);

  if (!isLoading && user) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();
    if (!isLogin && trimmedName.length < 2) {
      toast.error("Please enter your name.");
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(trimmedEmail, password);
        toast.success("Welcome back.");
        navigate(redirectTo, { replace: true });
      } else {
        const { needsConfirmation } = await signUp(trimmedEmail, password, trimmedName);
        if (needsConfirmation) {
          setPendingConfirmation(trimmedEmail);
          setIsLogin(true);
          setPassword("");
        } else {
          toast.success("Account created.");
          navigate(redirectTo, { replace: true });
        }
      }
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-sm">
        {!isNativeApp && (
          <Button variant="ghost" onClick={() => navigate("/")} className="mb-6 -ml-3 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to ONYX
          </Button>
        )}

        <div className="rounded-2xl border border-border bg-card p-7 sm:p-8">
          <div className="mb-7">
            <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-lg font-semibold text-primary">
              O
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">{isLogin ? "Sign in to ONYX" : "Create your account"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLogin ? "Continue where you left off." : "Your personal assistant starts here."}
            </p>
          </div>

          {pendingConfirmation && (
            <div role="status" className="mb-5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground">
              We sent a confirmation link to <span className="font-medium">{pendingConfirmation}</span>. Confirm your email, then {isNativeApp ? "come back to the app and " : ""}sign in.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" className="pl-10" autoComplete="name" maxLength={100} required />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10" autoComplete="email" maxLength={254} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? "Your password" : "At least 8 characters"}
                  className="pl-10"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  minLength={isLogin ? 6 : 8}
                  maxLength={72}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="h-11 w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLogin ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setPendingConfirmation(null);
              }}
              className="text-sm text-primary hover:underline"
            >
              {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Auth;
