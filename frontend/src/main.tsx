import zhCN from 'antd/locale/zh_CN';
import { ConfigProvider } from 'antd';
import { createRoot } from 'react-dom/client';
import '@/input.scss';
import route from '@/route';
import { RouterProvider } from 'react-router-dom';
import { PermissionProvider } from '@/contexts/PermissionContext';

createRoot(document.getElementById('root')!).render(
  <ConfigProvider
    locale={zhCN}
    theme={{
      token: {
        colorPrimary: '#8e4b13',
        colorLink: '#8e4b13',
        colorText: '#27231e',
        colorTextSecondary: '#665e51',
        colorBgLayout: '#f8f8f6',
        colorBorder: '#e9e7e2',
        colorBorderSecondary: '#e9e7e2',
        colorPrimaryBg: '#f8ecde',
        colorSuccess: '#2c7a4b',
        colorError: '#b23a3a',
        borderRadius: 6,
        borderRadiusLG: 12,
        controlHeight: 36,
        fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
      }
    }}
  >
    <PermissionProvider>
      <RouterProvider router={route} />
    </PermissionProvider>
  </ConfigProvider>
);
