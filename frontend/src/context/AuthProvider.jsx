import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";
import { notify } from "../utils/toast";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  async function login(credentials) {
    try {
      const data = await loginUser(credentials);
      setUser(data.user);
      notify.success("Welcome back!");
      return data;
    } catch (error) {
      notify.error(error.message || "Could not log in.");
      throw error;
    }
  }
  async function register(details) {
    try {
      const data = await registerUser(details);
      notify.success("Account created successfully.");
      return data;
    } catch (error) {
      notify.error(error.message || "Could not create your account.");
      throw error;
    }
  }
  async function logout() {
    try {
      await logoutUser();
      setUser(null);
      notify.success("You have been logged out.");
    } catch (error) {
      notify.error(error.message || "Could not log out.");
      throw error;
    }
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
