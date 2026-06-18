import { useState } from 'react';
import { NavLink, useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  CalendarClock,
  Factory,
  ShieldCheck,
  Truck,
  Zap,
  BarChart3,
  Monitor,
  Settings,
  ChevronDown,
  ChevronRight,
  LogOut,
  User,
  Bell,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { roleLabels } from '@/types/auth';
import { cn } from '@/utils/format';

interface SidebarProps {
  collapsed: boolean;
}

const menuItems = [
  {
    title: '工作台',
    icon: LayoutDashboard,
    path: '/dashboard',
    permission: 'dashboard:view',
    children: [],
  },
  {
    title: '订单管理',
    icon: ShoppingCart,
    permission: 'order:view',
    children: [
      { title: '订单列表', path: '/orders', permission: 'order:view' },
      { title: 'BOM管理', path: '/orders/bom', permission: 'bom:view' },
      { title: '采购申请', path: '/orders/purchase', permission: 'order:view' },
    ],
  },
  {
    title: '生产计划',
    icon: CalendarClock,
    permission: 'plan:view',
    children: [
      { title: '计划排程', path: '/plan', permission: 'plan:view' },
      { title: '工单管理', path: '/plan/work-orders', permission: 'plan:view' },
    ],
  },
  {
    title: '生产执行',
    icon: Factory,
    permission: 'execution:view',
    children: [
      { title: '工位终端', path: '/execution', permission: 'execution:view' },
      { title: '设备监控', path: '/execution/monitor', permission: 'execution:view' },
      { title: '维修工单', path: '/execution/maintenance', permission: 'maintenance:view' },
    ],
  },
  {
    title: '质量管理',
    icon: ShieldCheck,
    permission: 'quality:view',
    children: [
      { title: '质量检验', path: '/quality', permission: 'quality:view' },
      { title: '不合格品', path: '/quality/defects', permission: 'quality:view' },
    ],
  },
  {
    title: '仓储物流',
    icon: Truck,
    permission: 'logistics:view',
    children: [
      { title: 'JIT配送', path: '/logistics', permission: 'logistics:view' },
      { title: 'AGV调度', path: '/logistics/agv', permission: 'logistics:view' },
    ],
  },
  {
    title: '能耗管理',
    icon: Zap,
    permission: 'energy:view',
    children: [],
    path: '/energy',
  },
  {
    title: '成本核算',
    icon: BarChart3,
    permission: 'energy:view',
    children: [
      { title: '工单成本', path: '/cost', permission: 'energy:view' },
      { title: '利润分析', path: '/cost/profit', permission: 'energy:view' },
    ],
  },
  {
    title: '车间大屏',
    icon: Monitor,
    path: '/screen',
    permission: 'screen:view',
    children: [],
  },
  {
    title: '系统设置',
    icon: Settings,
    permission: 'settings:basic',
    children: [
      { title: '用户权限', path: '/settings/users', permission: 'settings:basic' },
      { title: '基础数据', path: '/settings/basic', permission: 'settings:basic' },
    ],
  },
];

function Sidebar({ collapsed }: SidebarProps) {
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['订单管理', '生产执行']);
  const location = useLocation();
  const { hasPermission } = useAuthStore();

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) =>
      prev.includes(title) ? prev.filter((m) => m !== title) : [...prev, title]
    );
  };

  const isChildActive = (children: { path: string }[]) => {
    return children.some((child) => location.pathname.startsWith(child.path));
  };

  return (
    <aside
      className={cn(
        'h-full bg-mes-bg-light border-r border-mes-border flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-mes-border">
        {collapsed ? (
          <div className="w-10 h-10 bg-mes-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">
            M
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-mes-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">
              M
            </div>
            <div>
              <div className="text-white font-bold text-lg">MES系统</div>
              <div className="text-mes-text-muted text-xs">智能制造执行</div>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
        {menuItems.map((item) => {
          if (!hasPermission(item.permission)) return null;

          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expandedMenus.includes(item.title);
          const isActive = item.path
            ? location.pathname === item.path
            : hasChildren && isChildActive(item.children);

          const visibleChildren = hasChildren
            ? item.children.filter((child) => hasPermission(child.permission))
            : [];

          if (visibleChildren.length === 0 && hasChildren) return null;

          return (
            <div key={item.title} className="mb-1">
              {hasChildren ? (
                <button
                  onClick={() => toggleMenu(item.title)}
                  className={cn(
                    'w-full flex items-center px-4 py-3 text-sm transition-colors',
                    isActive
                      ? 'text-mes-primary bg-mes-primary/10 border-r-2 border-mes-primary'
                      : 'text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter/30'
                  )}
                >
                  <item.icon className={cn('w-5 h-5 flex-shrink-0', collapsed && 'mx-auto')} />
                  {!collapsed && (
                    <>
                      <span className="ml-3 flex-1 text-left">{item.title}</span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </>
                  )}
                </button>
              ) : (
                <NavLink
                  to={item.path!}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center px-4 py-3 text-sm transition-colors',
                      isActive
                        ? 'text-mes-primary bg-mes-primary/10 border-r-2 border-mes-primary'
                        : 'text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter/30',
                      collapsed && 'justify-center'
                    )
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span className="ml-3">{item.title}</span>}
                </NavLink>
              )}

              {!collapsed && hasChildren && isExpanded && (
                <div className="bg-mes-bg/50">
                  {visibleChildren.map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center pl-14 pr-4 py-2 text-sm transition-colors',
                          isActive
                            ? 'text-mes-primary bg-mes-primary/10'
                            : 'text-mes-text-muted hover:text-mes-text-secondary hover:bg-mes-bg-lighter/20'
                        )
                      }
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current mr-2 opacity-50"></span>
                      {child.title}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

interface HeaderProps {
  onToggleSidebar: () => void;
}

function Header({ onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentTime = new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header className="h-16 bg-mes-bg-light border-b border-mes-border flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter rounded-md transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="text-mes-text-secondary text-sm">{currentTime}</div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-mes-text-secondary hover:text-mes-text hover:bg-mes-bg-lighter rounded-md transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-mes-danger rounded-full"></span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-2 hover:bg-mes-bg-lighter rounded-md transition-colors"
          >
            <div className="w-8 h-8 bg-mes-primary/20 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-mes-primary" />
            </div>
            <div className="text-left">
              <div className="text-sm text-mes-text font-medium">{user?.name}</div>
              <div className="text-xs text-mes-text-muted">{roleLabels[user?.role || 'operator']}</div>
            </div>
            <ChevronDown className="w-4 h-4 text-mes-text-muted" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-mes-bg-light border border-mes-border rounded-lg shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b border-mes-border/50">
                <div className="text-sm text-mes-text font-medium">{user?.name}</div>
                <div className="text-xs text-mes-text-muted">{user?.employeeNo}</div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-sm text-mes-text-secondary hover:text-mes-danger hover:bg-mes-bg-lighter/50 flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

interface MainLayoutProps {
  children?: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen w-full flex bg-mes-bg overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <main className="flex-1 overflow-auto p-6 scrollbar-thin">{children || <Outlet />}</main>
      </div>
    </div>
  );
}
