const crypto = require('crypto');
const storage = require('./storage');
const { validateSong } = require('./validate');
const { sendJson, sendError } = require('./utils');

function getInfo(req, res) {
  sendJson(res, 200, {
    name: 'Medina Alish',
    group: 'SE-2538',
    variant: 7,
    resource: 'songs',
    endpoints: [
      'GET    /',
      'GET    /api/songs',
      'GET    /api/songs?artist=<value>',
      'GET    /api/songs/:id',
      'POST   /api/songs',
      'PUT    /api/songs/:id',
      'PATCH  /api/songs/:id',
      'DELETE /api/songs/:id',
    ],
  });
}

async function listSongs(req, res, { query }) {
  const all = await storage.readAll();
  const artistFilter = query.get('artist');

  let data = all;
  if (artistFilter !== null) {
    const needle = artistFilter.toLowerCase();
    data = all.filter(
      (s) => typeof s.artist === 'string' && s.artist.toLowerCase() === needle
    );
  }

  sendJson(res, 200, { count: data.length, data });
}

async function getSong(req, res, { params }) {
  const all = await storage.readAll();
  const record = all.find((s) => s.id === params.id);
  if (!record) return sendError(res, 404, 'Record not found');
  sendJson(res, 200, { data: record });
}

async function createSong(req, res, { body }) {
  const result = validateSong(body, 'full');
  if (!result.valid) {
    return sendError(res, 400, 'Validation failed', result.errors);
  }

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...result.value,
    createdAt: now,
    updatedAt: now,
  };

  const all = await storage.readAll();
  all.push(record);
  await storage.writeAll(all);

  sendJson(res, 201, { data: record }, {
    Location: `/api/songs/${record.id}`,
  });
}

async function replaceSong(req, res, { params, body }) {
  const all = await storage.readAll();
  const index = all.findIndex((s) => s.id === params.id);
  if (index === -1) return sendError(res, 404, 'Record not found');

  const result = validateSong(body, 'full');
  if (!result.valid) {
    return sendError(res, 400, 'Validation failed', result.errors);
  }

  const existing = all[index];
  const updated = {
    id: existing.id,
    ...result.value,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  all[index] = updated;
  await storage.writeAll(all);
  sendJson(res, 200, { data: updated });
}

async function patchSong(req, res, { params, body }) {
  const all = await storage.readAll();
  const index = all.findIndex((s) => s.id === params.id);
  if (index === -1) return sendError(res, 404, 'Record not found');

  const result = validateSong(body, 'partial');
  if (!result.valid) {
    return sendError(res, 400, 'Validation failed', result.errors);
  }

  const existing = all[index];
  const updated = {
    ...existing,
    ...result.value,
    updatedAt: new Date().toISOString(),
  };

  all[index] = updated;
  await storage.writeAll(all);
  sendJson(res, 200, { data: updated });
}

async function deleteSong(req, res, { params }) {
  const all = await storage.readAll();
  const index = all.findIndex((s) => s.id === params.id);
  if (index === -1) return sendError(res, 404, 'Record not found');

  all.splice(index, 1);
  await storage.writeAll(all);
  res.writeHead(204);
  res.end();
}

module.exports = {
  getInfo,
  listSongs,
  getSong,
  createSong,
  replaceSong,
  patchSong,
  deleteSong,
};