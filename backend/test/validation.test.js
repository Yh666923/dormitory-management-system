const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBody, validatePagination } = require('../middleware/validate');
const { hashPassword, comparePassword } = require('../utils/password');

const mockResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

test('validateBody rejects missing required fields', () => {
  const req = { body: {} };
  const res = mockResponse();
  let nextCalled = false;

  validateBody({
    name: { required: true, type: 'string' }
  })(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 422);
  assert.equal(res.body.success, false);
  assert.equal(res.body.errors.name, '该字段不能为空');
});

test('validateBody accepts valid enum and number values', () => {
  const req = {
    body: {
      status: 'active',
      capacity: 4
    }
  };
  const res = mockResponse();
  let nextCalled = false;

  validateBody({
    status: { enum: ['active', 'inactive'] },
    capacity: { type: 'number', integer: true, min: 1, max: 20 }
  })(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, 200);
});

test('password helpers hash and verify passwords', async () => {
  const hashed = await hashPassword('Test123');
  assert.notEqual(hashed, 'Test123');
  assert.equal(await comparePassword('Test123', hashed), true);
  assert.equal(await comparePassword('Wrong123', hashed), false);
});

test('validatePagination normalizes valid pagination values', () => {
  const req = { query: { page: '2', pageSize: '20' } };
  const res = mockResponse();
  let nextCalled = false;

  validatePagination(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.query.page, '2');
  assert.equal(req.query.pageSize, '20');
});

test('validatePagination rejects pageSize larger than 100', () => {
  const req = { query: { page: '1', pageSize: '101' } };
  const res = mockResponse();
  let nextCalled = false;

  validatePagination(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 422);
});
