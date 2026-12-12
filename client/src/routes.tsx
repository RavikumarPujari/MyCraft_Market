import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LocaleLayout } from '@/components/layout/LocaleLayout';
import { RootRedirect } from '@/components/layout/RootRedirect';
import { About } from '@/pages/About';
import { Admin } from '@/pages/Admin';
import { Artisan } from '@/pages/Artisan';
import { Bulk } from '@/pages/Bulk';
import { Cart } from '@/pages/Cart';
import { Category } from '@/pages/Category';
import { Checkout } from '@/pages/Checkout';
import { CraftStories } from '@/pages/CraftStories';
import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { NotFound } from '@/pages/NotFound';
import { OrderTracking } from '@/pages/OrderTracking';
import { Product } from '@/pages/Product';
import { Studio } from '@/pages/Studio';
import { Verify } from '@/pages/Verify';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/:lang',
    element: <LocaleLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'stories', element: <CraftStories /> },
      { path: 'category', element: <Category /> },
      { path: 'category/:slug', element: <Category /> },
      { path: 'product/:slug', element: <Product /> },
      { path: 'artisan/:id', element: <Artisan /> },
      { path: 'verify', element: <Verify /> },
      { path: 'verify/:code', element: <Verify /> },
      { path: 'bulk', element: <Bulk /> },
      {
        path: 'studio',
        element: (
          <ProtectedRoute allowedRoles={['artisan', 'admin']} allowBecomeArtisan>
            <Studio />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <Admin />
          </ProtectedRoute>
        ),
      },
      { path: 'about', element: <About /> },
      { path: 'cart', element: <Cart /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'orders', element: <OrderTracking /> },
      { path: 'orders/:orderId', element: <OrderTracking /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '*',
    element: <RootRedirect />,
  },
]);
