import { request } from '../base';
import type { Permission } from '@/types/permissions';

export async function getCurrentUserPermissions(): Promise<Permission[]> {
  const result = await request({ url: '/user-permissions', method: 'GET' });
  if (result.code !== 200 || !Array.isArray(result.data?.permissions)) throw new Error('权限读取失败');

  return result.data.permissions;
}
