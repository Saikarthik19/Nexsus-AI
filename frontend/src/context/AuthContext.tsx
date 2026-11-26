
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextProps {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Restore saved login safely
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (savedToken && savedUser && savedUser !== 'undefined') {
        const parsedUser = JSON.parse(savedUser);

        if (parsedUser && typeof parsedUser === 'object') {
          setToken(savedToken);
          setUser(parsedUser);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } catch (error) {
      console.error('Failed to restore saved session:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, []);

  // Connect to the deployed backend
  const backendURL = import.meta.env.VITE_BACKEND_URL;
  const API_BASE_URL = backendURL
    ? `${backendURL.replace(/\/+$/, '')}/api`
    : '/api';

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    withCredentials: true,
  });

  const login = async (email: string, password: string) => {
    const resp = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = resp.data;

    if (!newToken || !newUser) {
      throw new Error('Invalid login response from server');
    }

    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const register = async (name: string, email: string, password: string) => {
    const resp = await api.post('/auth/register', { name, email, password });
    const { token: newToken, user: newUser } = resp.data;

    if (!newToken || !newUser) {
      throw new Error('Invalid registration response from server');
    }

    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
