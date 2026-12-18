import React, {
  createContext,
  useContext,
  useMemo,
} from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const value = useMemo(
    () => ({
      authenticationRequired: false,
      authUnavailable: true,
      isAuthenticated: true,
      user: null,
      login: async () => {
        throw new Error(
          'Authentication is not implemented by the existing backend.'
        );
      },
    }),
    []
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
