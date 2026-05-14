import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { User as APIUser } from "../types/api";

// Definimos o tipo de usuário que o FRONT-END espera (com o avatar)
export type User = APIUser & {
  avatar: string;
  role: string;
};

type AuthCtx = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

const SESSION_KEY = "@nexus.session";
const TOKEN_KEY = "@CDA:token";

// Função auxiliar para gerar a URL do avatar baseada no nome
const generateAvatar = (name: string) => 
  `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedSession = localStorage.getItem(SESSION_KEY);
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (savedSession && savedToken) {
        try {
          setUser(JSON.parse(savedSession));
        } catch {
          localStorage.removeItem(SESSION_KEY);
          localStorage.removeItem(TOKEN_KEY);
        }
      }
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [user, isInitialized]);

  const login: AuthCtx["login"] = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { token, user: userData } = response.data;

    // Injetamos o avatar dinâmico no objeto que veio da API
    const userWithAvatar: User = {
      ...userData,
      avatar: generateAvatar(userData.name)
    };

    localStorage.setItem(TOKEN_KEY, token);
    setUser(userWithAvatar);
  };

  const register: AuthCtx["register"] = async (data) => {
    // 1. Cria o usuário no banco (a API não recebe o campo avatar)
    await api.post("/users", data);
    
    // 2. Após criar, fazemos o login automático para pegar o Token e os dados
    // Isso garante a mesma UX do seu mock (registrou -> já caiu no dashboard)
    await login(data.email, data.password);
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile: AuthCtx["updateProfile"] = async (data) => {
    if (!user) return;
    const response = await api.put(`/users/${user.id}`, data);
    
    // Ao atualizar, mantemos o avatar dinâmico (caso o nome mude)
    setUser({
      ...response.data,
      avatar: generateAvatar(response.data.name)
    });
  };

  if (!isInitialized) return null;

  return (
    <Ctx.Provider value={{ user, login, register, logout, updateProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used within an AuthProvider");
  return c;
}