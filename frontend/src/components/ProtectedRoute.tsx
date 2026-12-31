import type { PropsWithChildren } from 'react';
import { useLocation } from 'react-router-dom';
import { menuItems } from '@/config';
import { usePermissions } from '@/contexts/PermissionContext';

export default function ProtectedRoute({ children }: PropsWithChildren) {
  const { pathname } = useLocation();
  const { hasPermission } = usePermissions();
  const item = menuItems.find(entry => entry.path === pathname);

  if (!item || (item.permission && !hasPermission(item.permission))) return <p role='alert'>没有此页面的访问权限。</p>;

  return children;
}
