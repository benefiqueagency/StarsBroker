import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/client';
import { IntlContext } from '../config/intlContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const { setLocale } = useContext(IntlContext);

	const refresh = useCallback(async () => {
		try {
			const { user } = await authApi.me();
			setUser(user);
			return user;
		} catch {
			setUser(null);
			return null;
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		refresh();
	}, [refresh]);

	const login = useCallback(
		async (body) => {
			await authApi.login(body);
			const me = await refresh();
			if (me) setLocale(me.lang);
			return me;
		},
		[refresh, setLocale],
	);

	const register = useCallback(
		async (body) => {
			await authApi.register(body);
			return refresh();
		},
		[refresh],
	);

	const logout = useCallback(async () => {
		try {
			await authApi.logout();
		} finally {
			setUser(null);
		}
	}, []);

	const value = useMemo(
		() => ({ user, loading, refresh, login, register, logout, setUser }),
		[user, loading, refresh, login, register, logout],
	);
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
