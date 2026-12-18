const success = (res, data = null, message = '操作成功', status = 200) => {
  const payload = {
    success: true,
    message,
    data
  };

  return res.status(status).json(payload);
};

const paginated = (res, rows, pagination, message = '查询成功') => {
  return res.status(200).json({
    success: true,
    message,
    data: rows,
    ...pagination
  });
};

const failure = (res, message = '操作失败', status = 400, errors = undefined) => {
  const payload = {
    success: false,
    message
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(status).json(payload);
};

module.exports = {
  success,
  paginated,
  failure
};
