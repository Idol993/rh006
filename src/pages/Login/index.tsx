import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, Factory, Activity } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { roleLabels, UserRole } from '@/types/auth';
import { cn } from '@/utils/format';

export default function Login() {
  const [employeeNo, setEmployeeNo] = useState('FM001');
  const [password, setPassword] = useState('123456');
  const [selectedRole, setSelectedRole] = useState<UserRole>('factoryManager');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const roleOptions: { value: UserRole; label: string; desc: string }[] = [
    { value: 'operator', label: '操作工', desc: '一线生产人员' },
    { value: 'teamLeader', label: '班组长', desc: '生产班组管理' },
    { value: 'workshopDirector', label: '车间主任', desc: '车间全面管理' },
    { value: 'factoryManager', label: '厂长', desc: '工厂经营决策' },
  ];

  const accountMap: Record<UserRole, string> = {
    operator: 'OP001',
    teamLeader: 'TL001',
    workshopDirector: 'WD001',
    factoryManager: 'FM001',
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmployeeNo(accountMap[role]);
    setPassword('123456');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(employeeNo, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('工号或密码错误，请重试');
      }
    } catch (err) {
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mes-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" />

      <div className="absolute top-20 left-20 w-72 h-72 bg-mes-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-mes-info/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-mes-purple/10 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl">
        <div className="grid grid-cols-2 gap-0 mes-card overflow-hidden">
          <div className="p-12 bg-gradient-to-br from-mes-primary/10 via-mes-bg-light to-mes-bg-light border-r border-mes-border/50">
            <div className="h-full flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-mes-primary to-mes-info rounded-2xl flex items-center justify-center shadow-mes-glow">
                  <Factory className="w-9 h-9 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">MES系统</h1>
                  <p className="text-mes-text-secondary text-sm mt-1">智能制造执行系统</p>
                </div>
              </div>

              <h2 className="text-2xl font-semibold text-mes-text mb-4">
                欢迎使用离散型工厂
                <br />
                智能制造执行系统
              </h2>
              <p className="text-mes-text-muted mb-8 leading-relaxed">
                覆盖订单、计划、生产、质量、物流、能耗、成本全流程，
                实现数字化、智能化生产管理，提升效率，降低成本。
              </p>

              <div className="space-y-4">
                {[
                  { icon: Activity, text: '实时设备监控与数据采集' },
                  { icon: Lock, text: '四级权限管理，安全可控' },
                  { icon: Factory, text: '全流程数字化生产管理' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 text-mes-text-secondary">
                    <div className="w-8 h-8 rounded-lg bg-mes-primary/20 flex items-center justify-center">
                      <item.icon className="w-4 h-4 text-mes-primary" />
                    </div>
                    <span className="text-sm">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-12">
            <div className="h-full flex flex-col justify-center">
              <h3 className="text-xl font-semibold text-mes-text mb-2">用户登录</h3>
              <p className="text-mes-text-muted text-sm mb-8">请选择角色并登录系统</p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {roleOptions.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => handleRoleSelect(role.value)}
                    className={cn(
                      'p-3 rounded-lg border text-left transition-all',
                      selectedRole === role.value
                        ? 'border-mes-primary bg-mes-primary/10'
                        : 'border-mes-border bg-mes-bg hover:border-mes-border-light hover:bg-mes-bg-lighter/30'
                    )}
                  >
                    <div className={cn('text-sm font-medium', selectedRole === role.value ? 'text-mes-primary' : 'text-mes-text')}>
                      {role.label}
                    </div>
                    <div className="text-xs text-mes-text-muted mt-1">{role.desc}</div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm text-mes-text-secondary mb-2">工号</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-mes-text-muted" />
                    <input
                      type="text"
                      value={employeeNo}
                      onChange={(e) => setEmployeeNo(e.target.value)}
                      className="mes-input pl-10"
                      placeholder="请输入工号"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-mes-text-secondary mb-2">密码</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-mes-text-muted" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mes-input pl-10 pr-10"
                      placeholder="请输入密码"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-mes-text-muted hover:text-mes-text"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-mes-danger/10 border border-mes-danger/30 rounded-lg text-mes-danger text-sm">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-mes-text-secondary cursor-pointer">
                    <input type="checkbox" className="rounded border-mes-border bg-mes-bg text-mes-primary focus:ring-mes-primary" defaultChecked />
                    记住账号
                  </label>
                  <a href="#" className="text-mes-primary hover:text-mes-primary-dark">
                    忘记密码?
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-mes-primary to-mes-primary-dark text-white font-medium rounded-lg hover:shadow-mes-glow transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '登录中...' : '登 录'}
                </button>

                <div className="text-center text-xs text-mes-text-muted">
                  默认密码：123456
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="text-center text-mes-text-muted text-sm mt-6">
          © 2025 智能制造执行系统 | 离散型工厂MES解决方案
        </div>
      </div>
    </div>
  );
}
