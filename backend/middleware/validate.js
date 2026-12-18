const { failure } = require('../utils/response');

const isEmpty = (value) => value === undefined || value === null || value === '';

const validateBody = (schema) => (req, res, next) => {
  const errors = {};

  Object.entries(schema).forEach(([field, rules]) => {
    const value = req.body?.[field];

    if (rules.required && isEmpty(value)) {
      errors[field] = rules.requiredMessage || '该字段不能为空';
      return;
    }

    if (isEmpty(value)) {
      return;
    }

    if (rules.type === 'string' && typeof value !== 'string') {
      errors[field] = '必须是字符串';
      return;
    }

    if (rules.type === 'number' && (typeof value !== 'number' && typeof value !== 'string')) {
      errors[field] = '必须是数字';
      return;
    }

    if (rules.type === 'number') {
      const number = Number(value);
      if (!Number.isFinite(number)) {
        errors[field] = '必须是有效数字';
        return;
      }
      if (rules.integer && !Number.isInteger(number)) {
        errors[field] = '必须是整数';
        return;
      }
      if (rules.min !== undefined && number < rules.min) {
        errors[field] = `不能小于 ${rules.min}`;
        return;
      }
      if (rules.max !== undefined && number > rules.max) {
        errors[field] = `不能大于 ${rules.max}`;
        return;
      }
    }

    if (typeof value === 'string' && rules.minLength && value.length < rules.minLength) {
      errors[field] = `长度不能小于 ${rules.minLength}`;
    }

    if (typeof value === 'string' && rules.maxLength && value.length > rules.maxLength) {
      errors[field] = `长度不能大于 ${rules.maxLength}`;
    }

    if (rules.enum && !rules.enum.includes(value)) {
      errors[field] = `可选值：${rules.enum.join('、')}`;
    }

    if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
      errors[field] = rules.patternMessage || '格式不正确';
    }
  });

  if (Object.keys(errors).length > 0) {
    return failure(res, '请求参数校验失败', 422, errors);
  }

  next();
};

const validateIdParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return failure(res, '无效的资源编号', 400);
  }
  next();
};

const validatePagination = (req, res, next) => {
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 10);

  if (!Number.isInteger(page) || page < 1) {
    return failure(res, 'page 必须是大于 0 的整数', 422);
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    return failure(res, 'pageSize 必须是 1 到 100 的整数', 422);
  }

  req.query.page = String(page);
  req.query.pageSize = String(pageSize);
  next();
};

module.exports = {
  validateBody,
  validateIdParam,
  validatePagination
};
