'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/lib/toast';
import { Icon } from '@/components/Icon';
import { ApiError } from '@/lib/apiClient';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { t } = useI18n();
  const { showError } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  const emailRequired = !email;
  const emailInvalid = !emailRequired && !EMAIL_RE.test(email);
  const passwordRequired = !password;
  const formInvalid = emailRequired || emailInvalid || passwordRequired;

  const showEmailError = (touched.email || submitted) && (emailRequired || emailInvalid);
  const showPasswordError = (touched.password || submitted) && passwordRequired;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (formInvalid) return;
    setLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setLoading(false);
      const message = err instanceof ApiError ? err.body?.message : null;
      showError(message || 'Email ou mot de passe incorrect');
    }
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <img className="hero-img" src="/login-hero.webp" alt="Bénévoles d'Entraide Nationale avec des enfants dans un centre d'accueil" />
        <div className="hero-scrim" />
        <div className="login-brand">
          <div className="brand-logo">
            <img src="/entraide-logo-mark.png" alt="Entraide Nationale" />
          </div>
          <span className="brand-title">Entraide Nationale</span>
        </div>
        <p className="login-footer-text">{t('AUTH.FOOTER_MOTTO')}</p>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="form-eyebrow">SIIPE</div>
          <h2 className="card-title">{t('AUTH.LOGIN')}</h2>
          <p className="card-subtitle">Système d'information intégré pour la protection de l'enfance</p>

          <form onSubmit={onSubmit}>
            <div className="field">
              <label>{t('AUTH.EMAIL')}</label>
              <div className="input-with-icon">
                <Icon name="email" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, email: true }))}
                  autoComplete="email"
                />
              </div>
              {showEmailError && (
                <span className="err">{emailRequired ? t('AUTH.EMAIL_REQUIRED') : t('AUTH.EMAIL_INVALID')}</span>
              )}
            </div>

            <div className="field mt-2">
              <label>{t('AUTH.PASSWORD')}</label>
              <div className="input-with-icon">
                <Icon name="lock" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, password: true }))}
                  autoComplete="current-password"
                />
                <button type="button" className="toggle-visibility" onClick={() => setShowPassword(s => !s)}>
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} />
                </button>
              </div>
              {showPasswordError && <span className="err">{t('AUTH.PASSWORD_REQUIRED')}</span>}
            </div>

            <div className="forgot-link">
              <Link href="/auth/reset-password">{t('AUTH.FORGOT_PASSWORD')}</Link>
            </div>

            <button type="submit" className="btn btn-primary full-width login-btn mt-2" disabled={loading}>
              {loading ? <span className="spinner small" /> : <span>{t('AUTH.SIGN_IN')}</span>}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          display: flex;
          min-height: 100vh;
        }

        .login-left {
          flex: 1;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px;
          color: white;
        }
        .hero-img {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
        }
        .hero-scrim {
          position: absolute; inset: 0;
          background: linear-gradient(0deg, rgba(16,49,107,0.9) 0%, rgba(16,49,107,0.2) 45%, rgba(16,49,107,0) 65%);
        }

        .login-brand { display: flex; align-items: center; gap: 10px; position: relative; z-index: 1; }
        .brand-logo {
          width: 34px; height: 34px;
          background: white;
          border-radius: var(--radius-sm);
          display: flex; align-items: center; justify-content: center;
          padding: 4px;
          flex-shrink: 0;
        }
        .brand-logo img { width: 100%; height: 100%; object-fit: contain; }
        .brand-title {
          font-size: 16px;
          font-weight: 700;
          color: white;
        }

        .login-footer-text { position: relative; z-index: 1; margin: 10px 0 0; font-size: 13px; color: #e4e9f5; max-width: 420px; line-height: 1.5; }

        .login-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          background: var(--color-white);
        }

        .login-card { width: 100%; max-width: 380px; }
        .form-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: var(--color-primary); margin-bottom: 6px; }
        .card-title { font-size: 22px; font-weight: 700; color: var(--color-text); margin: 0; }
        .card-subtitle { font-size: 13px; color: var(--color-text-secondary); margin: 6px 0 var(--space-6); }

        .input-with-icon {
          display: flex; align-items: center; gap: 8px;
          border: 1px solid var(--color-border); border-radius: var(--radius-sm);
          padding: 0 12px; height: 44px;
        }
        .input-with-icon :global(.material-icons) { color: var(--color-text-tertiary); font-size: 20px; }
        .input-with-icon input {
          border: none; outline: none; flex: 1; height: 100%;
          font-size: var(--font-base); font-family: inherit; background: none;
        }
        .toggle-visibility { background: none; border: none; cursor: pointer; display: flex; padding: 4px; }

        .err { color: var(--color-danger); font-size: var(--font-xs); margin-top: 2px; display: block; }

        .forgot-link { text-align: end; margin-top: var(--space-1); }
        .forgot-link :global(a) { color: var(--color-primary); font-size: var(--font-sm); font-weight: 500; text-decoration: none; }
        .forgot-link :global(a:hover) { text-decoration: underline; }

        .login-btn {
          height: 48px;
          font-size: var(--font-md);
          width: 100%;
          justify-content: center;
        }
        .spinner.small { width: 20px; height: 20px; border-width: 2px; border-color: rgba(255,255,255,0.4); border-top-color: white; }

        @media (max-width: 768px) {
          .login-left { display: none; }
          .login-right { width: 100%; }
        }
      `}</style>
    </div>
  );
}
