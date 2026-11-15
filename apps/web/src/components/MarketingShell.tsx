import { useEffect, useId, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { APP_NAME } from '@studentos/shared';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { MarketingLenis } from '../marketing/scroll/MarketingLenis';
import { AmbientBackdrop } from '../motion/AmbientBackdrop';
import { MarketingWebGLField } from '../motion/MarketingWebGLField';
import { PageFade } from '../motion/PageFade';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/Button';
import { VerifyEmailBanner } from './VerifyEmailBanner';

export function MarketingShell() {
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const navId = useId();

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  function closeNav() {
    setNavOpen(false);
  }

  return (
    <MarketingLenis>
      <div className="marketing-shell" data-marketing-surface="futura">
        <AmbientBackdrop />
        <MarketingWebGLField />
        <header className="marketing-topbar">
          <div className="marketing-container marketing-topbar-inner">
            <NavLink to="/" className="brand-mark" onClick={closeNav}>
              <span className="brand-mark-orb" aria-hidden="true" />
              <span className="brand-mark-text">{APP_NAME}</span>
            </NavLink>
            <div className="marketing-topbar-actions">
              <ThemeToggle />
              <Button
                className="marketing-nav-toggle"
                variant="ghost"
                size="icon"
                aria-label={navOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={navOpen}
                aria-controls={navId}
                onClick={() => setNavOpen((open) => !open)}
              >
                {navOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
              </Button>
              <nav
                id={navId}
                className={navOpen ? 'marketing-nav open' : 'marketing-nav'}
                aria-label="Primary"
              >
                <div className="marketing-nav-links">
                  <NavLink to="/" end onClick={closeNav}>
                    Home
                  </NavLink>
                  <NavLink to="/features" onClick={closeNav}>
                    Features
                  </NavLink>
                  <NavLink to="/how-it-works" onClick={closeNav}>
                    How it works
                  </NavLink>
                  <NavLink to="/help" onClick={closeNav}>
                    Help
                  </NavLink>
                </div>
                <div className="marketing-nav-auth">
                  {user ? (
                    <>
                      <NavLink to="/app" className="marketing-nav-login" onClick={closeNav}>
                        App
                      </NavLink>
                      <button
                        type="button"
                        className="marketing-nav-cta"
                        onClick={() => void logout()}
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <NavLink to="/login" className="marketing-nav-login" onClick={closeNav}>
                        Login
                      </NavLink>
                      <NavLink to="/register" className="marketing-nav-cta" onClick={closeNav}>
                        Register
                      </NavLink>
                    </>
                  )}
                </div>
              </nav>
            </div>
          </div>
        </header>
        <VerifyEmailBanner />
        <main className="marketing-main">
          <PageFade>
            <Outlet />
          </PageFade>
        </main>
        <footer className="marketing-footer">
          <div className="marketing-container marketing-footer-inner">
            <p style={{ margin: 0 }}>Free for students. Built for academic clarity.</p>
            <p style={{ margin: 0 }}>
              <NavLink to="/privacy">Privacy</NavLink>
              {' · '}
              <NavLink to="/terms">Terms</NavLink>
              {' · '}
              <NavLink to="/help">Help</NavLink>
            </p>
          </div>
        </footer>
      </div>
    </MarketingLenis>
  );
}
