import { createContext, useContext, useState, ReactNode } from 'react';

interface DemoAuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  userInfo: any | null;
  login: () => void;
  logout: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextType | undefined>(undefined);

const DEMO_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJjbGllbnRJZCI6InJlY2lwZS1jbGllbnQiLCJ1c2VybmFtZSI6ImRlbW9fdXNlciIsImZ1bGxOYW1lIjoiRMOpbW8gVXNlciIsInJvbGVzIjpbIndyaXRlciIsInJlYWRlciJdLCJzY29wZSI6InJlY2lwZXM6d3JpdGUgcmVjaXBlczpyZWFkIiwiaWF0IjoxNjE2MjM5MDIyfQ.demo-signature';

const DEMO_USER_INFO = {
  sub: 'demo-user',
  preferred_username: 'demo_user',
  name: 'Démo User',
  email: 'demo@test.com',
  email_verified: true,
  realm_access: {
    roles: ['writer', 'reader']
  }
};

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<any | null>(null);

  const login = () => {
    setIsAuthenticated(true);
    setToken(DEMO_TOKEN);
    setUserInfo(DEMO_USER_INFO);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setToken(null);
    setUserInfo(null);
  };

  return (
    <DemoAuthContext.Provider 
      value={{ 
        isAuthenticated, 
        token, 
        userInfo,
        login, 
        logout,
      }}
    >
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const context = useContext(DemoAuthContext);
  if (context === undefined) {
    throw new Error('useDemoAuth must be used within a DemoAuthProvider');
  }
  return context;
}
