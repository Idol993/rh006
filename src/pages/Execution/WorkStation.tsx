import { useState, useEffect } from 'react';
import { Play, Pause, Square, AlertCircle, QrCode, Clock, Package, Settings } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import GaugeChart from '@/components/business/GaugeChart';
import { useProductionStore } from '@/store/productionStore';
import { useAuthStore } from '@/store/authStore';
import { cn, formatDateTime } from '@/utils/format';

export default function WorkStation() {
  const { user } = useAuthStore();
  const { workOrders, realtimeData, equipments, startWorkOrder, pauseWorkOrder, completeWorkOrder, updateRealtimeData } = useProductionStore();
  const [selectedWO, setSelectedWO] = useState<string | null>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [completedQty, setCompletedQty] = useState(0);
  const [defectQty, setDefectQty] = useState(0);

  const myWorkOrders = workOrders.filter(
    (wo) => wo.operatorId === user?.id || wo.status === 'ready' || wo.status === 'running'
  );

  const currentWO = workOrders.find((wo) => wo.id === selectedWO) || workOrders.find((wo) => wo.status === 'running');
  const currentEquipment = equipments.find((eq) => eq.id === currentWO?.equipmentId);
  const currentRealtime = currentEquipment ? realtimeData[currentEquipment.id] : null;

  useEffect(() => {
    updateRealtimeData();
    const timer = setInterval(updateRealtimeData, 2000);
    return () => clearInterval(timer);
  }, [updateRealtimeData]);

  useEffect(() => {
    if (currentWO) {
      setCompletedQty(currentWO.completedQuantity);
    }
  }, [currentWO]);

  const handleStart = () => {
    if (currentWO && user) {
      startWorkOrder(currentWO.id, user.id, user.name);
    }
  };

  const handlePause = () => {
    if (currentWO) {
      pauseWorkOrder(currentWO.id);
    }
  };

  const handleComplete = () => {
    if (currentWO) {
      completeWorkOrder(currentWO.id, completedQty, defectQty);
    }
  };

  const handleReport = (type: 'normal' | 'defect') => {
    if (type === 'normal') {
      setCompletedQty((q) => q + 1);
    } else {
      setDefectQty((q) => q + 1);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">工位终端</h1>
          <p className="text-mes-text-secondary text-sm mt-1">扫码开工，生产执行，完工上报</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-mes-text font-medium">{user?.name}</div>
            <div className="text-sm text-mes-text-muted">{user?.employeeNo}</div>
          </div>
          <button
            onClick={() => setShowQRScanner(!showQRScanner)}
            className="mes-btn-primary flex items-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            扫码
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="mes-card p-6 flex flex-col overflow-hidden">
          <h3 className="text-lg font-semibold text-mes-text mb-4">待加工工单</h3>
          <div className="flex-1 overflow-auto scrollbar-thin space-y-3">
            {myWorkOrders.map((wo) => (
              <div
                key={wo.id}
                onClick={() => setSelectedWO(wo.id)}
                className={cn(
                  'p-4 rounded-lg border cursor-pointer transition-all',
                  selectedWO === wo.id
                    ? 'border-mes-primary bg-mes-primary/10'
                    : 'border-mes-border bg-mes-bg/50 hover:border-mes-border-light'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm text-mes-primary">{wo.workOrderNo}</span>
                  <StatusBadge status={wo.status} size="sm" />
                </div>
                <div className="text-mes-text font-medium mb-1">{wo.productName}</div>
                <div className="text-sm text-mes-text-muted mb-3">
                  {wo.processName} · {wo.equipmentName}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-mes-text-muted">
                    数量: {wo.quantity}件
                  </span>
                  {wo.status === 'running' && (
                    <span className="text-mes-success">
                      已完成: {wo.completedQuantity}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mes-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-mes-text">当前工单</h3>
            {currentWO && <StatusBadge status={currentWO.status} />}
          </div>

          {currentWO ? (
            <div className="flex-1 flex flex-col">
              <div className="mb-6">
                <div className="text-2xl font-bold text-mes-text mb-2">{currentWO.productName}</div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-mes-text-muted">工单号:</span>
                    <span className="ml-2 text-mes-text">{currentWO.workOrderNo}</span>
                  </div>
                  <div>
                    <span className="text-mes-text-muted">工序:</span>
                    <span className="ml-2 text-mes-text">{currentWO.processName}</span>
                  </div>
                  <div>
                    <span className="text-mes-text-muted">设备:</span>
                    <span className="ml-2 text-mes-text">{currentWO.equipmentName}</span>
                  </div>
                  <div>
                    <span className="text-mes-text-muted">计划数量:</span>
                    <span className="ml-2 text-mes-text">{currentWO.quantity}件</span>
                  </div>
                </div>
              </div>

              <div className="mb-6 p-4 bg-mes-bg/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-mes-text-secondary">生产进度</span>
                  <span className="text-mes-primary font-bold">
                    {Math.round((completedQty / currentWO.quantity) * 100)}%
                  </span>
                </div>
                <div className="h-3 bg-mes-bg-lighter rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-gradient-to-r from-mes-primary to-mes-info rounded-full transition-all duration-500"
                    style={{ width: `${(completedQty / currentWO.quantity) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <div>
                    <span className="text-mes-text-muted">已完成: </span>
                    <span className="text-mes-success font-medium">{completedQty}件</span>
                  </div>
                  <div>
                    <span className="text-mes-text-muted">不良: </span>
                    <span className="text-mes-danger font-medium">{defectQty}件</span>
                  </div>
                  <div>
                    <span className="text-mes-text-muted">剩余: </span>
                    <span className="text-mes-text font-medium">
                      {currentWO.quantity - completedQty - defectQty}件
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleReport('normal')}
                  disabled={currentWO.status !== 'running'}
                  className="p-4 bg-mes-success/10 border border-mes-success/30 rounded-lg text-mes-success hover:bg-mes-success/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="text-lg font-bold">+1</div>
                  <div className="text-sm">合格品</div>
                </button>
                <button
                  onClick={() => handleReport('defect')}
                  disabled={currentWO.status !== 'running'}
                  className="p-4 bg-mes-danger/10 border border-mes-danger/30 rounded-lg text-mes-danger hover:bg-mes-danger/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="text-lg font-bold">+1</div>
                  <div className="text-sm">不良品</div>
                </button>
              </div>

              <div className="mt-auto flex gap-3">
                {currentWO.status === 'ready' && (
                  <button
                    onClick={handleStart}
                    className="flex-1 py-3 bg-mes-success hover:bg-mes-success/90 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-5 h-5" />
                    开工
                  </button>
                )}
                {currentWO.status === 'running' && (
                  <>
                    <button
                      onClick={handlePause}
                      className="flex-1 py-3 bg-mes-warning hover:bg-mes-warning/90 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <Pause className="w-5 h-5" />
                      暂停
                    </button>
                    <button
                      onClick={handleComplete}
                      className="flex-1 py-3 bg-mes-primary hover:bg-mes-primary-dark text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <Square className="w-5 h-5" />
                      完工
                    </button>
                  </>
                )}
                {currentWO.status === 'paused' && (
                  <button
                    onClick={handleStart}
                    className="flex-1 py-3 bg-mes-success hover:bg-mes-success/90 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-5 h-5" />
                    继续
                  </button>
                )}
                <button className="px-4 py-3 bg-mes-danger/20 text-mes-danger border border-mes-danger/30 rounded-lg hover:bg-mes-danger/30 transition-colors flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  异常
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-mes-text-muted">
              请选择工单开始生产
            </div>
          )}
        </div>

        <div className="mes-card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-mes-text mb-4">设备实时状态</h3>

          {currentEquipment && currentRealtime ? (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-mes-text font-medium">{currentEquipment.equipmentName}</div>
                  <div className="text-xs text-mes-text-muted">{currentEquipment.equipmentNo}</div>
                </div>
                <StatusBadge status={currentRealtime.runningStatus} />
              </div>

              <div className="flex justify-center mb-6">
                <GaugeChart
                  value={currentRealtime.temperature}
                  max={100}
                  unit="°C"
                  title="温度"
                  size={160}
                  colorStops={[
                    { offset: 0, color: '#10B981' },
                    { offset: 0.6, color: '#F97316' },
                    { offset: 1, color: '#EF4444' },
                  ]}
                />
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-mes-bg/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-mes-text-muted text-sm">转速</span>
                    <span className="text-mes-text font-mono font-medium">
                      {currentRealtime.rotationSpeed} RPM
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-mes-bg/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-mes-text-muted text-sm">电流</span>
                    <span className="text-mes-text font-mono font-medium">
                      {currentRealtime.current} A
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-mes-bg/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-mes-text-muted text-sm">功率</span>
                    <span className="text-mes-text font-mono font-medium">
                      {currentRealtime.power} kW
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-mes-bg/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-mes-text-muted text-sm">电压</span>
                    <span className="text-mes-text font-mono font-medium">
                      {currentRealtime.voltage?.toFixed(1)} V
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-mes-text-muted">
              暂无设备数据
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
