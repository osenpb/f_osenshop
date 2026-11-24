import { MyOrdersComponent } from "./pages/my-orders-page/my-orders-page.component";
import { OrderDetailPageComponent } from "./pages/order-detail-page/order-detail-page.component";
import { authGuard } from '../../core/guards/auth.guard';

const orderRoutes = [
  {
    path: '',
    canActivate: [authGuard(['ROLE_USER'])],
    children: [
      {
        path: '',
        component: MyOrdersComponent
      },
      {
        path: ':id',
        component: OrderDetailPageComponent
      },
    ],
  },
];

export default orderRoutes;
