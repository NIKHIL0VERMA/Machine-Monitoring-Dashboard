"use client";

import React from 'react';
import { AuthProvider, useAuth } from "../context/AuthContext";

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-lg">
        <p className="animate-pulse">Loading authentication...</p>
      </div>
    );
  }
  return <>{children}</>;
}

export default function AuthClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthWrapper>{children}</AuthWrapper>
    </AuthProvider>
  );
}
