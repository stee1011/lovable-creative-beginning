from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from hms.views import (
    AccountListView,
    BootstrapView,
    CustomerViewSet,
    DeliveryNoteViewSet,
    EmployeeViewSet,
    ExpenseViewSet,
    InventoryMovementViewSet,
    LoginView,
    MpesaCallbackView,
    MpesaSTKPushView,
    OrderViewSet,
    ProductViewSet,
    PublicCatalogView,
    PurchaseOrderViewSet,
    QuotationViewSet,
    SaleViewSet,
    SupplierViewSet,
    TicketViewSet,
)

router = DefaultRouter(trailing_slash=False)
router.register("products", ProductViewSet, basename="product")
router.register("customers", CustomerViewSet, basename="customer")
router.register("sales", SaleViewSet, basename="sale")
router.register("inventory/movements", InventoryMovementViewSet, basename="movement")
router.register("suppliers", SupplierViewSet, basename="supplier")
router.register("purchase-orders", PurchaseOrderViewSet, basename="purchase-order")
router.register("expenses", ExpenseViewSet, basename="expense")
router.register("quotations", QuotationViewSet, basename="quotation")
router.register("orders", OrderViewSet, basename="order")
router.register("tickets", TicketViewSet, basename="ticket")
router.register("employees", EmployeeViewSet, basename="employee")
router.register("delivery-notes", DeliveryNoteViewSet, basename="delivery-note")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/login", LoginView.as_view(), name="login"),
    path("api/v1/auth/accounts", AccountListView.as_view(), name="accounts"),
    path("api/v1/auth/refresh", TokenRefreshView.as_view(), name="token-refresh"),
    path("api/v1/catalog", PublicCatalogView.as_view(), name="public-catalog"),
    path("api/v1/bootstrap", BootstrapView.as_view(), name="bootstrap"),
    path("api/v1/mpesa/stkpush", MpesaSTKPushView.as_view(), name="mpesa-stkpush"),
    path("api/v1/mpesa/callback", MpesaCallbackView.as_view(), name="mpesa-callback"),
    path("api/v1/", include(router.urls)),
]
