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
    log(`用户ID: ${response.data.user.id}`, 'info');
    log(`用户名: ${response.data.user.username}`, 'info');
    return true;
  } catch (error) {
    log('登录失败：' + (error.response?.data?.message || error.message), 'error');
    return false;
  }
}

async function testGetStudentProfile() {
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
    log(`学生ID：${response.data.id}`, 'info');
    return response.data;
  } catch (error) {
    log('学生信息API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return null;
  }
}

async function testGetLifeServices() {
  log('测试获取生活服务API...', 'info');
  try {
    const response = await axios.get(`${API_BASE}/student/life-services`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    log('生活服务API成功！', 'success');
    log(`服务数量：${response.data.length}`, 'info');
    response.data.forEach((service, index) => {
      log(`服务${index + 1}：${service.name} (ID: ${service.id})`, 'info');
    });
    return response.data;
  } catch (error) {
    log('生活服务API失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return null;
  }
}

async function testCreateServiceRequest(studentData, serviceData) {
  log('测试创建服务请求API...', 'info');
  log(`学生ID：${studentData.id}`, 'info');
  log(`服务类型：life`, 'info');
  log(`服务ID：${serviceData.id}`, 'info');
  log(`标题：${serviceData.title}`, 'info');
  log(`描述：${serviceData.description}`, 'info');
  
  try {
    const response = await axios.post(`${API_BASE}/student/service-requests`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        service_type: 'life',
        service_id: serviceData.id,
        title: serviceData.title,
        description: serviceData.description,
        priority: 'medium'
      }
    });
    log('服务请求创建成功！', 'success');
    log(`请求ID：${response.data.id}`, 'info');
    log(`状态：${response.data.status}`, 'info');
    return true;
  } catch (error) {
    log('服务请求创建失败：' + (error.response?.data?.message || error.message), 'error');
    if (error.response) {
      log(`状态码：${error.response.status}`, 'info');
      log(`错误详情：${JSON.stringify(error.response.data)}`, 'info');
    }
    return false;
  }
}

async function runDiagnostics() {
  console.log('\n====================================');
  console.log('开始学生端生活服务申请诊断');
  console.log('====================================\n');

  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    log('登录失败，停止诊断', 'error');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  const studentData = await testGetStudentProfile();
  if (!studentData) {
    log('无法获取学生信息，停止诊断', 'error');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 500));

  const services = await testGetLifeServices();
  if (!services || services.length === 0) {
    log('无法获取生活服务列表，停止诊断', 'error');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 500));

  const hospitalService = services.find(s => s.name === '校医院');
  if (!hospitalService) {
    log('未找到校医院服务', 'error');
    return;
  }

  log(`找到校医院服务：${hospitalService.name} (ID: ${hospitalService.id})`, 'info');

  const testRequestData = {
    service_type: 'life',
    service_id: hospitalService.id,
    title: '测试申请',
    description: '这是一个测试申请',
    priority: 'medium'
  };

  await new Promise(resolve => setTimeout(resolve, 500));

  const createSuccess = await testCreateServiceRequest(studentData, testRequestData);

  if (createSuccess) {
    console.log('\n====================================');
    console.log('诊断完成！');
    console.log('====================================\n');
    console.log('✅ 所有测试通过');
    console.log('✅ 生活服务申请功能正常');
  } else {
    console.log('\n====================================');
    console.log('诊断完成！');
    console.log('====================================\n');
    console.log('❌ 生活服务申请功能异常');
    console.log('请检查：');
    console.log('1. 后端服务器是否正常运行');
    console.log('2. 数据库连接是否正常');
    console.log('3. 学生信息是否正确创建');
    console.log('4. 生活服务数据是否正确创建');
  }
}

runDiagnostics();