import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import PageLoader from "@/components/PageLoader.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";
import LoginPage from "@/pages/LoginPage.jsx";
import MainLayout from "@/layouts/MainLayout.jsx";
import RequirePermission from "@/auth/RequirePermission.jsx";
import RequireAuth from "@/auth/RequireAuth.jsx";

const DashboardPage = lazy(() => import("@/pages/DashboardPage.jsx"));
const ProductsPage = lazy(() => import("@/pages/ProductsPage.jsx"));
const ProductDetailPage = lazy(() => import("@/pages/products/ProductDetailPage.jsx"));
const ProductFormPage = lazy(() => import("@/pages/products/ProductFormPage.jsx"));
const ReferencesLayout = lazy(() => import("@/pages/references/ReferencesLayout.jsx"));
const CategoriesPage = lazy(() => import("@/pages/references/CategoriesPage.jsx"));
const ManufacturersPage = lazy(() => import("@/pages/references/ManufacturersPage.jsx"));
const UnitsPage = lazy(() => import("@/pages/references/UnitsPage.jsx"));
const SuppliersPage = lazy(() => import("@/pages/references/SuppliersPage.jsx"));
const CustomersPage = lazy(() => import("@/pages/references/CustomersPage.jsx"));
const WarehouseLayout = lazy(() => import("@/pages/warehouse/WarehouseLayout.jsx"));
const StockPage = lazy(() => import("@/pages/warehouse/StockPage.jsx"));
const CellsPage = lazy(() => import("@/pages/warehouse/CellsPage.jsx"));
const WarehousesPage = lazy(() => import("@/pages/warehouse/WarehousesPage.jsx"));
const DocumentsPage = lazy(() => import("@/pages/documents/DocumentsPage.jsx"));
const DocumentDetailPage = lazy(() => import("@/pages/documents/DocumentDetailPage.jsx"));
const DocumentFormPage = lazy(() => import("@/pages/documents/DocumentFormPage.jsx"));
const DocumentPrintPage = lazy(() => import("@/pages/documents/DocumentPrintPage.jsx"));
const InventoryPage = lazy(() => import("@/pages/inventory/InventoryPage.jsx"));
const InventoryDetailPage = lazy(() => import("@/pages/inventory/InventoryDetailPage.jsx"));

export default function App() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<RequireAuth />}>
                    <Route element={<RequirePermission action="documents.view" />}>
                        <Route path="documents/:id/print" element={<DocumentPrintPage />} />
                    </Route>
                    <Route element={<MainLayout />}>
                        <Route index element={<DashboardPage />} />
                        <Route element={<RequirePermission action="catalog.view" />}>
                            <Route path="products" element={<ProductsPage />} />
                            <Route path="products/:id" element={<ProductDetailPage />} />
                            <Route element={<RequirePermission action="catalog.edit" />}>
                                <Route path="products/new" element={<ProductFormPage />} />
                                <Route path="products/:id/edit" element={<ProductFormPage />} />
                            </Route>
                            <Route path="references" element={<ReferencesLayout />}>
                                <Route index element={<Navigate to="categories" replace />} />
                                <Route path="categories" element={<CategoriesPage />} />
                                <Route path="manufacturers" element={<ManufacturersPage />} />
                                <Route path="units" element={<UnitsPage />} />
                                <Route path="suppliers" element={<SuppliersPage />} />
                                <Route path="customers" element={<CustomersPage />} />
                            </Route>
                        </Route>
                        <Route element={<RequirePermission action="warehouse.view" />}>
                            <Route path="warehouse" element={<WarehouseLayout />}>
                                <Route index element={<Navigate to="stock" replace />} />
                                <Route path="stock" element={<StockPage />} />
                                <Route path="cells" element={<CellsPage />} />
                                <Route path="warehouses" element={<WarehousesPage />} />
                            </Route>
                        </Route>
                        <Route element={<RequirePermission action="documents.view" />}>
                            <Route path="documents" element={<DocumentsPage />} />
                            <Route path="documents/:id" element={<DocumentDetailPage />} />
                            <Route element={<RequirePermission action="documents.edit" />}>
                                <Route path="documents/new/:type" element={<DocumentFormPage />} />
                                <Route path="documents/:id/edit" element={<DocumentFormPage />} />
                            </Route>
                        </Route>
                        <Route element={<RequirePermission action="inventory.view" />}>
                            <Route path="inventory" element={<InventoryPage />} />
                            <Route path="inventory/:id" element={<InventoryDetailPage />} />
                        </Route>
                    </Route>
                </Route>
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Suspense>
    );
}
