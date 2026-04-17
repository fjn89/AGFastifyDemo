import { useEffect, useState } from 'react';
import { fetchMe, login, signup } from '../api/auth';
import { AuthContext } from './auth-context';

const STORAGE_KEY = 'taskflow-auth';

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored
      ? JSON.parse(stored)
      : {
          token: null,
          user: null,
        };
  });
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(auth.token));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    async function bootstrap() {
      if (!auth.token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const response = await fetchMe(auth.token);
        setAuth({
          token: auth.token,
          user: response.user,
        });
      } catch {
        setAuth({
          token: null,
          user: null,
        });
      } finally {
        setIsBootstrapping(false);
      }
    }

    bootstrap();
  }, [auth.token]);

  async function signIn(credentials) {
    const response = await login(credentials);
    setAuth(response);
    return response;
  }

  async function signUp(payload) {
    const response = await signup(payload);
    setAuth(response);
    return response;
  }

  function signOut() {
    setAuth({
      token: null,
      user: null,
    });
  }

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        user: auth.user,
        isAuthenticated: Boolean(auth.token),
        isBootstrapping,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
