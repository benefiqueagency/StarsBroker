export function publicUser(user, accounts = []) {
	return {
		id: user.id,
		email: user.email,
		username: user.username,
		lang: user.lang,
		role: user.role,
		status: user.status,
		emailVerified: Boolean(user.email_verified_at),
		createdAt: user.created_at,
		fullName: user.full_name ?? null,
		country: user.country ?? null,
		phone: user.phone ?? null,
		birthDate: user.birth_date ? new Date(user.birth_date).toISOString().slice(0, 10) : null,
		avatarUrl: user.avatar_file ? `/api/files/avatar/${user.id}?v=${encodeURIComponent(user.avatar_file.slice(0, 8))}` : null,
		kyc: { status: user.kyc_status ?? 'none', note: user.kyc_note ?? null },
		accounts: accounts.map((a) => ({ id: a.id, type: a.type, currency: a.currency, balance: a.balance })),
	};
}

export async function serializeMe(db, user) {
	const { rows } = await db.query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY type', [user.id]);
	return { user: publicUser(user, rows) };
}
