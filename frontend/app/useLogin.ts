"use client";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../utils/api";

export const useLogin = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data, error: apiError } = await loginUser(email, password);
      if (apiError) throw new Error(apiError);
      if (data?.access_token) {
        login(data.access_token);
      } else {
        throw new Error("Login failed: No token received.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    error,
    loading,
    handleSubmit,
  };
};
