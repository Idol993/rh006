import { useState } from 'react';
import { Database, Settings, Package, Factory, Users, Wrench, Plus, Edit2, Trash2 } from 'lucide-react';
import { cn } from '@/utils/format';
import { mockEquipments } from '@/services/mock/production';
import { mockMaterials } from '@/services/mock/orders';

export default function BasicData() {
  const [activeTab, setActiveTab] = useState<'material' | 'equipment' | 'workshop' | 'team'>('material');

  const tabs = [
    { key: 'material', label: '物料主数据', icon: Package },
    { key: 'equipment', label: '设备档案', icon: Factory },
    { key: 'workshop', label: '车间设置', icon: Settings },
    { key: 'team', label: '班组设置', icon: Users },
  ];

  const workshops = [
    { id: 1, name: '生产一车间', code: 'WS001', area: '2000㎡', manager: '王主任', equipmentCount: 15 },
    { id: 2, name: '生产二车间', code: 'WS002', area: '1800㎡', manager: '李主任', equipmentCount: 12 },
    { id: 3, name: '装配车间', code: 'WS003', area: '2500㎡', manager: '张主任', equipmentCount: 8 },
    { id: 4, name: '喷涂车间', code: 'WS004', area: '1200㎡', manager: '陈主任', equipmentCount: 6 },
  ];

  const teams = [
    { id: 1, name: '甲组', workshop: '生产一车间', leader: '张班长', memberCount: 12, shift: '白班' },
    { id: 2, name: '乙组', workshop: '生产一车间', leader: '李班长', memberCount: 10, shift: '夜班' },
    { id: 3, name: '丙组', workshop: '生产二车间', leader: '王班长', memberCount: 11, shift: '白班' },
    { id: 4, name: '丁组', workshop: '装配车间', leader: '刘班长', memberCount: 15, shift: '白班' },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">基础数据配置</h1>
          <p className="text-mes-text-secondary text-sm mt-1">管理系统基础数据和配置</p>
        </div>
      </div>

      <div className="mes-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-mes-border flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2',
                activeTab === tab.key
                  ? 'bg-mes-primary text-white'
                  : 'text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter/30'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'material' && (
          <div className="flex-1 overflow-auto scrollbar-thin p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-mes-text">物料列表</h3>
              <button className="mes-btn-primary text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增物料
              </button>
            </div>
            <table className="mes-table">
              <thead>
                <tr>
                  <th>物料编码</th>
                  <th>物料名称</th>
                  <th>规格型号</th>
                  <th>单位</th>
                  <th>单价</th>
                  <th>分类</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {mockMaterials.map((m) => (
                  <tr key={m.id}>
                    <td className="font-mono text-mes-primary">{m.materialCode}</td>
                    <td className="text-mes-text">{m.materialName}</td>
                    <td className="text-mes-text-secondary">{m.specification}</td>
                    <td className="text-mes-text-secondary">{m.unit}</td>
                    <td className="mono-text text-mes-warning">¥{m.unitPrice}</td>
                    <td>
                      <span className="text-xs px-2 py-0.5 bg-mes-info/20 text-mes-info rounded">
                        {m.category}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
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
        )}

        {activeTab === 'equipment' && (
          <div className="flex-1 overflow-auto scrollbar-thin p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-mes-text">设备列表</h3>
              <button className="mes-btn-primary text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增设备
              </button>
            </div>
            <table className="mes-table">
              <thead>
                <tr>
                  <th>设备编号</th>
                  <th>设备名称</th>
                  <th>类型</th>
                  <th>所属车间</th>
                  <th>位置</th>
                  <th>额定功率</th>
                  <th>安装日期</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {mockEquipments.map((eq) => (
                  <tr key={eq.id}>
                    <td className="font-mono text-mes-primary">{eq.equipmentNo}</td>
                    <td className="text-mes-text">{eq.equipmentName}</td>
                    <td className="text-mes-text-secondary">{eq.type}</td>
                    <td className="text-mes-text-secondary">{eq.workshop}</td>
                    <td className="text-mes-text-secondary">{eq.location}</td>
                    <td className="mono-text">{eq.ratedPower} kW</td>
                    <td className="text-mes-text-muted text-sm">{eq.installDate}</td>
                    <td>
                      <div className="flex gap-2">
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
        )}

        {activeTab === 'workshop' && (
          <div className="flex-1 overflow-auto scrollbar-thin p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-mes-text">车间列表</h3>
              <button className="mes-btn-primary text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增车间
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {workshops.map((ws) => (
                <div key={ws.id} className="mes-card p-5 mes-card-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-lg font-semibold text-mes-text">{ws.name}</div>
                      <div className="text-sm text-mes-text-muted">{ws.code}</div>
                    </div>
                    <div className="w-10 h-10 bg-mes-primary/20 rounded-lg flex items-center justify-center">
                      <Factory className="w-5 h-5 text-mes-primary" />
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-mes-text-muted">面积</span>
                      <span className="text-mes-text">{ws.area}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-mes-text-muted">主任</span>
                      <span className="text-mes-text">{ws.manager}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-mes-text-muted">设备数</span>
                      <span className="text-mes-text">{ws.equipmentCount}台</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 py-1.5 text-sm text-mes-primary border border-mes-primary/30 rounded hover:bg-mes-primary/10 transition-colors">
                      编辑
                    </button>
                    <button className="flex-1 py-1.5 text-sm text-mes-danger border border-mes-danger/30 rounded hover:bg-mes-danger/10 transition-colors">
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="flex-1 overflow-auto scrollbar-thin p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-mes-text">班组列表</h3>
              <button className="mes-btn-primary text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增班组
              </button>
            </div>
            <table className="mes-table">
              <thead>
                <tr>
                  <th>班组名称</th>
                  <th>所属车间</th>
                  <th>班长</th>
                  <th>人数</th>
                  <th>班次</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id}>
                    <td className="text-mes-text font-medium">{team.name}</td>
                    <td className="text-mes-text-secondary">{team.workshop}</td>
                    <td className="text-mes-text">{team.leader}</td>
                    <td className="mono-text">{team.memberCount}人</td>
                    <td>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded',
                        team.shift === '白班'
                          ? 'bg-mes-warning/20 text-mes-warning'
                          : 'bg-mes-purple/20 text-mes-purple'
                      )}>
                        {team.shift}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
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
        )}
      </div>
    </div>
  );
}
