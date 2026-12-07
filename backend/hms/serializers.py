from django.contrib.auth.models import User
from rest_framework import serializers

from .models import (
    Category,
    Customer,
    DeliveryNote,
    Employee,
    Expense,
    InventoryMovement,
    LedgerEntry,
    MpesaTransaction,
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


class WritableIDModelSerializer(serializers.ModelSerializer):
    id = serializers.CharField(required=False)

    def update(self, instance, validated_data):
        validated_data.pop("id", None)
        return super().update(instance, validated_data)


class CategorySerializer(WritableIDModelSerializer):
    imageKey = serializers.CharField(source="image_key")

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "imageKey", "blurb"]


class ProductSerializer(WritableIDModelSerializer):
    categoryId = serializers.PrimaryKeyRelatedField(source="category", queryset=Category.objects.all())
    imageKey = serializers.CharField(source="image_key")
    reorderLevel = serializers.DecimalField(source="reorder_level", max_digits=14, decimal_places=3)

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "brand",
            "categoryId",
            "price",
            "cost",
            "stock",
            "reorderLevel",
            "unit",
            "imageKey",
            "rating",
            "description",
            "featured",
            "tax_code",
            "barcode",
        ]


class PublicProductSerializer(serializers.ModelSerializer):
    categoryId = serializers.CharField(source="category_id")
    imageKey = serializers.CharField(source="image_key")

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "brand",
            "categoryId",
            "price",
            "stock",
            "unit",
            "imageKey",
            "rating",
            "description",
            "featured",
        ]


class CustomerSerializer(WritableIDModelSerializer):
    totalSpent = serializers.DecimalField(source="total_spent", max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = Customer
        fields = [
            "id",
            "name",
            "phone",
            "email",
            "type",
            "county",
            "balance",
            "totalSpent",
            "joined",
            "kra_pin",
            "credit_limit",
            "on_hold",
        ]
        read_only_fields = ["balance", "totalSpent", "joined"]


class SupplierSerializer(WritableIDModelSerializer):
    leadDays = serializers.IntegerField(source="lead_days")

    class Meta:
        model = Supplier
        fields = [
            "id",
            "name",
            "contact",
            "phone",
            "email",
            "category",
            "balance",
            "rating",
            "leadDays",
            "kra_pin",
            "payment_terms_days",
        ]
        read_only_fields = ["balance", "rating"]


class EmployeeSerializer(WritableIDModelSerializer):
    class Meta:
        model = Employee
        fields = ["id", "name", "title", "department", "phone", "email", "salary", "status", "joined", "branch"]
        read_only_fields = ["joined"]


class LineItemSerializer(serializers.ModelSerializer):
    productId = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=Product.objects.all(),
        allow_null=True,
        required=False,
    )
    name = serializers.CharField(source="product_name")

    class Meta:
        model = SaleItem
        fields = ["productId", "name", "qty", "price"]


class SaleSerializer(WritableIDModelSerializer):
    date = serializers.DateTimeField()
    customerId = serializers.PrimaryKeyRelatedField(
        source="customer",
        queryset=Customer.objects.all(),
        allow_null=True,
        required=False,
    )
    customerName = serializers.CharField(source="customer_name", required=False, allow_blank=True)
    items = LineItemSerializer(many=True)

    class Meta:
        model = Sale
        fields = [
            "id",
            "date",
            "customerId",
            "customerName",
            "items",
            "subtotal",
            "discount",
            "vat",
            "total",
            "method",
            "cashier",
            "branch",
            "status",
            "etims_status",
            "buyer_pin",
        ]


class InventoryMovementSerializer(WritableIDModelSerializer):
    productId = serializers.PrimaryKeyRelatedField(source="product", queryset=Product.objects.all())
    productName = serializers.CharField(source="product_name", required=False)

    class Meta:
        model = InventoryMovement
        fields = ["id", "date", "productId", "productName", "type", "qty", "reference", "by", "branch"]


class PurchaseOrderItemSerializer(serializers.ModelSerializer):
    productId = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=Product.objects.all(),
        allow_null=True,
        required=False,
    )
    name = serializers.CharField(source="product_name")

    class Meta:
        model = PurchaseOrderItem
        fields = ["productId", "name", "qty", "price"]


class PurchaseOrderSerializer(WritableIDModelSerializer):
    supplierId = serializers.PrimaryKeyRelatedField(source="supplier", queryset=Supplier.objects.all())
    supplierName = serializers.CharField(source="supplier_name", required=False)
    items = PurchaseOrderItemSerializer(many=True)

    class Meta:
        model = PurchaseOrder
        fields = ["id", "date", "supplierId", "supplierName", "items", "total", "status", "expected"]


class ExpenseSerializer(WritableIDModelSerializer):
    recordedBy = serializers.CharField(source="recorded_by", required=False)

    class Meta:
        model = Expense
        fields = ["id", "date", "category", "description", "amount", "method", "recordedBy"]


class LedgerEntrySerializer(serializers.ModelSerializer):
    ref = serializers.CharField(source="reference")

    class Meta:
        model = LedgerEntry
        fields = ["id", "date", "account", "description", "debit", "credit", "ref"]


class QuotationItemSerializer(serializers.ModelSerializer):
    productId = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=Product.objects.all(),
        allow_null=True,
        required=False,
    )
    name = serializers.CharField(source="product_name")

    class Meta:
        model = QuotationItem
        fields = ["productId", "name", "qty", "price"]


class QuotationSerializer(WritableIDModelSerializer):
    customerName = serializers.CharField(source="customer_name")
    validUntil = serializers.DateTimeField(source="valid_until")
    preparedBy = serializers.CharField(source="prepared_by")
    items = QuotationItemSerializer(many=True)

    class Meta:
        model = Quotation
        fields = ["id", "date", "customerName", "items", "total", "status", "validUntil", "preparedBy"]


class OrderItemSerializer(serializers.ModelSerializer):
    productId = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=Product.objects.all(),
        allow_null=True,
        required=False,
    )
    name = serializers.CharField(source="product_name")

    class Meta:
        model = OrderItem
        fields = ["productId", "name", "qty", "price"]


class OrderSerializer(WritableIDModelSerializer):
    customerName = serializers.CharField(source="customer_name")
    items = OrderItemSerializer(many=True, required=False)

    class Meta:
        model = Order
        fields = ["id", "date", "customerName", "phone", "address", "items", "total", "status", "payment"]


class TicketSerializer(WritableIDModelSerializer):
    customerName = serializers.CharField(source="customer_name")

    class Meta:
        model = Ticket
        fields = ["id", "date", "customerName", "subject", "message", "status", "priority", "channel"]


class DeliveryNoteSerializer(WritableIDModelSerializer):
    weightKg = serializers.DecimalField(source="weight_kg", max_digits=14, decimal_places=3)
    capacityKg = serializers.DecimalField(source="capacity_kg", max_digits=14, decimal_places=3)
    recipientPhone = serializers.CharField(source="recipient_phone", required=False, allow_blank=True)
    signatureName = serializers.CharField(source="signature_name", required=False, allow_blank=True)

    class Meta:
        model = DeliveryNote
        fields = [
            "id",
            "invoice",
            "customer",
            "site",
            "county",
            "branch",
            "items",
            "weightKg",
            "capacityKg",
            "vehicle",
            "driver",
            "eta",
            "status",
            "recipient",
            "recipientPhone",
            "signatureName",
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="public_id")
    name = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email")

    class Meta:
        model = UserProfile
        fields = ["id", "name", "email", "role", "branch", "avatar"]

    def get_name(self, profile):
        return profile.user.get_full_name() or profile.user.username


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        from django.contrib.auth import authenticate

        user = User.objects.filter(email__iexact=attrs["email"]).first()
        if not user:
            raise serializers.ValidationError({"detail": "Invalid email or password."})
        authenticated = authenticate(username=user.username, password=attrs["password"])
        if not authenticated or not authenticated.is_active:
            raise serializers.ValidationError({"detail": "Invalid email or password."})
        if not hasattr(authenticated, "hms_profile"):
            raise serializers.ValidationError({"detail": "This user is not configured for HMS."})
        attrs["user"] = authenticated
        return attrs


class DemoAccountSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email")

    class Meta:
        model = UserProfile
        fields = ["name", "email", "role", "branch", "avatar"]

    def get_name(self, profile):
        return profile.user.get_full_name() or profile.user.username


class MpesaTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MpesaTransaction
        fields = [
            "id",
            "date",
            "phone",
            "amount",
            "checkoutRequestId",
            "merchantRequestId",
            "status",
            "resultCode",
            "resultDesc",
            "mpesaReceiptNumber",
            "transactionDate",
        ]
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["checkoutRequestId"] = data.pop("checkout_request_id")
        data["merchantRequestId"] = data.pop("merchant_request_id")
        data["resultCode"] = data.pop("result_code")
        data["resultDesc"] = data.pop("result_desc")
        data["mpesaReceiptNumber"] = data.pop("mpesa_receipt_number")
        data["transactionDate"] = data.pop("transaction_date")
        return data
