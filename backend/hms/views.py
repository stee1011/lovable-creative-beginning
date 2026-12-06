from django.db import transaction
from django.utils import timezone
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Category,
    Customer,
    DeliveryNote,
    Employee,
    Expense,
    InventoryMovement,
    LedgerEntry,
    Order,
    OrderItem,
    Product,
    PurchaseOrder,
    PurchaseOrderItem,
    Quotation,
    QuotationItem,
    Sale,
    SaleItem,
    Supplier,
    Ticket,
    UserProfile,
)
from .serializers import (
    CategorySerializer,
    CustomerSerializer,
    DeliveryNoteSerializer,
    DemoAccountSerializer,
    EmployeeSerializer,
    ExpenseSerializer,
    InventoryMovementSerializer,
    LedgerEntrySerializer,
    LoginSerializer,
    OrderSerializer,
    ProductSerializer,
    PurchaseOrderSerializer,
    QuotationSerializer,
    SaleSerializer,
    SupplierSerializer,
    TicketSerializer,
    UserProfileSerializer,
)

class ContractModelViewSet(viewsets.ModelViewSet):
    """Keep list/detail responses consistent with the existing frontend API contract."""

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({"data": serializer.data, "total": queryset.count()})

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        return Response({"data": self.get_serializer(instance).data})

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response({"data": response.data}, status=response.status_code)

    def update(self, request, *args, **kwargs):
        response = super().update(request, *args, **kwargs)
        return Response({"data": response.data}, status=response.status_code)

    def partial_update(self, request, *args, **kwargs):
        response = super().partial_update(request, *args, **kwargs)
        return Response({"data": response.data}, status=response.status_code)


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "token": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserProfileSerializer(user.hms_profile).data,
            }
        )


class AccountListView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        from django.conf import settings

        if not settings.DEBUG:
            return Response(status=status.HTTP_404_NOT_FOUND)
        profiles = UserProfile.objects.select_related("user").order_by("user__first_name")
        return Response(DemoAccountSerializer(profiles, many=True).data)


class BootstrapView(APIView):
    def get(self, request):
        def all_data(queryset, serializer):
            return serializer(queryset, many=True).data

        return Response(
            {
                "user": UserProfileSerializer(request.user.hms_profile).data,
                "categories": all_data(Category.objects.order_by("name"), CategorySerializer),
                "products": all_data(
                    Product.objects.select_related("category").order_by("name"),
                    ProductSerializer,
                ),
                "customers": all_data(Customer.objects.order_by("name"), CustomerSerializer),
                "suppliers": all_data(Supplier.objects.order_by("name"), SupplierSerializer),
                "employees": all_data(Employee.objects.order_by("name"), EmployeeSerializer),
                "sales": all_data(
                    Sale.objects.select_related("customer").prefetch_related("items__product").order_by("-date"),
                    SaleSerializer,
                ),
                "purchaseOrders": all_data(
                    PurchaseOrder.objects.select_related("supplier")
                    .prefetch_related("items__product")
                    .order_by("-date"),
                    PurchaseOrderSerializer,
                ),
                "movements": all_data(
                    InventoryMovement.objects.select_related("product").order_by("-date"),
                    InventoryMovementSerializer,
                ),
                "expenses": all_data(Expense.objects.order_by("-date"), ExpenseSerializer),
                "ledger": all_data(LedgerEntry.objects.order_by("-date"), LedgerEntrySerializer),
                "quotations": all_data(
                    Quotation.objects.prefetch_related("items__product").order_by("-date"),
                    QuotationSerializer,
                ),
                "orders": all_data(
                    Order.objects.prefetch_related("items__product").order_by("-date"),
                    OrderSerializer,
                ),
                "tickets": all_data(Ticket.objects.order_by("-date"), TicketSerializer),
                "deliveries": all_data(DeliveryNote.objects.order_by("eta"), DeliveryNoteSerializer),
            }
        )


class ProductViewSet(ContractModelViewSet):
    queryset = Product.objects.select_related("category").order_by("name")
    serializer_class = ProductSerializer
    search_fields = ["name", "sku", "brand", "barcode"]


class CustomerViewSet(ContractModelViewSet):
    queryset = Customer.objects.order_by("name")
    serializer_class = CustomerSerializer
    search_fields = ["name", "phone", "email", "county"]

    def perform_create(self, serializer):
        serializer.save(joined=timezone.now())


class SaleViewSet(ContractModelViewSet):
    queryset = Sale.objects.select_related("customer").prefetch_related("items__product").order_by("-date")
    serializer_class = SaleSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        profile = self.request.user.hms_profile
        items = serializer.validated_data.pop("items", [])
        for item in items:
            product = item.get("product")
            if product and product.stock < item["qty"]:
                raise serializers.ValidationError(
                    {"items": f"Not enough stock for {product.name}; available: {product.stock}."}
                )
        sale = serializer.save(
            cashier=self.request.data.get("cashier") or self.request.user.get_full_name() or self.request.user.username,
            branch=self.request.data.get("branch") or profile.branch,
            customer_name=(
                serializer.validated_data.get("customer").name
                if serializer.validated_data.get("customer")
                else self.request.data.get("customerName", "Walk-in Customer")
            ),
        )
        for item in items:
            product = item.get("product")
            SaleItem.objects.create(sale=sale, **item)
            if product:
                product.stock -= item["qty"]
                product.save(update_fields=["stock", "updated_at"])
                InventoryMovement.objects.create(
                    product=product,
                    product_name=product.name,
                    type="OUT",
                    qty=item["qty"],
                    reference=sale.id,
                    by=sale.cashier,
                    branch=sale.branch,
                    date=sale.date,
                )
        if sale.customer and sale.method == "Credit":
            sale.customer.balance += sale.total
            sale.customer.total_spent += sale.total
            sale.customer.save(update_fields=["balance", "total_spent"])
        LedgerEntry.objects.create(
            date=sale.date,
            account=(
                "Accounts Receivable"
                if sale.method == "Credit"
                else "Cash at Hand"
                if sale.method == "Cash"
                else "M-Pesa Till"
            ),
            description=f"Sale {sale.id}",
            debit=sale.total,
            credit=0,
            reference=sale.id,
        )


class InventoryMovementViewSet(ContractModelViewSet):
    queryset = InventoryMovement.objects.select_related("product").order_by("-date")
    serializer_class = InventoryMovementSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        movement = serializer.save(
            by=self.request.data.get("by")
            or self.request.user.get_full_name()
            or self.request.user.username,
            product_name=(
                serializer.validated_data["product"].name
                if serializer.validated_data.get("product")
                else self.request.data.get("productName", "")
            ),
        )
        product = movement.product
        updated_stock = product.stock + movement.qty if movement.type == "ADJUST" else (
            product.stock + movement.qty if movement.type == "IN" else product.stock - movement.qty
        )
        if updated_stock < 0:
            raise serializers.ValidationError(
                {"qty": f"Adjustment would make stock negative; current stock: {product.stock}."}
            )
        product.stock = updated_stock
        product.save(update_fields=["stock", "updated_at"])


class SupplierViewSet(ContractModelViewSet):
    queryset = Supplier.objects.order_by("name")
    serializer_class = SupplierSerializer
    search_fields = ["name", "contact", "phone", "category"]


class PurchaseOrderViewSet(ContractModelViewSet):
    queryset = PurchaseOrder.objects.select_related("supplier").prefetch_related("items__product").order_by("-date")
    serializer_class = PurchaseOrderSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        items = serializer.validated_data.pop("items", [])
        order = serializer.save(
            supplier_name=serializer.validated_data["supplier"].name,
        )
        for item in items:
            PurchaseOrderItem.objects.create(purchase_order=order, **item)

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def receive(self, request, pk=None):
        order = self.get_object()
        if order.status == "Received":
            return Response({"detail": "Purchase order has already been received."}, status=400)
        for line in order.items.select_related("product"):
            product = line.product
            if not product:
                continue
            product.stock += line.qty
            product.save(update_fields=["stock", "updated_at"])
            InventoryMovement.objects.create(
                product=product,
                product_name=product.name,
                type="IN",
                qty=line.qty,
                reference=order.id,
                by=request.user.get_full_name() or request.user.username,
                branch=request.user.hms_profile.branch,
                date=timezone.now(),
            )
        order.status = "Received"
        order.save(update_fields=["status"])
        LedgerEntry.objects.create(
            date=timezone.now(),
            account="Accounts Payable",
            description=f"Stock from {order.supplier_name}",
            debit=0,
            credit=order.total,
            reference=order.id,
        )
        return Response({"data": self.get_serializer(order).data})


class ExpenseViewSet(ContractModelViewSet):
    queryset = Expense.objects.order_by("-date")
    serializer_class = ExpenseSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        profile_name = self.request.user.get_full_name() or self.request.user.username
        expense = serializer.save(recorded_by=profile_name)
        LedgerEntry.objects.create(
            date=expense.date,
            account=f"{expense.category} Expense",
            description=expense.description,
            debit=expense.amount,
            credit=0,
            reference=expense.id,
        )


class QuotationViewSet(ContractModelViewSet):
    queryset = Quotation.objects.prefetch_related("items__product").order_by("-date")
    serializer_class = QuotationSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        items = serializer.validated_data.pop("items")
        quote = serializer.save(
            prepared_by=(
                self.request.data.get("preparedBy")
                or self.request.user.get_full_name()
                or self.request.user.username
            )
        )
        for item in items:
            QuotationItem.objects.create(quotation=quote, **item)


class OrderViewSet(ContractModelViewSet):
    queryset = Order.objects.prefetch_related("items__product").order_by("-date")
    serializer_class = OrderSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        items = serializer.validated_data.pop("items", [])
        order = serializer.save()
        for item in items:
            OrderItem.objects.create(order=order, **item)


class TicketViewSet(ContractModelViewSet):
    queryset = Ticket.objects.order_by("-date")
    serializer_class = TicketSerializer


class EmployeeViewSet(ContractModelViewSet):
    queryset = Employee.objects.order_by("name")
    serializer_class = EmployeeSerializer

    def perform_create(self, serializer):
        serializer.save(joined=timezone.now())


class DeliveryNoteViewSet(ContractModelViewSet):
    queryset = DeliveryNote.objects.order_by("eta")
    serializer_class = DeliveryNoteSerializer

    def perform_update(self, serializer):
        note = serializer.instance
        weight = serializer.validated_data.get("weight_kg", note.weight_kg)
        capacity = serializer.validated_data.get("capacity_kg", note.capacity_kg)
        next_status = serializer.validated_data.get("status", note.status)
        if next_status == "In transit" and weight > capacity:
            raise serializers.ValidationError(
                {"status": "Vehicle capacity must be sufficient before dispatch."}
            )
        serializer.save()

    @action(detail=True, methods=["post"])
    def pod(self, request, pk=None):
        note = self.get_object()
        required_fields = ["recipient", "recipientPhone", "signatureName"]
        missing = [field for field in required_fields if not request.data.get(field)]
        if missing:
            raise serializers.ValidationError({field: "This field is required." for field in missing})
        note.recipient = request.data["recipient"]
        note.recipient_phone = request.data["recipientPhone"]
        note.signature_name = request.data["signatureName"]
        note.status = "Delivered"
        note.save(update_fields=["recipient", "recipient_phone", "signature_name", "status", "updated_at"])
        return Response({"data": self.get_serializer(note).data})
