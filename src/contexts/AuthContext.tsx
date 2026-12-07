import { createContext, ReactNode, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from "firebase/auth";
import { toast } from "react-toastify";

import { auth, googleProvider } from "../services/firebase";

export type User = {
  id: string;
  name: string;
  avatar: string;
};

type AuthContextType = {
  user: User | undefined;
  loading: boolean;
  signInWithGoogle: () => Promise<User | undefined>;
  signOut: () => Promise<void>;
};

type AuthContextProviderProps = {
  children: ReactNode;
};

export const AuthContext = createContext({} as AuthContextType);

function toUser(user: FirebaseUser): User {
  const name = user.displayName || user.email || "Usuário";
  return {
    id: user.uid,
    name,
    // Contas sem foto recebem um avatar com as iniciais, em vez de quebrar o login.
    avatar:
      user.photoURL ||
      `https://ui-avatars.com/api/?background=835afd&color=fff&name=${encodeURIComponent(name)}`,
  };
}

export function AuthContextProvider({ children }: AuthContextProviderProps) {
  const [user, setUser] = useState<User>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser ? toUser(firebaseUser) : undefined);
      setLoading(false);
    });
  }, []);

  async function signInWithGoogle() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedIn = toUser(result.user);
      setUser(signedIn);
      return signedIn;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "auth/popup-blocked") {
        toast.warn("O navegador bloqueou a janela de login. Permita pop-ups para este site e tente de novo.");
      } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        toast.error("Não foi possível entrar com o Google. Tente novamente.");
        console.error(error);
      }
      return undefined;
    }
  }

  async function signOut() {
    await firebaseSignOut(auth);
    setUser(undefined);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
