import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StoreLayout } from './components/store/StoreLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { HomePage } from './pages/store/HomePage';
import { ShopPage } from './pages/store/ShopPage';
import { ProductDetailPage } from './pages/store/ProductDetailPage';
import { OffersPage } from './pages/store/OffersPage';
import { RecipeDetailPage, RecipesPage } from './pages/store/RecipesPage';
import { CmsPage } from './pages/store/CmsPage';
import { CheckoutPage } from './pages/store/CheckoutPage';
import { OrderConfirmedPage } from './pages/store/OrderConfirmedPage';
import { AdminHomePage } from './pages/admin/AdminHomePage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminSuppliersExpensesPage } from './pages/admin/AdminSuppliersExpensesPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Storefront Routes */}
      <Route path="/" element={<StoreLayout><HomePage /></StoreLayout>} />
      <Route path="/shop" element={<StoreLayout><ShopPage /></StoreLayout>} />
      <Route path="/category/:slug" element={<StoreLayout><ShopPage /></StoreLayout>} />
      <Route path="/product/:slug" element={<StoreLayout><ProductDetailPage /></StoreLayout>} />
      <Route path="/offers" element={<StoreLayout><OffersPage /></StoreLayout>} />
      <Route path="/recipes" element={<StoreLayout><RecipesPage /></StoreLayout>} />
      <Route path="/recipes/:slug" element={<StoreLayout><RecipeDetailPage /></StoreLayout>} />
      <Route path="/p/:slug" element={<StoreLayout><CmsPage /></StoreLayout>} />
      <Route path="/checkout" element={<StoreLayout><CheckoutPage /></StoreLayout>} />
      <Route path="/order-confirmed/:ref" element={<StoreLayout><OrderConfirmedPage /></StoreLayout>} />

      {/* Admin Dashboard Routes */}
      <Route path="/admin" element={<AdminLayout><AdminHomePage /></AdminLayout>} />
      <Route path="/admin/orders" element={<AdminLayout><AdminOrdersPage /></AdminLayout>} />
      <Route path="/admin/payments" element={<AdminLayout><AdminPaymentsPage /></AdminLayout>} />
      <Route path="/admin/inventory" element={<AdminLayout><AdminInventoryPage /></AdminLayout>} />
      <Route path="/admin/products" element={<AdminLayout><AdminProductsPage /></AdminLayout>} />
      <Route path="/admin/suppliers" element={<AdminLayout><AdminSuppliersExpensesPage /></AdminLayout>} />
      <Route path="/admin/content" element={<AdminLayout><AdminContentPage /></AdminLayout>} />
      <Route path="/admin/reports" element={<AdminLayout><AdminReportsPage /></AdminLayout>} />
      <Route path="/admin/settings" element={<AdminLayout><AdminSettingsPage /></AdminLayout>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
