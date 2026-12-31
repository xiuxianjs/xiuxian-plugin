import { createRoot } from 'react-dom/client';
import '@/input.scss';
import route from '@/route';
import { RouterProvider } from 'react-router-dom';
import { PermissionProvider } from '@/contexts/PermissionContext';

createRoot(document.getElementById('root')!).render(
  <PermissionProvider>
    <RouterProvider router={route} />
  </PermissionProvider>
);
