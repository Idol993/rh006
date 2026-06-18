import type { User, Role } from '@/types/auth';

export const mockRoles: Role[] = [
  {
    id: '1',
    name: '操作工',
    code: 'operator',
    description: '一线生产人员，负责执行生产任务',
    permissions: [
      'execution:view',
      'execution:start',
      'execution:report',
      'execution:call',
      'dashboard:view',
      'screen:view',
    ],
  },
  {
    id: '2',
    name: '班组长',
    code: 'teamLeader',
    description: '生产班组管理人员',
    permissions: [
      'dashboard:view',
      'order:view',
      'plan:view',
      'execution:view',
      'execution:manage',
      'quality:view',
      'quality:manage',
      'logistics:view',
      'maintenance:view',
      'maintenance:manage',
      'screen:view',
    ],
  },
  {
    id: '3',
    name: '车间主任',
    code: 'workshopDirector',
    description: '车间管理人员',
    permissions: [
      'dashboard:view',
      'order:view',
      'order:manage',
      'bom:view',
      'bom:manage',
      'plan:view',
      'plan:manage',
      'execution:view',
      'execution:manage',
      'quality:view',
      'quality:manage',
      'logistics:view',
      'logistics:manage',
      'energy:view',
      'maintenance:view',
      'maintenance:manage',
      'screen:view',
      'settings:basic',
    ],
  },
  {
    id: '4',
    name: '厂长',
    code: 'factoryManager',
    description: '工厂最高管理者',
    permissions: ['*'],
  },
];

export const mockUsers: User[] = [
  {
    id: '1',
    employeeNo: 'OP001',
    name: '张小明',
    password: '123456',
    role: 'operator',
    department: '生产一车间',
    phone: '13800138001',
    status: 'active',
    createTime: '2024-01-15',
  },
  {
    id: '2',
    employeeNo: 'TL001',
    name: '李建国',
    password: '123456',
    role: 'teamLeader',
    department: '生产一车间',
    phone: '13800138002',
    status: 'active',
    createTime: '2024-01-10',
  },
  {
    id: '3',
    employeeNo: 'WD001',
    name: '王志强',
    password: '123456',
    role: 'workshopDirector',
    department: '生产一车间',
    phone: '13800138003',
    status: 'active',
    createTime: '2023-06-20',
  },
  {
    id: '4',
    employeeNo: 'FM001',
    name: '赵德华',
    password: '123456',
    role: 'factoryManager',
    department: '总经办',
    phone: '13800138004',
    status: 'active',
    createTime: '2023-01-01',
  },
  {
    id: '5',
    employeeNo: 'OP002',
    name: '刘小红',
    password: '123456',
    role: 'operator',
    department: '生产二车间',
    phone: '13800138005',
    status: 'active',
    createTime: '2024-02-20',
  },
];

export function login(employeeNo: string, password: string): User | null {
  const user = mockUsers.find(
    (u) => u.employeeNo === employeeNo && u.password === password && u.status === 'active'
  );
  return user || null;
}

export function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

export function getUsersByRole(role: string): User[] {
  return mockUsers.filter((u) => u.role === role);
}
