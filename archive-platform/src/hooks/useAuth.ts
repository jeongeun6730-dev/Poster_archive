// src/hooks/useAuth.ts
'use client';

import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange, isAdmin } from '@/lib/auth';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  return {
    user,
    loading,
    isLoggedIn: !!user,
    isAdmin: user ? isAdmin(user.uid) : false,
    canEdit: (uploaderId: string) =>
      !!user && (user.uid === uploaderId || isAdmin(user.uid)),
  };
}
