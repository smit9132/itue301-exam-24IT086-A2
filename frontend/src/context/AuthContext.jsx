import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const stored = JSON.parse(localStorage.getItem('medislot-auth') || 'null');
    if (stored?.token && stored?.user) {
      return stored;
    }
  } catch {
    localStorage.removeItem('medislot-auth');
  }
  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  function login({ token, user }) {
    const nextAuth = { token, user };
    localStorage.setItem('medislot-auth', JSON.stringify(nextAuth));
    setAuth(nextAuth);
  }

  function logout() {
    localStorage.removeItem('medislot-auth');
    setAuth({ token: null, user: null });
  }

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      role: auth.user?.role || null,
      login,
      logout,
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}
