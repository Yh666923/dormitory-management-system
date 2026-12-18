const db = require('./config/database')
const models = require('./models')
const { hashPassword } = require('./utils/password')

const initDatabase = async () => {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('生产环境禁止执行强制初始化脚本');
    }
    console.log('开始同步数据库...')
    await db.sync({ force: true })
    console.log('数据库同步成功')

    console.log('开始创建初始数据...')

    const adminPassword = await hashPassword('admin123')
    const admin = await models.User.create({
      username: 'admin',
      password: adminPassword,
      name: '系统管理员',
      role: 'admin',
      phone: '13800138000',
      email: 'admin@example.com'
    })
    console.log('管理员账号创建成功: admin / admin123')

    const studentPassword = await hashPassword('123456')
    const student1 = await models.User.create({
      username: 'student1',
      password: studentPassword,
      name: '张三',
      role: 'student',
      phone: '13800138001',
      email: 'student1@example.com'
    })

    const student2 = await models.User.create({
      username: 'student2',
      password: studentPassword,
      name: '李四',
      role: 'student',
      phone: '13800138002',
      email: 'student2@example.com'
    })
    console.log('学生账号创建成功: student1 / 123456, student2 / 123456')

    const building1 = await models.Building.create({
      name: '一号楼',
      code: 'B001',
      floors: 6,
      rooms_per_floor: 20,
      total_rooms: 120,
      manager: '王管理员',
      phone: '13800138003',
      address: '校园北区',
      status: 'active'
    })

    const building2 = await models.Building.create({
      name: '二号楼',
      code: 'B002',
      floors: 5,
      rooms_per_floor: 15,
      total_rooms: 75,
      manager: '李管理员',
      phone: '13800138004',
      address: '校园南区',
      status: 'active'
    })
    console.log('楼宇数据创建成功')

    const dorm1 = await models.Dormitory.create({
      building_id: building1.id,
      room_number: '101',
      floor: 1,
      capacity: 4,
      occupied: 0,
      type: 'male',
      status: 'available',
      facilities: '空调、热水器、独立卫生间'
    })

    const dorm2 = await models.Dormitory.create({
      building_id: building1.id,
      room_number: '102',
      floor: 1,
      capacity: 4,
      occupied: 0,
      type: 'male',
      status: 'available',
      facilities: '空调、热水器、独立卫生间'
    })

    const dorm3 = await models.Dormitory.create({
      building_id: building2.id,
      room_number: '201',
      floor: 2,
      capacity: 4,
      occupied: 0,
      type: 'female',
      status: 'available',
      facilities: '空调、热水器、独立卫生间'
    })
    console.log('宿舍数据创建成功')

    await models.Student.create({
      user_id: student1.id,
      student_number: '2021001',
      name: '张三',
      gender: 'male',
      college: '计算机学院',
      major: '软件工程',
      class_name: '软件2101',
      dormitory_id: dorm1.id,
      bed_number: 1,
      phone: '13800138001',
      email: 'student1@example.com',
      enrollment_date: new Date('2021-09-01'),
      status: 'active'
    })

    await models.Student.create({
      user_id: student2.id,
      student_number: '2021002',
      name: '李四',
      gender: 'female',
      college: '计算机学院',
      major: '软件工程',
      class_name: '软件2101',
      dormitory_id: dorm3.id,
      bed_number: 1,
      phone: '13800138002',
      email: 'student2@example.com',
      enrollment_date: new Date('2021-09-01'),
      status: 'active'
    })
    console.log('学生数据创建成功')

    await models.LogisticsService.create({
      name: '宿舍维修',
      type: 'repair',
      description: '宿舍内设施维修服务',
      contact: '维修部',
      phone: '13800138005',
      available_hours: '8:00-18:00',
      status: 'active'
    })

    await models.LogisticsService.create({
      name: '宿舍清洁',
      type: 'cleaning',
      description: '宿舍公共区域清洁服务',
      contact: '清洁部',
      phone: '13800138006',
      available_hours: '7:00-19:00',
      status: 'active'
    })

    await models.LogisticsService.create({
      name: '水电维护',
      type: 'maintenance',
      description: '宿舍水电设施维护',
      contact: '水电部',
      phone: '13800138007',
      available_hours: '8:00-17:00',
      status: 'active'
    })
    console.log('后勤服务数据创建成功')

    await models.LifeService.create({
      name: '第一食堂',
      type: 'canteen',
      description: '提供各种美食',
      location: '校园中心区',
      contact: '食堂管理处',
      phone: '13800138008',
      available_hours: '6:30-21:00',
      status: 'active'
    })

    await models.LifeService.create({
      name: '图书馆',
      type: 'library',
      description: '提供图书借阅和自习服务',
      location: '校园东区',
      contact: '图书馆',
      phone: '13800138009',
      available_hours: '8:00-22:00',
      status: 'active'
    })

    await models.LifeService.create({
      name: '体育馆',
      type: 'sports',
      description: '提供各种体育设施',
      location: '校园西区',
      contact: '体育部',
      phone: '13800138010',
      available_hours: '9:00-21:00',
      status: 'active'
    })

    await models.LifeService.create({
      name: '校医院',
      type: 'medical',
      description: '提供基本医疗服务',
      location: '校园南区',
      contact: '医院',
      phone: '13800138011',
      available_hours: '24小时',
      status: 'active'
    })
    console.log('生活服务数据创建成功')

    console.log('数据库初始化完成！')
    console.log('====================================')
    console.log('测试账号：')
    console.log('管理员: admin / admin123')
    console.log('学生1: student1 / 123456')
    console.log('学生2: student2 / 123456')
    console.log('====================================')
    
    process.exit(0)
  } catch (error) {
    console.error('数据库初始化失败:', error)
    process.exit(1)
  }
}

initDatabase()