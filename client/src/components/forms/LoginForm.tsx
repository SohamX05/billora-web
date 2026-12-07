import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { forgotPassword, login, registerAccount, resetPassword } from '../../api';
import { useAuth } from '../../hooks/useAuth';
import { checkEmail, required, type Errors } from '../../lib/validation';
import { TextField } from '../ui/Field';

type Mode = 'login' | 'register' | 'forgot' | 'reset';
type Key = 'name' | 'email' | 'password' | 'token';

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshSession } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const queryPart = location.hash.split('?')[1] || location.search.slice(1);
    if (!queryPart) return;
    const params = new URLSearchParams(queryPart);
    const resetTok = params.get('resetToken');
    if (resetTok) {
      setToken(resetTok);
      setMode('reset');
    }
  }, [location.hash, location.search]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setMessage('');
    setIsError(false);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Errors<Key> = {};
    if (mode === 'register') {
      found.name = required(name, 'Full name');
      found.email = checkEmail(email);
      found.password = password.length >= 8 ? undefined : 'Password must be at least 8 characters.';
    } else if (mode === 'login') {
      found.email = checkEmail(email);
      found.password = password ? undefined : 'Enter your password.';
    } else if (mode === 'forgot') {
      found.email = checkEmail(email);
    } else if (mode === 'reset') {
      found.token = required(token, 'Reset token');
      found.password = password.length >= 8 ? undefined : 'New password must be at least 8 characters.';
    }

    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      if (mode === 'login') {
        const user = await login({ email: email.trim(), password });
        await refreshSession();
        navigate(user.role === 'admin' ? '/admin' : '/account');
      } else if (mode === 'register') {
        await registerAccount({ name: name.trim(), email: email.trim(), password });
        await refreshSession();
        navigate('/account');
      } else if (mode === 'forgot') {
        const res = await forgotPassword(email.trim());
        setMessage(res.message);
      } else {
        const res = await resetPassword(token.trim(), password);
        setMessage(res.message);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === 'register'
      ? 'Create your Billora account'
      : mode === 'forgot'
        ? 'Reset your password'
        : mode === 'reset'
          ? 'Choose a new password'
          : 'Log in to your account';

  const subtitle =
    mode === 'register'
      ? 'Link your trial or licence key using the same email address.'
      : mode === 'forgot'
        ? 'Enter your email and we will send a password reset link.'
        : mode === 'reset'
          ? 'Paste your reset token and choose a new password.'
          : 'See your licence, download Billora again or check your trial days.';

  return (
    <form className="form form--narrow" noValidate onSubmit={onSubmit}>
      <div className="form__intro">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>

      <div className="form__stack">
        {mode === 'register' && (
          <TextField label="Full name" name="registerName" autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
        )}
        {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
          <TextField label="Email" type="email" name="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        )}
        {mode === 'reset' && (
          <TextField label="Reset token" name="resetToken" value={token} error={errors.token} onChange={(e) => setToken(e.target.value)} />
        )}
        {(mode === 'login' || mode === 'register' || mode === 'reset') && (
          <TextField
            label={mode === 'reset' ? 'New password' : 'Password'}
            type="password"
            name="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            error={errors.password}
            hint={mode === 'register' || mode === 'reset' ? 'Minimum 8 characters.' : undefined}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
      </div>

      {message && (
        <p className={`form-alert ${isError ? 'form-alert--error' : 'form-alert--info'}`} role={isError ? 'alert' : 'status'}>
          {message}
        </p>
      )}

      <div className="form__actions">
        <button type="submit" className="btn btn--solid btn--lg" disabled={submitting}>
          {submitting && <span className="spinner" aria-hidden="true" />}
          {submitting
            ? 'Please wait…'
            : mode === 'register'
              ? 'Create account'
              : mode === 'forgot'
                ? 'Send reset link'
                : mode === 'reset'
                  ? 'Update password'
                  : 'Log in'}
        </button>

        {mode === 'login' && (
          <button type="button" className="form__link form__link--btn" onClick={() => switchMode('forgot')}>
            Forgot password?
          </button>
        )}
        {(mode === 'forgot' || mode === 'reset') && (
          <button type="button" className="form__link form__link--btn" onClick={() => switchMode('login')}>
            Back to log in
          </button>
        )}
        {mode === 'forgot' && (
          <button type="button" className="form__link form__link--btn" onClick={() => switchMode('reset')}>
            Enter reset token
          </button>
        )}
      </div>

      <p className="form__fine">
        {mode === 'login' ? (
          <>
            Need a web account?{' '}
            <button type="button" className="form__inline-btn" onClick={() => switchMode('register')}>
              Create account
            </button>{' '}
            or <Link to="/#trial">start a free trial</Link>.
          </>
        ) : mode === 'register' ? (
          <>
            Already have an account?{' '}
            <button type="button" className="form__inline-btn" onClick={() => switchMode('login')}>
              Log in
            </button>
            .
          </>
        ) : null}
      </p>
    </form>
  );
}
