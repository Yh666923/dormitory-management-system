const axios = require('axios');

const testAPI = async () => {
  console.log('开始测试后端API...\n');

  try {
    console.log('1. 测试服务器连接...');
    const response = await axios.get('http://localhost:3000/api/auth/login', {
      timeout: 5000
    });
    console.log('✅ 服务器可以访问\n');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ 服务器无法访问');
      console.log('   请检查后端服务器是否启动');
    } else {
      console.log('✅ 服务器可以访问（返回错误是正常的）\n');
    }
  }

  try {
    console.log('2. 测试登录API...');
    const response = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    }, {
      timeout: 5000
    });
    console.log('✅ 登录API正常工作');
    console.log('   返回数据:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ 登录API测试失败');
    console.log('   错误:', error.response?.data || error.message);
  }

  console.log('\n====================================');
  console.log('测试完成！');
  console.log('====================================');
};

testAPI();