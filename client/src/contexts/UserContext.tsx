import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserSettings } from '@/types';
import { localStorageService } from '@/services/storage';
import { apiRequest } from '@/lib/queryClient';

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  setupUser: (settings: UserSettings) => Promise<void>;
  switchUser: () => void;
  isFirstTime: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const savedUser = localStorageService.getUser();
      if (savedUser) {
        setUser(savedUser);
      } else {
        setIsFirstTime(true);
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  const setupUser = async (settings: UserSettings) => {
    try {
      setIsLoading(true);
      const response = await apiRequest('POST', '/api/users', settings);
      const newUser = await response.json();
      
      setUser(newUser);
      localStorageService.saveUser(newUser);
      setIsFirstTime(false);
    } catch (error) {
      throw new Error('Failed to setup user');
    } finally {
      setIsLoading(false);
    }
  };

  const switchUser = () => {
    localStorageService.clearUser();
    localStorageService.clearAllCache();
    setUser(null);
    setIsFirstTime(true);
  };

  return (
    <UserContext.Provider value={{
      user,
      isLoading,
      setupUser,
      switchUser,
      isFirstTime
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
