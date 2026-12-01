import { randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import config from './config.js';
import { HttpError } from './security.js';

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

// Reads one uploaded file from a multipart request and checks its type by the first bytes, not by the name.
export async function readUpload(req, { maxBytes, allowPdf = false }) {
	const part = await req.file({ limits: { fileSize: maxBytes, files: 1 } });
	if (!part) throw new HttpError(400, 'file_required');
	const buf = await part.toBuffer().catch(() => {
		throw new HttpError(413, 'file_too_large');
	});
	if (part.file.truncated) throw new HttpError(413, 'file_too_large');
	const mime = sniff(buf);
	if (!mime || (mime === 'application/pdf' && !allowPdf)) throw new HttpError(400, 'bad_file_type');
	return { buf, mime, fields: part.fields };
}

function sniff(b) {
	if (b.length < 12) return null;
	if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
	if (b.toString('hex', 0, 8) === '89504e470d0a1a0a') return 'image/png';
	if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
	if (b.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
	return null;
}

export async function saveFile(dir, buf, mime) {
	const name = `${randomBytes(16).toString('hex')}.${EXT[mime]}`;
	const full = path.join(config.uploadDir, dir);
	await mkdir(full, { recursive: true });
	await writeFile(path.join(full, name), buf, { mode: 0o640 });
	return `${dir}/${name}`;
}

export async function removeFile(rel) {
	if (rel) await unlink(path.join(config.uploadDir, rel)).catch(() => {});
}

export function sendFile(reply, rel, { download = false } = {}) {
	const ext = path.extname(rel).slice(1);
	const mime = Object.keys(EXT).find((m) => EXT[m] === ext) || 'application/octet-stream';
	reply.header('Content-Type', mime);
	reply.header('X-Content-Type-Options', 'nosniff');
	reply.header('Cache-Control', 'private, max-age=86400');
	if (download) reply.header('Content-Disposition', `attachment; filename="${path.basename(rel)}"`);
	return reply.send(createReadStream(path.join(config.uploadDir, rel)));
}
