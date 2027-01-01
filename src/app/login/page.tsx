'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { siteConfig } from '@/config/site.config';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lc_last_username');
      if (saved) setUsername(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Ingresá usuario y contraseña.');
      return;
    }
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = (await response.json()) as { message?: string; redirectTo?: string };

      if (!response.ok) {
        setError(data.message ?? 'No pudimos iniciar sesión.');
        return;
      }

      try {
        localStorage.setItem('lc_last_username', username.trim());
      } catch {
        /* ignore */
      }

      router.push(data.redirectTo ?? '/');
      router.refresh();
    } catch {
      setError('Error de conexión. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page--split">
      <aside className="auth-art" aria-hidden="true">
        <svg width="0" height="0" style={{ position: 'absolute' }} focusable="false">
          <filter id="lp-auth-motion">
            <feGaussianBlur stdDeviation="26 0" />
          </filter>
        </svg>
        <div className="auth-art__photo">
          <Image src="/master1.png" alt="" fill sizes="55vw" priority />
        </div>
        <div className="auth-art__photo auth-art__photo--blur">
          <Image src="/master1.png" alt="" fill sizes="55vw" />
        </div>
        <div className="auth-art__grain" />
        <div className="auth-art__inner">
          <span className="auth-art__brand">
            <Image src="/logo-lc-escudo.png" alt="" width={22} height={28} />
            {siteConfig.name}
          </span>
          <div>
            <span className="auth-art__eyebrow">Panel del equipo</span>
            <p className="auth-art__title">
              Grillas, asistencia e informes, <em>en un solo lugar.</em>
            </p>
            <ul className="auth-art__roles">
              <li>Admin</li>
              <li>Administración</li>
              <li>Chofer</li>
              <li>Celadora</li>
            </ul>
          </div>
        </div>
      </aside>

      <main className="auth-card">
        <div className="auth-card__inner">
          <div>
            <p className="auth-card__tag">Acceso interno</p>
            <h1 className="auth-card__title">Iniciar sesión</h1>
            <p className="auth-card__text">Ingresá con el usuario y la contraseña asignados.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <div className="auth-pw">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-controls="password"
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {error && (
              <p className="form-feedback form-feedback--error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className="auth-card__back">
            <Link href="/">← Volver al inicio</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
