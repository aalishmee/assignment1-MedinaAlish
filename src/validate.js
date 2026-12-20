const ALLOWED_FIELDS = ['title', 'artist', 'genre', 'durationSec'];

function validateSong(body, mode) {
  const errors = [];
  const value = {};

  for (const field of ['title', 'artist', 'genre']) {
    const has = Object.prototype.hasOwnProperty.call(body, field);
    if (mode === 'full' || has) {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        errors.push(`${field} is required`);
      } else if (typeof body[field] !== 'string') {
        errors.push(`${field} must be a string`);
      } else if (body[field].trim().length === 0) {
        errors.push(`${field} must not be blank`);
      } else {
        value[field] = body[field];
      }
    }
  }

  const hasDuration = Object.prototype.hasOwnProperty.call(body, 'durationSec');
  if (mode === 'full' || hasDuration) {
    if (body.durationSec === undefined || body.durationSec === null) {
      errors.push('durationSec is required');
    } else if (!Number.isInteger(body.durationSec)) {
      errors.push('durationSec must be an integer');
    } else if (body.durationSec <= 0) {
      errors.push('durationSec must be greater than 0');
    } else {
      value.durationSec = body.durationSec;
    }
  }

  if (mode === 'partial' && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push('at least one field to update is required');
  }

  return errors.length > 0
    ? { valid: false, errors }
    : { valid: true, value };
}

module.exports = { validateSong, ALLOWED_FIELDS };