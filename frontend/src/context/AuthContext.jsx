import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('medislot_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { user: null, token: null, role: null };
      }
    }
    return { user: null, token: null, role: null };
  });

  const login = (userData, token) => {
    const nextAuth = {
      user: userData,
      token,
      role: userData?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem('medislot_auth', JSON.stringify(nextAuth));
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
