import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, User } from '../utils/api';
import { storage } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (phoneNumber: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const token = await storage.getToken();
      const savedUser = await storage.getUser();
      
      if (token && savedUser) {
        api.setToken(token);
        setUser(savedUser);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function signIn(phoneNumber: string, code: string) {
    const response = await api.verifyPhone(phoneNumber, code);
    
    // Save token and user
    await storage.saveToken(response.token);
    await storage.saveUser(response.user);
    
    api.setToken(response.token);
    setUser(response.user);
  }

  async function signOut() {
    await storage.clear();
    api.clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}