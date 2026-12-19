import { FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Alert, Button, Input, Label, useToast } from '../components/ui';
import { Reveal } from '../motion/Reveal';
import { setPageMeta } from '../lib/meta';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';

export function LoginPage() {
  const { login, loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { push } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  useEffect(() => {
    setPageMeta({
      title: 'Login — STUDENTOS',
      description: 'Sign in to STUDENTOS.',
      robots: 'noindex,nofollow',
    });
  }, []);

  if (user) {
    return <Navigate to="/app" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await login(email, password);
      push({ title: 'Welcome back', tone: 'success' });
      const from = (location.state as { from?: string } | null)?.from ?? '/app';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setPending(false);
    }
  }


  async function onGoogleCredential(credential: string) {
    setGooglePending(true);
    setError(null);
    try {
      await loginWithGoogle(credential);
      push({ title: 'Welcome back', tone: 'success' });
      const from = (location.state as { from?: string } | null)?.from ?? '/app';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setGooglePending(false);
    }
  }
  return (
    <div className="auth-bleed auth-bleed--live">
      <div className="auth-stage">
        <Reveal>
          <aside className="auth-copy">
            <p className="brand-mark" style={{ margin: 0 }}>
              STUDENTOS
            </p>
            <h1>Sign in to your academic OS</h1>
            <p>
              Pick up where you left off — courses, GPA, attendance risk, notes, quizzes, and your
              study plan in one place.
            </p>
          </aside>
        </Reveal>
        <Reveal>
          <section className="panel narrow auth-panel">
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Login</h1>
            <p className="muted" style={{ margin: '0.35rem 0 0' }}>
              Use the email and password for your account.
            </p>
            <p className="muted" style={{ margin: '0.5rem 0 0', fontSize: '0.85rem' }}>
              Sample viewer login:{' '}
              <button
                type="button"
                className="linkish"
                onClick={() => {
                  setEmail('demo@studentos.local');
                  setPassword('DemoViewer123!');
                }}
              >
                demo@studentos.local
              </button>{' '}
              / DemoViewer123!
            </p>
            <div style={{ margin: "1.25rem 0" }}>
              <GoogleSignInButton onCredential={onGoogleCredential} onError={setError} />
            </div>
            <p className="muted" style={{ textAlign: "center" }}>or continue with email</p>
            <form className="form" onSubmit={onSubmit}>
              <div className="form-field">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            <div className="form-field">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
              />
            </div>
            {error ? (
              <Alert tone="danger" title="Could not sign in">
                {error}
              </Alert>
            ) : null}
            <Button type="submit" disabled={pending}>
              {pending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
            <p className="muted">
              <Link to="/forgot-password">Forgot password?</Link> ·{' '}
              <Link to="/register">Create account</Link>
            </p>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

