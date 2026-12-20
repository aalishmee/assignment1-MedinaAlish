const handlers = require('./handlers');

const ROUTES = [
  { pattern: '/', methods: { GET: handlers.getInfo } },
  {
    pattern: '/api/songs',
    methods: {
      GET: handlers.listSongs,
      POST: handlers.createSong,
    },
  },
  {
    pattern: '/api/songs/:id',
    methods: {
      GET: handlers.getSong,
      PUT: handlers.replaceSong,
      PATCH: handlers.patchSong,
      DELETE: handlers.deleteSong,
    },
  },
];

function segments(pathname) {
  return pathname.split('/').filter(Boolean);
}

function matchPattern(pattern, pathname) {
  const pSeg = segments(pattern);
  const uSeg = segments(pathname);
  if (pSeg.length !== uSeg.length) return null;

  const params = {};
  for (let i = 0; i < pSeg.length; i++) {
    if (pSeg[i].startsWith(':')) {
      params[pSeg[i].slice(1)] = decodeURIComponent(uSeg[i]);
    } else if (pSeg[i] !== uSeg[i]) {
      return null;
    }
  }
  return params;
}

function resolve(method, pathname) {
  const upper = method.toUpperCase();
  let pathMatched = false;
  let allowed = [];

  for (const route of ROUTES) {
    const params = matchPattern(route.pattern, pathname);
    if (params === null) continue;

    pathMatched = true;
    const methods = Object.keys(route.methods);
    allowed = allowed.concat(methods);

    if (route.methods[upper]) {
      return { handler: route.methods[upper], params };
    }
  }

  if (pathMatched) {
    return { methodNotAllowed: true, allow: [...new Set(allowed)] };
  }
  return { notFound: true };
}

module.exports = { resolve };