import { useState } from 'react';
import { Search, Plus, ChevronDown, ChevronRight, Package, Layers } from 'lucide-react';
import { useOrderStore } from '@/store/orderStore';
import { cn } from '@/utils/format';

export default function BOMList() {
  const { boms, inventories } = useOrderStore();
  const [searchText, setSearchText] = useState('');
  const [expandedBOM, setExpandedBOM] = useState<string | null>(boms[0]?.id || null);
  const [selectedBOM, setSelectedBOM] = useState(boms[0] || null);

  const filteredBOMs = boms.filter(
    (bom) =>
      bom.productName.toLowerCase().includes(searchText.toLowerCase()) ||
      bom.bomNo.toLowerCase().includes(searchText.toLowerCase())
  );

  const getInventoryQty = (materialId: string) => {
    const inv = inventories.find((i) => i.materialId === materialId);
    return inv?.quantity || 0;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">BOM管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">物料清单维护和管理</p>
        </div>
        <button className="mes-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建BOM
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="mes-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-mes-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索BOM..."
                className="mes-input pl-9 text-sm"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto scrollbar-thin">
            {filteredBOMs.map((bom) => (
              <div key={bom.id}>
                <div
                  className={cn(
                    'p-4 cursor-pointer hover:bg-mes-bg-lighter/30 transition-colors flex items-center gap-3 border-b border-mes-border/50',
                    selectedBOM?.id === bom.id && 'bg-mes-primary/10'
                  )}
                  onClick={() => {
                    setSelectedBOM(bom);
                    setExpandedBOM(bom.id);
                  }}
                >
                  <button
                    className="text-mes-text-muted hover:text-mes-text"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedBOM(expandedBOM === bom.id ? null : bom.id);
                    }}
                  >
                    {expandedBOM === bom.id ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                  <div className="w-10 h-10 bg-mes-primary/20 rounded-lg flex items-center justify-center">
                    <Layers className="w-5 h-5 text-mes-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-mes-text truncate">{bom.productName}</div>
                    <div className="text-xs text-mes-text-muted">{bom.bomNo} · {bom.version}</div>
                  </div>
                </div>
                {expandedBOM === bom.id && (
                  <div className="bg-mes-bg/50 py-2">
                    {bom.items.slice(0, 3).map((item) => (
                      <div key={item.id} className="px-4 py-2 pl-16 text-sm">
                        <div className="text-mes-text-secondary">{item.materialName}</div>
                        <div className="text-xs text-mes-text-muted">
                          用量: {item.quantity} {item.unit}
                        </div>
                      </div>
                    ))}
                    {bom.items.length > 3 && (
                      <div className="px-4 py-2 pl-16 text-xs text-mes-text-muted">
                        共 {bom.items.length} 项物料
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-2 mes-card flex flex-col overflow-hidden">
          {selectedBOM ? (
            <>
              <div className="p-6 border-b border-mes-border">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-mes-text">{selectedBOM.productName}</h2>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-mes-text-muted">BOM编号: {selectedBOM.bomNo}</span>
                      <span className="text-sm text-mes-text-muted">版本: {selectedBOM.version}</span>
                      <span className="text-sm px-2 py-0.5 bg-mes-success/20 text-mes-success rounded">
                        {selectedBOM.status === 'approved' ? '已审核' : '草稿'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="mes-btn-outline text-sm">编辑</button>
                    <button className="mes-btn-primary text-sm">新版本</button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto scrollbar-thin p-6">
                <h3 className="text-lg font-semibold text-mes-text mb-4">物料清单</h3>
                <div className="space-y-3">
                  {selectedBOM.items.map((item, index) => {
                    const invQty = getInventoryQty(item.materialId);
                    const isShortage = invQty < item.quantity * 10;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'p-4 bg-mes-bg/50 rounded-lg border transition-colors',
                          isShortage ? 'border-mes-danger/30' : 'border-mes-border/50'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 bg-mes-bg-lighter rounded-full flex items-center justify-center text-mes-text-secondary text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <div className="text-mes-text font-medium">{item.materialName}</div>
                              <div className="text-xs text-mes-text-muted">
                                {item.materialCode} · {item.specification || '标准规格'}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <div className="text-sm text-mes-text-muted">单位用量</div>
                              <div className="text-mes-text font-medium mono-text">
                                {item.quantity} {item.unit}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-mes-text-muted">库存数量</div>
                              <div className={cn('font-medium mono-text',
                                isShortage ? 'text-mes-danger' : 'text-mes-success'
                              )}>
                                {invQty} {item.unit}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-mes-text-muted">层级</div>
                              <div className="text-mes-text">第{item.level}层</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 p-4 bg-mes-primary/10 rounded-lg border border-mes-primary/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-mes-text font-medium">物料汇总</div>
                      <div className="text-sm text-mes-text-secondary mt-1">
                        共 {selectedBOM.items.length} 项物料
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-mes-text-muted">单台材料成本</div>
                      <div className="text-xl font-bold text-mes-primary mono-text">
                        ¥{selectedBOM.items.reduce((sum, item) => {
                          const inv = inventories.find(i => i.materialId === item.materialId);
                          return sum + item.quantity * (inv?.quantity || 0) * 0;
                        }, 2850).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-mes-text-muted">
              请选择一个BOM查看详情
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
