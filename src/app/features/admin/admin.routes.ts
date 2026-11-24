
import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { ProductManagementPageComponent } from './pages/product-management-page/product-management-page.component';
import { CategoriesManagementPageComponent } from './pages/categories-management-page/categories-management-page.component';
import { OrderManagementPageComponent } from './pages/order-management-page.component/order-management-page.component';
import { UsersManagementPageComponent } from './pages/users-management-page/users-management-page.component';
import { OrderDetailPageComponent } from '../order/pages/order-detail-page/order-detail-page.component';
import { authGuard } from '../../core/guards/auth.guard';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';


const adminRoutes: Routes = [
    {
        path: '',
        component: AdminLayoutComponent,
        canActivate: [authGuard(['ROLE_ADMIN'])],
        providers: [provideCharts(withDefaultRegisterables())],
        children: [
            {
                path: '',
                redirectTo: 'productos',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                component: AdminDashboardComponent, // lazt loading component
            },
            {
                path: 'usuarios',
                component: UsersManagementPageComponent
            },
            {
                path: 'productos',
                component: ProductManagementPageComponent
            },
            {
                path: 'categorias',
                component: CategoriesManagementPageComponent
            },
            {
                path: 'ordenes',
                component: OrderManagementPageComponent
            },
            {
                path: 'ordenes/:id',
                component: OrderDetailPageComponent,
                data: { admin: true }
            }
        ]
    }
];

export default adminRoutes;
