function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendError(res, status, message, details, extraHeaders = {}) {
  const error = { status, message };
  if (details && details.length > 0) error.details = details;
  sendJson(res, status, { error }, extraHeaders);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const LIMIT = 1024 * 100;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > LIMIT) {
        reject({ code: 'NOT_OBJECT' });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        return reject({ code: 'INVALID_JSON' });
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return reject({ code: 'INVALID_JSON' });
      }
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return reject({ code: 'NOT_OBJECT' });
      }
      resolve(parsed);
    });

    req.on('error', () => reject({ code: 'INVALID_JSON' }));
  });
}

module.exports = { sendJson, sendError, parseBody };