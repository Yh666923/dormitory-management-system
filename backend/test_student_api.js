const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

let authToken = '';

const log = (message, type = 'info') => {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
};

async function testLogin() {
  log('测试学生登录API...', 'info');
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      username: 'student1',
      password: '123456'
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

async function testStudentProfile() {
  log('测试获取学生信息API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/student/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('学生信息API成功！', 'success');
    log(`学号：${response.data.student_number}`, 'info');
    log(`姓名：${response.data.name}`, 'info');
    log(`性别：${response.data.gender}`, 'info');
    log(`宿舍：${response.data.dormitory?.room_number || '未分配'}`, 'info');
    return true;
  } catch (error) {
    log('学生信息API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function testLogisticsServices() {
  log('测试获取后勤服务API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/student/logistics-services`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('后勤服务API成功！', 'success');
    log(`服务数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('后勤服务API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
    }
    return false;
  }
}

async function testLifeServices() {
  log('测试获取生活服务API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/student/life-services`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('生活服务API成功！', 'success');
    log(`服务数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('生活服务API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
    }
    return false;
  }
}

async function testMyRequests() {
  log('测试获取我的请求API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/student/service-requests`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('我的请求API成功！', 'success');
    log(`请求数量：${response.data.length}`, 'info');
    return true;
  } catch (error) {
    log('我的请求API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function runTests() {
  console.log('\n====================================');
  console.log('开始学生端API测试');
  console.log('====================================\n');

  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    log('登录失败，停止测试', 'error');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  await testStudentProfile();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testLogisticsServices();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testLifeServices();
  await new Promise(resolve => setTimeout(resolve, 500));

  await testMyRequests();

  console.log('\n====================================');
  console.log('测试完成！');
  console.log('====================================');
}

runTests();