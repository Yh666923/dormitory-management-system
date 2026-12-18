import request from '@/utils/request'

export const getStudentProfile = () => {
  return request({
    url: '/student/profile',
    method: 'get'
  })
}

export const updateStudentProfile = (data) => {
  return request({
    url: '/student/profile',
    method: 'put',
    data
  })
}

export const getLogisticsServices = () => {
  return request({
    url: '/student/logistics-services',
    method: 'get'
  })
}

export const getLifeServices = () => {
  return request({
    url: '/student/life-services',
    method: 'get'
  })
}

export const createServiceRequest = (data) => {
  return request({
    url: '/student/service-requests',
    method: 'post',
    data
  })
}

export const getMyServiceRequests = (params) => {
  return request({
    url: '/student/service-requests',
    method: 'get',
    params
  })
}

export const cancelServiceRequest = (id) => {
  return request({
    url: `/student/service-requests/${id}/cancel`,
    method: 'put'
  })
}