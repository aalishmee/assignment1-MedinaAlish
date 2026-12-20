const http = require('http');
const { URL } = require('url');
const { resolve } = require('./router');
const { sendError, parseBody } = require('./utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const method = req.method;
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] ${method} ${pathname} ${res.statusCode} - ${duration}ms`
    );
  });

  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const route = resolve(method, url.pathname);

    if (route.notFound) {
      return sendError(res, 404, 'Not found');
    }

    if (route.methodNotAllowed) {
      return sendError(res, 405, 'Method not allowed', undefined, {
        Allow: route.allow.join(', '),
      });
    }

    let body = {};
    if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      try {
        body = await parseBody(req);
      } catch (err) {
        if (err.code === 'INVALID_JSON') {
          return sendError(res, 400, 'Invalid JSON body');
        }
        if (err.code === 'NOT_OBJECT') {
          return sendError(res, 400, 'Request body must be a JSON object');
        }
        throw err;
      }
    }

    await route.handler(req, res, {
      params: route.params,
      query: url.searchParams,
      body,
    });
  } catch (err) {
    console.error('Unhandled error:', err);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});