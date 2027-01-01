import { CrownOutlined } from '@ant-design/icons';
import { Outlet, useLocation } from 'react-router-dom';
import classNames from 'classnames';
import { menuItems } from '@/config';
import { useAppCode } from './App.code';
import { usePermissions } from '@/contexts/PermissionContext';

// 内部菜单组件
function AppContent() {
  const { navigate, sidebarCollapsed, isMobile, mobileMenuOpen, toggleSidebar, closeMobileMenu } = useAppCode();
  const { pathname } = useLocation();
  const { hasPermission } = usePermissions();

  // 过滤有权限的菜单项
  const visibleMenuItems = menuItems.filter(item => !item.permission || hasPermission(item.permission));

  return (
    <div className='h-full'>
      {/* 移动端遮罩层 */}
      {isMobile && mobileMenuOpen && <div className='fixed inset-0 z-40 bg-black/20 lg:hidden' onClick={closeMobileMenu} />}

      {/* 侧边栏 */}
      <div
        id='realm-menu'
        aria-hidden={isMobile && !mobileMenuOpen}
        className={classNames('fixed left-0 top-0 h-full z-50 transition-all duration-300 workbench-nav', {
          // 桌面端
          'w-16': !isMobile && sidebarCollapsed,
          'w-48': !isMobile && !sidebarCollapsed,
          // 移动端
          'w-48 transform': isMobile,
          '-translate-x-full': isMobile && !mobileMenuOpen,
          'translate-x-0': isMobile && mobileMenuOpen
        })}
      >
        <div className='h-full'>
          {/* Logo区域 */}
          <div className='h-20 flex items-center justify-center px-4'>
            <div className='w-12 h-12 flex items-center justify-center flex-shrink-0'>
              <CrownOutlined className='text-xl' />
            </div>
            {(!sidebarCollapsed || isMobile) && (
              <div className='ml-3 min-w-0'>
                <div className='truncate'>修仙</div>
                <div className='text-xs'>运营管理</div>
              </div>
            )}
          </div>

          {/* 导航菜单 */}
          <nav className='px-3 py-2 flex-1 overflow-y-auto max-h-[calc(100vh-5rem)]'>
            {visibleMenuItems.map(item => (
              <button
                key={item.path}
                tabIndex={isMobile && !mobileMenuOpen ? -1 : 0}
                aria-label={item.label}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={pathname === item.path ? 'page' : undefined}
                onClick={() => {
                  void navigate(item.path);
                  closeMobileMenu();
                }}
                className='w-full mb-2'
              >
                <div className={classNames('flex items-center py-2', sidebarCollapsed && !isMobile ? 'justify-center' : 'px-3')}>
                  <div className='text-lg flex-shrink-0'>
                    <item.icon />
                  </div>
                  {(!sidebarCollapsed || isMobile) && <span className='ml-3 truncate'>{item.label}</span>}
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* 主内容区域 */}
      <div
        className={classNames('h-full transition-all duration-300 flex flex-col', {
          // 桌面端
          'ml-16': !isMobile && sidebarCollapsed,
          'ml-48': !isMobile && !sidebarCollapsed,
          // 移动端
          'ml-0': isMobile
        })}
      >
        {/* 固定顶部导航栏 */}
        <header
          className={classNames('workbench-header fixed top-0 right-0 z-40 h-16', {
            // 桌面端
            'left-16': !isMobile && sidebarCollapsed,
            'left-48': !isMobile && !sidebarCollapsed,
            // 移动端
            'left-0': isMobile
          })}
        >
          <div className='h-full flex items-center justify-between px-4 sm:px-6'>
            <div className='flex items-center space-x-4'>
              <button
                id='realm-menu-button'
                aria-controls='realm-menu'
                aria-expanded={isMobile ? mobileMenuOpen : !sidebarCollapsed}
                onClick={toggleSidebar}
                aria-label='切换导航栏'
                className='p-2'
              >
                <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
                </svg>
              </button>
              <h1 className='text-lg font-semibold'>{visibleMenuItems.find(item => item.path === pathname)?.label}</h1>
            </div>
          </div>
        </header>

        {/* 主内容区域 - 添加顶部边距避免被固定header遮挡 */}
        <main className='flex-1 overflow-y-auto pt-16'>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// 主应用组件
export default function App() {
  return <AppContent />;
}
