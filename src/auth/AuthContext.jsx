import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const demoUsers = [
  { name: "Demo Citizen", email: "citizen@demo.com", password: "1234", role: "citizen" },
  { name: "R. Kumar", email: "officer@demo.com", password: "1234", role: "officer", department: "Electricity Department" },
  { name: "S. Meena", email: "meena@demo.com", password: "1234", role: "officer", department: "Sanitation Department" },
  { name: "T. Lakshmi", email: "water@demo.com", password: "1234", role: "officer", department: "Water Department" },
  { name: "A. Prakash", email: "roads@demo.com", password: "1234", role: "officer", department: "Roads Department" },
  { name: "Admin", email: "admin@demo.com", password: "1234", role: "admin" },
];

const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson("user", null));

  const startSession = (account) => {
    const { password, ...safeUser } = account;
    setUser(safeUser);
    localStorage.setItem("user", JSON.stringify(safeUser));
    return safeUser;
  };

  const login = (email, password) => {
    const all = [...demoUsers, ...readJson("users", [])];
    const found = all.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { ok: false, error: "Wrong email or password." };
    return { ok: true, user: startSession(found) };
  };

  const register = (name, email, password) => {
    const registered = readJson("users", []);
    const all = [...demoUsers, ...registered];
    if (all.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const account = { name, email, password, role: "citizen" };
    localStorage.setItem("users", JSON.stringify([...registered, account]));
    return { ok: true, user: startSession(account) };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);