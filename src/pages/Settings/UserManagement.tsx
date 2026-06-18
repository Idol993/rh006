import { useState } from 'react';
import { Users, Shield, Settings, Database, Plus, Edit2, Trash2, Search } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockUsers, mockRoles } from '@/services/mock/users';
import { roleLabels } from '@/types/auth';
import { cn } from '@/utils/format';

export default function UserManagement() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filteredUsers = mockUsers.filter((u) => {
    const matchSearch = u.name.includes(searchText) || u.employeeNo.includes(searchText);
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">用户权限管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">管理系统用户和角色权限</p>
        </div>
      </div>

      <div className="mes-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-mes-border flex">
          {[
            { key: 'users', label: '用户管理', icon: Users },
            { key: 'roles', label: '角色管理', icon: Shield },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'users' | 'roles')}
              className={cn(
                'px-6 py-3 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2',
                activeTab === tab.key
                  ? 'border-mes-primary text-mes-primary'
                  : 'border-transparent text-mes-text-secondary hover:text-mes-text'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'users' && (
          <>
            <div className="p-4 border-b border-mes-border/50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="搜索用户名、工号..."
                    className="mes-input pl-9 text-sm"
                  />
                </div>
                <div className="w-36">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="mes-select text-sm"
                  >
                    <option value="all">全部角色</option>
                    {Object.entries(roleLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button className="mes-btn-primary text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增用户
              </button>
            </div>

            <div className="flex-1 overflow-auto scrollbar-thin">
              <table className="mes-table">
                <thead className="sticky top-0 z-10">
                  <tr>
                    <th>工号</th>
                    <th>姓名</th>
                    <th>角色</th>
                    <th>部门</th>
                    <th>联系电话</th>
                    <th>状态</th>
                    <th>创建时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="font-mono text-mes-primary">{user.employeeNo}</td>
                      <td className="text-mes-text font-medium">{user.name}</td>
                      <td>
                        <span className="text-sm px-2 py-0.5 bg-mes-primary/20 text-mes-primary rounded">
                          {roleLabels[user.role]}
                        </span>
                      </td>
                      <td className="text-mes-text-secondary">{user.department}</td>
                      <td className="text-mes-text-secondary">{user.phone || '-'}</td>
                      <td>
                        <span className={cn(
                          'inline-flex items-center gap-1.5 text-sm',
                          user.status === 'active' ? 'text-mes-success' : 'text-mes-text-muted'
                        )}>
                          <span className={cn(
                            'w-2 h-2 rounded-full',
                            user.status === 'active' ? 'bg-mes-success' : 'bg-mes-text-muted'
                          )} />
                          {user.status === 'active' ? '在职' : '停用'}
                        </span>
                      </td>
                      <td className="text-mes-text-muted text-sm">{user.createTime}</td>
                      <td>
                        <div className="flex gap-3">
                          <button className="text-mes-primary hover:underline flex items-center gap-1 text-sm">
                            <Edit2 className="w-3.5 h-3.5" /> 编辑
                          </button>
                          <button className="text-mes-danger hover:underline flex items-center gap-1 text-sm">
                            <Trash2 className="w-3.5 h-3.5" /> 删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'roles' && (
          <div className="flex-1 p-6 overflow-auto scrollbar-thin">
            <div className="grid grid-cols-2 gap-6">
              {mockRoles.map((role) => (
                <div key={role.id} className="mes-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-mes-text">{role.name}</h3>
                      <p className="text-sm text-mes-text-muted mt-1">{role.description}</p>
                    </div>
                    <div className="w-12 h-12 bg-mes-primary/20 rounded-xl flex items-center justify-center">
                      <Shield className="w-6 h-6 text-mes-primary" />
                    </div>
                  </div>
                  <div className="mb-4">
                    <span className="text-sm text-mes-text-secondary">权限数量: </span>
                    <span className="text-mes-primary font-medium">
                      {role.permissions.includes('*') ? '全部' : role.permissions.length} 项
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {role.permissions.slice(0, 6).map((perm, index) => (
                      <span
                        key={index}
                        className="text-xs px-2 py-1 bg-mes-bg rounded text-mes-text-secondary"
                      >
                        {perm}
                      </span>
                    ))}
                    {role.permissions.length > 6 && (
                      <span className="text-xs px-2 py-1 bg-mes-bg rounded text-mes-text-muted">
                        +{role.permissions.length - 6} 更多
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button className="mes-btn-outline text-sm flex-1">
                      <Edit2 className="w-3.5 h-3.5 inline mr-1" /> 编辑权限
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
