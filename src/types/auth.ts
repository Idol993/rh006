export type UserRole = 'operator' | 'teamLeader' | 'workshopDirector' | 'factoryManager';

export interface User {
  id: string;
  employeeNo: string;
  name: string;
  password: string;
  role: UserRole;
  department: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive';
  createTime: string;
}

export interface Role {
  id: string;
  name: string;
  code: UserRole;
  description: string;
  permissions: string[];
}

export const roleLabels: Record<UserRole, string> = {
  operator: '操作工',
  teamLeader: '班组长',
  workshopDirector: '车间主任',
  factoryManager: '厂长',
};
