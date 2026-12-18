import request from '@/utils/request'

export const getStatistics = () => {
  return request({
    url: '/admin/statistics',
    method: 'get'
  })
}

export const getBuildings = () => {
  return request({
    url: '/admin/buildings',
    method: 'get'
  })
}

export const createBuilding = (data) => {
  return request({
    url: '/admin/buildings',
    method: 'post',
    data
  })
}

export const updateBuilding = (id, data) => {
  return request({
    url: `/admin/buildings/${id}`,
    method: 'put',
    data
  })
}

export const deleteBuilding = (id) => {
  return request({
    url: `/admin/buildings/${id}`,
    method: 'delete'
  })
}

export const getDormitories = (params) => {
  return request({
    url: '/admin/dormitories',
    method: 'get',
    params
  })
}

export const createDormitory = (data) => {
  return request({
    url: '/admin/dormitories',
    method: 'post',
    data
  })
}

export const updateDormitory = (id, data) => {
  return request({
    url: `/admin/dormitories/${id}`,
    method: 'put',
    data
  })
}

export const deleteDormitory = (id) => {
  return request({
    url: `/admin/dormitories/${id}`,
    method: 'delete'
  })
}

export const getStudents = (params) => {
  return request({
    url: '/admin/students',
    method: 'get',
    params
  })
}

export const createStudent = (data) => {
  return request({
    url: '/admin/students',
    method: 'post',
    data
  })
}

export const updateStudent = (id, data) => {
  return request({
    url: `/admin/students/${id}`,
    method: 'put',
    data
  })
}

export const deleteStudent = (id) => {
  return request({
    url: `/admin/students/${id}`,
    method: 'delete'
  })
}

export const getUsers = () => {
  return request({
    url: '/admin/users',
    method: 'get'
  })
}

export const updateUserRole = (id, data) => {
  return request({
    url: `/admin/users/${id}/role`,
    method: 'put',
    data
  })
}

export const getLogisticsServices = () => {
  return request({
    url: '/admin/logistics-services',
    method: 'get'
  })
}

export const createLogisticsService = (data) => {
  return request({
    url: '/admin/logistics-services',
    method: 'post',
    data
  })
}

export const updateLogisticsService = (id, data) => {
  return request({
    url: `/admin/logistics-services/${id}`,
    method: 'put',
    data
  })
}

export const deleteLogisticsService = (id) => {
  return request({
    url: `/admin/logistics-services/${id}`,
    method: 'delete'
  })
}

export const getLifeServices = () => {
  return request({
    url: '/admin/life-services',
    method: 'get'
  })
}

export const createLifeService = (data) => {
  return request({
    url: '/admin/life-services',
    method: 'post',
    data
  })
}

export const updateLifeService = (id, data) => {
  return request({
    url: `/admin/life-services/${id}`,
    method: 'put',
    data
  })
}

export const deleteLifeService = (id) => {
  return request({
    url: `/admin/life-services/${id}`,
    method: 'delete'
  })
}

export const getServiceRequests = (params) => {
  return request({
    url: '/admin/service-requests',
    method: 'get',
    params
  })
}

export const handleServiceRequest = (id, data) => {
  return request({
    url: `/admin/service-requests/${id}/handle`,
    method: 'put',
    data
  })
}