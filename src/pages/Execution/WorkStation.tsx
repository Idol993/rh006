import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, Square, AlertCircle, QrCode, X, Send, ArrowRight } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import GaugeChart from '@/components/business/GaugeChart';
import { useProductionStore } from '@/store/productionStore';
import { useAuthStore } from '@/store/authStore';
import { faultLevelLabels, type FaultLevel } from '@/types/production';
import { cn } from '@/utils/format';

export default function WorkStation() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    workOrders,
    realtimeData,
    equipments,
    startWorkOrder,
    pauseWorkOrder,
    completeWorkOrder,
    updateRealtimeData,
    createMaintenanceOrder,
  } = useProductionStore();
  const [selectedWO, setSelectedWO] = useState<string | null>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showFaultModal, setShowFaultModal] = useState(false);
  const [completedQty, setCompletedQty] = useState(0);
  const [defectQty, setDefectQty] = useState(0);
  const [scanInput, setScanInput] = useState('');
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [faultForm, setFaultForm] = useState({
    faultType: '',
    faultDescription: '',
    faultLevel: 'minor' as FaultLevel,
  });

  const [showFaultSuccess, setShowFaultSuccess] = useState<{ orderNo: string; orderId: string } | null>(null);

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

  const handleScanConfirm = () => {
    if (!scanInput.trim()) {
      setScanMessage({ type: 'error', text: '请输入工单号' });
      return;
    }

    const trimmedInput = scanInput.trim().toUpperCase();
    const foundWO = workOrders.find(
      (wo) =>
        wo.workOrderNo.toUpperCase() === trimmedInput ||
        wo.workOrderNo.toUpperCase().includes(trimmedInput)
    );

    if (!foundWO) {
      setScanMessage({ type: 'error', text: `未找到工单: ${scanInput}` });
      return;
    }

    setSelectedWO(foundWO.id);
    setScanMessage({ type: 'success', text: `已找到工单: ${foundWO.workOrderNo} - ${foundWO.productName}` });

    if (foundWO.status === 'ready' && user) {
      setTimeout(() => {
        startWorkOrder(foundWO.id, user.id, user.name);
        setScanMessage({ type: 'success', text: `工单已开工: ${foundWO.workOrderNo}` });
        setTimeout(() => {
          setShowQRScanner(false);
          setScanInput('');
          setScanMessage(null);
        }, 800);
      }, 500);
    } else {
      setTimeout(() => {
        setShowQRScanner(false);
        setScanInput('');
        setScanMessage(null);
      }, 1000);
    }
  };

  const handleSubmitFault = () => {
    if (!currentEquipment) return;
    if (!faultForm.faultType.trim()) {
      alert('请填写故障类型');
      return;
    }
    if (!faultForm.faultDescription.trim()) {
      alert('请填写故障描述');
      return;
    }

    const newMO = createMaintenanceOrder({
      equipmentId: currentEquipment.id,
      equipmentName: currentEquipment.equipmentName,
      workshop: currentEquipment.workshop,
      faultType: faultForm.faultType,
      faultDescription: faultForm.faultDescription,
      faultLevel: faultForm.faultLevel,
      reporter: user?.name || '未知',
    });

    setFaultForm({ faultType: '', faultDescription: '', faultLevel: 'minor' });
    setShowFaultModal(false);
    setShowFaultSuccess({ orderNo: newMO.orderNo, orderId: newMO.id });
  };

  const goToMaintenance = () => {
    if (showFaultSuccess) {
      navigate('/execution/maintenance', {
        state: { highlightId: showFaultSuccess.orderId },
      });
    }
    setShowFaultSuccess(null);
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
            onClick={() => setShowQRScanner(true)}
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
                  <span className="text-mes-text-muted">数量: {wo.quantity}件</span>
                  {wo.status === 'running' && (
                    <span className="text-mes-success">已完成: {wo.completedQuantity}</span>
                  )}
                </div>
              </div>
            ))}
            {myWorkOrders.length === 0 && (
              <div className="text-center text-mes-text-muted py-8">暂无工单</div>
            )}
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
                      {Math.max(0, currentWO.quantity - completedQty - defectQty)}件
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
                <button
                  onClick={() => setShowFaultModal(true)}
                  disabled={!currentEquipment}
                  className="px-4 py-3 bg-mes-danger/20 text-mes-danger border border-mes-danger/30 rounded-lg hover:bg-mes-danger/30 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <AlertCircle className="w-5 h-5" />
                  异常
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-mes-text-muted">
              <QrCode className="w-16 h-16 mb-4 opacity-50" />
              <p>请扫码或选择工单开始生产</p>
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
                      {Number(currentRealtime.voltage).toFixed(1)} V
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

      {showQRScanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mes-card w-[480px] max-w-[90vw] p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-mes-text flex items-center gap-2">
                <QrCode className="w-6 h-6 text-mes-primary" />
                扫码录入
              </h3>
              <button
                onClick={() => {
                  setShowQRScanner(false);
                  setScanInput('');
                  setScanMessage(null);
                }}
                className="p-2 text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6 p-6 bg-mes-bg rounded-lg border-2 border-dashed border-mes-border flex flex-col items-center justify-center">
              <div className="w-32 h-32 mb-4 bg-mes-bg-lighter rounded-lg flex items-center justify-center">
                <QrCode className="w-20 h-20 text-mes-primary opacity-60" />
              </div>
              <p className="text-sm text-mes-text-secondary">扫描工单号二维码或手动输入</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-mes-text-secondary mb-2">工单号</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScanConfirm()}
                  placeholder="请输入或扫描工单号，如: WO-20250618-002"
                  className="mes-input flex-1"
                  autoFocus
                />
              </div>
              <p className="text-xs text-mes-text-muted mt-2">
                提示: 就绪状态的工单，扫码确认后会自动开工
              </p>
            </div>

            {scanMessage && (
              <div
                className={cn(
                  'mb-4 p-3 rounded-lg text-sm',
                  scanMessage.type === 'success'
                    ? 'bg-mes-success/10 text-mes-success border border-mes-success/30'
                    : 'bg-mes-danger/10 text-mes-danger border border-mes-danger/30'
                )}
              >
                {scanMessage.text}
              </div>
            )}

            <div className="mb-4">
              <p className="text-xs text-mes-text-muted mb-2">快速选择工单:</p>
              <div className="flex flex-wrap gap-2">
                {myWorkOrders.slice(0, 5).map((wo) => (
                  <button
                    key={wo.id}
                    onClick={() => setScanInput(wo.workOrderNo)}
                    className="text-xs px-3 py-1.5 bg-mes-bg border border-mes-border rounded text-mes-text-secondary hover:text-mes-primary hover:border-mes-primary/50 transition-colors"
                  >
                    {wo.workOrderNo}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowQRScanner(false);
                  setScanInput('');
                  setScanMessage(null);
                }}
                className="flex-1 py-2.5 bg-mes-bg-lighter text-mes-text-secondary rounded-lg hover:bg-mes-bg-lighter/80 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleScanConfirm}
                className="flex-1 py-2.5 bg-mes-primary text-white rounded-lg hover:bg-mes-primary-dark transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {showFaultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mes-card w-[480px] max-w-[90vw] p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-mes-text flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-mes-danger" />
                设备异常报修
              </h3>
              <button
                onClick={() => setShowFaultModal(false)}
                className="p-2 text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {currentEquipment && (
              <div className="mb-6 p-4 bg-mes-bg rounded-lg border border-mes-border/50">
                <div className="text-xs text-mes-text-muted mb-1">报修设备</div>
                <div className="text-mes-text font-medium">
                  {currentEquipment.equipmentName}
                  <span className="text-mes-text-muted ml-2 text-sm">{currentEquipment.equipmentNo}</span>
                </div>
                <div className="text-xs text-mes-text-muted mt-1">{currentEquipment.workshop} - {currentEquipment.location}</div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-mes-text-secondary mb-2">
                  故障类型 <span className="text-mes-danger">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['主轴故障', '电气故障', '冷却系统', '刀塔故障', '传感器异常', '机械故障'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setFaultForm((f) => ({ ...f, faultType: type }))}
                      className={cn(
                        'py-2 px-3 text-xs rounded-lg border transition-colors',
                        faultForm.faultType === type
                          ? 'border-mes-primary bg-mes-primary/10 text-mes-primary'
                          : 'border-mes-border text-mes-text-secondary hover:border-mes-primary/50'
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                {!faultForm.faultType && (
                  <input
                    type="text"
                    value={faultForm.faultType}
                    onChange={(e) => setFaultForm((f) => ({ ...f, faultType: e.target.value }))}
                    placeholder="或手动输入故障类型"
                    className="mes-input w-full mt-2 text-sm"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm text-mes-text-secondary mb-2">
                  故障等级 <span className="text-mes-danger">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.entries(faultLevelLabels) as [FaultLevel, string][]).map(([level, label]) => (
                    <button
                      key={level}
                      onClick={() => setFaultForm((f) => ({ ...f, faultLevel: level }))}
                      className={cn(
                        'py-2.5 text-sm rounded-lg border transition-colors font-medium',
                        faultForm.faultLevel === level && level === 'critical'
                          ? 'border-mes-danger bg-mes-danger/10 text-mes-danger'
                          : faultForm.faultLevel === level && level === 'major'
                          ? 'border-mes-warning bg-mes-warning/10 text-mes-warning'
                          : faultForm.faultLevel === level
                          ? 'border-mes-info bg-mes-info/10 text-mes-info'
                          : 'border-mes-border text-mes-text-secondary hover:border-mes-border-light'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-mes-text-secondary mb-2">
                  故障描述 <span className="text-mes-danger">*</span>
                </label>
                <textarea
                  value={faultForm.faultDescription}
                  onChange={(e) => setFaultForm((f) => ({ ...f, faultDescription: e.target.value }))}
                  placeholder="请详细描述故障现象、报警信息、异常参数等"
                  rows={4}
                  className="mes-input resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowFaultModal(false)}
                className="flex-1 py-2.5 bg-mes-bg-lighter text-mes-text-secondary rounded-lg hover:bg-mes-bg-lighter/80 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmitFault}
                className="flex-1 py-2.5 bg-mes-danger text-white rounded-lg hover:bg-mes-danger/90 transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                提交报修
              </button>
            </div>
          </div>
        </div>
      )}

      {showFaultSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mes-card w-[440px] max-w-[90vw] p-6 animate-fade-in text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-mes-success/15 flex items-center justify-center">
              <svg className="w-8 h-8 text-mes-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-mes-text mb-2">报修提交成功</h3>
            <p className="text-mes-text-secondary mb-1">维修工单已创建，设备科将尽快处理</p>
            <p className="mono-text text-mes-primary text-sm mb-6">工单号: {showFaultSuccess.orderNo}</p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowFaultSuccess(null)}
                className="flex-1 py-2.5 bg-mes-bg-lighter text-mes-text-secondary rounded-lg hover:bg-mes-bg-lighter/80 transition-colors"
              >
                继续工作
              </button>
              <button
                onClick={goToMaintenance}
                className="flex-1 py-2.5 bg-mes-primary text-white rounded-lg hover:bg-mes-primary-dark transition-colors flex items-center justify-center gap-2"
              >
                查看工单
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
