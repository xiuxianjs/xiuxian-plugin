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
        colorPrimary: '#287c76',
        colorLink: '#287c76',
        colorText: '#202a39',
        colorTextSecondary: '#596779',
        colorBgLayout: '#f5f7fa',
        colorBorder: '#e5eaf0',
        colorBorderSecondary: '#e5eaf0',
        colorPrimaryBg: '#e0f2ef',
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
