"use client";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../utils/api";

export default function Home() {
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] p-4">
      <div className="bg-[var(--card-background)] rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 w-full max-w-md p-8 space-y-6 border border-[var(--card-border)] animate-fade-in">
        <h2 className="text-4xl font-bold text-center text-[var(--foreground)] mb-2">Welcome</h2>
        <p className="text-center text-lg text-neutral-600 dark:text-neutral-400">Sign in to your account</p>
        <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-950 border border-primary-200 dark:border-primary-700 rounded-lg text-sm text-primary-800 dark:text-primary-200 shadow-inner animate-slide-in-up">
          <p className="font-semibold text-base mb-1">Demo Credentials:</p>
          <p className="text-sm">Email: <b className="font-medium">admin@example.com</b></p>
          <p className="text-sm">Password: <b className="font-medium">password123</b></p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-5 py-3 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-neutral-100 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-50 placeholder-neutral-500 dark:placeholder-neutral-400 text-base transition-all duration-200 focus:scale-[1.01]"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-5 py-3 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-neutral-100 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-50 placeholder-neutral-500 dark:placeholder-neutral-400 text-base transition-all duration-200 focus:scale-[1.01]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-95"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          {error && <div className="text-red-500 dark:text-red-400 text-sm mt-3 text-center font-medium animate-pulse">{error}</div>}
        </form>
      </div>
    </div>
  );
}
