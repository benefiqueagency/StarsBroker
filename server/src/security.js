import crypto from 'node:crypto';

export const randomToken = () => crypto.randomBytes(32).toString('base64url');
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export class HttpError extends Error {
	constructor(statusCode, code, message = code) {
		super(message);
		this.statusCode = statusCode;
		this.code = code;
	}
}
