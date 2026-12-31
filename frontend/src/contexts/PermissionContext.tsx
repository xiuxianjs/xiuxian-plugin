import { createContext, useContext, PropsWithChildren, useState, useEffect } from 'react';
import type { Permission } from '@/types/permissions';
import { getCurrentUserPermissions } from '@/api/auth/user-permissions';

const PermissionContext = createContext<Permission[]>([]);

export function PermissionProvider({ children }: PropsWithChildren) {
  const [permissions, setPermissions] = useState<Permission[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    void getCurrentUserPermissions()
      .then(setPermissions)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p role='alert'>无法读取管理权限，请返回框架控制台检查登录状态和应用授权。</p>;
  if (!permissions) return <p>正在读取管理权限…</p>;

  return <PermissionContext.Provider value={permissions}>{children}</PermissionContext.Provider>;
}

export function usePermissions() {
  const permissions = useContext(PermissionContext);

  return { hasPermission: (permission: Permission) => permissions.includes(permission) };
}
