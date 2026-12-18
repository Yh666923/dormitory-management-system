const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

let authToken = '';

const log = (message, type = 'info') => {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
};

async function testLogin() {
  log('测试登录API...', 'info');
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    authToken = response.data.token;
    log('登录成功！', 'success');
    log(`Token: ${authToken.substring(0, 30)}...`, 'info');
    return true;
  } catch (error) {
    log('登录失败：' + (error.response?.data?.message || error.message), 'error');
    return false;
  }
}

async function testStatistics() {
  log('测试统计API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/admin/statistics`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('统计API成功！', 'success');
    log(`楼宇数：${response.data.totalBuildings}`, 'info');
    log(`宿舍数：${response.data.totalDormitories}`, 'info');
    log(`学生数：${response.data.activeStudents}`, 'info');
    return true;
  } catch (error) {
    log('统计API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`响应数据：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function testBuildings() {
  log('测试楼宇API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/admin/buildings`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('楼宇API成功！', 'success');
    log(`楼宇数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('楼宇API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
    }
    return false;
  }
}

async function testDormitories() {
  log('测试宿舍API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/admin/dormitories`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('宿舍API成功！', 'success');
    log(`宿舍数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('宿舍API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function testStudents() {
  log('测试学生API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/admin/students`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('学生API成功！', 'success');
    log(`学生数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('学生API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function testServiceRequests() {
  log('测试服务请求API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/admin/service-requests`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('服务请求API成功！', 'success');
    log(`请求数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('服务请求API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function runTests() {
  console.log('\n====================================');
  console.log('开始API测试');
  console.log('====================================\n');

  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    log('登录失败，停止测试', 'error');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  await testStatistics();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testBuildings();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testDormitories();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testStudents();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testServiceRequests();

  console.log('\n====================================');
  console.log('测试完成！');
  console.log('====================================');
}

runTests();