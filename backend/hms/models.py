import uuid

from django.contrib.auth.models import User
from django.db import models


def new_id():
    return str(uuid.uuid4())


class Branch(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    name = models.CharField(max_length=120, unique=True)
    county = models.CharField(max_length=80, blank=True)

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ("owner", "Owner"),
        ("admin", "Admin"),
        ("accountant", "Accountant"),
        ("cashier", "Cashier"),
        ("storekeeper", "Storekeeper"),
        ("procurement", "Procurement Officer"),
        ("hr", "HR Manager"),
        ("sales", "Sales Representative"),
        ("branch_manager", "Branch Manager"),
        ("support", "Customer Support"),
        ("dispatcher", "Dispatcher"),
        ("driver", "Driver"),
    ]
    public_id = models.CharField(max_length=64, unique=True, default=new_id)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="hms_profile")
    role = models.CharField(max_length=32, choices=ROLE_CHOICES)
    branch = models.CharField(max_length=120, default="Nairobi HQ")
    avatar = models.CharField(max_length=8, blank=True)

    def __str__(self):
        return self.user.get_full_name() or self.user.username


class Category(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    image_key = models.CharField(max_length=32)
    blurb = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    sku = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=180)
    brand = models.CharField(max_length=100)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    price = models.DecimalField(max_digits=14, decimal_places=2)
    cost = models.DecimalField(max_digits=14, decimal_places=2)
    stock = models.DecimalField(max_digits=14, decimal_places=3, default=0)
    reorder_level = models.DecimalField(max_digits=14, decimal_places=3, default=0)
    unit = models.CharField(max_length=30)
    image_key = models.CharField(max_length=32)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0)
    description = models.TextField(blank=True)
    featured = models.BooleanField(default=False)
    tax_code = models.CharField(max_length=8, default="A")
    barcode = models.CharField(max_length=64, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.sku} — {self.name}"


class Customer(models.Model):
    TYPE_CHOICES = [("Retail", "Retail"), ("Contractor", "Contractor"), ("Wholesale", "Wholesale")]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    type = models.CharField(max_length=24, choices=TYPE_CHOICES)
    county = models.CharField(max_length=80)
    balance = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_spent = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    credit_limit = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    joined = models.DateTimeField()
    kra_pin = models.CharField(max_length=16, blank=True)
    on_hold = models.BooleanField(default=False)

    def __str__(self):
        return self.name


class Supplier(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    name = models.CharField(max_length=160, unique=True)
    contact = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    category = models.CharField(max_length=100)
    balance = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0)
    lead_days = models.PositiveSmallIntegerField(default=0)
    kra_pin = models.CharField(max_length=16, blank=True)
    payment_terms_days = models.PositiveSmallIntegerField(default=30)

    def __str__(self):
        return self.name


class Employee(models.Model):
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("On Leave", "On Leave"),
        ("Probation", "Probation"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    name = models.CharField(max_length=160)
    title = models.CharField(max_length=120)
    department = models.CharField(max_length=100)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    salary = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES)
    joined = models.DateTimeField()
    branch = models.CharField(max_length=120)

    def __str__(self):
        return self.name


class Sale(models.Model):
    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("PENDING_PAYMENT", "Pending payment"),
        ("PAID", "Paid"),
        ("PARTIAL", "Partial"),
        ("CREDIT", "Credit"),
        ("VOID", "Void"),
    ]
    ETIMS_CHOICES = [
        ("NONE", "Not submitted"),
        ("PENDING", "Pending"),
        ("SIGNED", "Signed"),
        ("FAILED", "Failed"),
    ]
    METHOD_CHOICES = [
        ("M-Pesa", "M-Pesa"),
        ("Cash", "Cash"),
        ("Card", "Card"),
        ("Credit", "Credit"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    customer = models.ForeignKey(Customer, null=True, blank=True, on_delete=models.SET_NULL)
    customer_name = models.CharField(max_length=160, blank=True)
    subtotal = models.DecimalField(max_digits=14, decimal_places=2)
    discount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    vat = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=14, decimal_places=2)
    method = models.CharField(max_length=24, choices=METHOD_CHOICES)
    cashier = models.CharField(max_length=120)
    branch = models.CharField(max_length=120)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="PAID")
    etims_status = models.CharField(max_length=12, choices=ETIMS_CHOICES, default="NONE")
    buyer_pin = models.CharField(max_length=16, blank=True)


class SaleItem(models.Model):
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=180)
    qty = models.DecimalField(max_digits=14, decimal_places=3)
    price = models.DecimalField(max_digits=14, decimal_places=2)


class InventoryMovement(models.Model):
    TYPE_CHOICES = [("IN", "In"), ("OUT", "Out"), ("ADJUST", "Adjustment")]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="movements")
    product_name = models.CharField(max_length=180)
    type = models.CharField(max_length=12, choices=TYPE_CHOICES)
    qty = models.DecimalField(max_digits=14, decimal_places=3)
    reference = models.CharField(max_length=120)
    by = models.CharField(max_length=120)
    branch = models.CharField(max_length=120, default="Nairobi HQ")


class PurchaseOrder(models.Model):
    STATUS_CHOICES = [("Draft", "Draft"), ("Ordered", "Ordered"), ("Received", "Received")]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    supplier = models.ForeignKey(Supplier, on_delete=models.PROTECT, related_name="purchase_orders")
    supplier_name = models.CharField(max_length=160)
    total = models.DecimalField(max_digits=14, decimal_places=2)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Draft")
    expected = models.DateTimeField()


class PurchaseOrderItem(models.Model):
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=180)
    qty = models.DecimalField(max_digits=14, decimal_places=3)
    price = models.DecimalField(max_digits=14, decimal_places=2)


class Expense(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    category = models.CharField(max_length=80)
    description = models.CharField(max_length=240)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    method = models.CharField(max_length=24, choices=Sale.METHOD_CHOICES)
    recorded_by = models.CharField(max_length=120)


class LedgerEntry(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    account = models.CharField(max_length=120)
    description = models.CharField(max_length=240)
    debit = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    credit = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    reference = models.CharField(max_length=120)


class Quotation(models.Model):
    STATUS_CHOICES = [
        ("Draft", "Draft"),
        ("Sent", "Sent"),
        ("Accepted", "Accepted"),
        ("Expired", "Expired"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    customer_name = models.CharField(max_length=160)
    total = models.DecimalField(max_digits=14, decimal_places=2)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Draft")
    valid_until = models.DateTimeField()
    prepared_by = models.CharField(max_length=120)


class QuotationItem(models.Model):
    quotation = models.ForeignKey(Quotation, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=180)
    qty = models.DecimalField(max_digits=14, decimal_places=3)
    price = models.DecimalField(max_digits=14, decimal_places=2)


class Order(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Processing", "Processing"),
        ("Dispatched", "Dispatched"),
        ("Delivered", "Delivered"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    customer_name = models.CharField(max_length=160)
    phone = models.CharField(max_length=30)
    address = models.CharField(max_length=240)
    total = models.DecimalField(max_digits=14, decimal_places=2)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Pending")
    payment = models.CharField(max_length=32)


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=180)
    qty = models.DecimalField(max_digits=14, decimal_places=3)
    price = models.DecimalField(max_digits=14, decimal_places=2)


class Ticket(models.Model):
    STATUS_CHOICES = [("Open", "Open"), ("In Progress", "In Progress"), ("Resolved", "Resolved")]
    PRIORITY_CHOICES = [("Low", "Low"), ("Medium", "Medium"), ("High", "High")]
    CHANNEL_CHOICES = [
        ("Phone", "Phone"),
        ("WhatsApp", "WhatsApp"),
        ("Email", "Email"),
        ("Walk-in", "Walk-in"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField()
    customer_name = models.CharField(max_length=160)
    subject = models.CharField(max_length=200)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Open")
    priority = models.CharField(max_length=12, choices=PRIORITY_CHOICES, default="Medium")
    channel = models.CharField(max_length=16, choices=CHANNEL_CHOICES, default="Phone")


class DeliveryNote(models.Model):
    STATUS_CHOICES = [
        ("Ready", "Ready"),
        ("In transit", "In transit"),
        ("Delivered", "Delivered"),
        ("Exception", "Exception"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    invoice = models.CharField(max_length=64)
    customer = models.CharField(max_length=160)
    site = models.CharField(max_length=240)
    county = models.CharField(max_length=80)
    branch = models.CharField(max_length=120)
    items = models.PositiveSmallIntegerField(default=0)
    weight_kg = models.DecimalField(max_digits=14, decimal_places=3)
    capacity_kg = models.DecimalField(max_digits=14, decimal_places=3)
    vehicle = models.CharField(max_length=32)
    driver = models.CharField(max_length=120)
    eta = models.CharField(max_length=16)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Ready")
    recipient = models.CharField(max_length=160, blank=True)
    recipient_phone = models.CharField(max_length=30, blank=True)
    signature_name = models.CharField(max_length=160, blank=True)
    updated_at = models.DateTimeField(auto_now=True)


class MpesaTransaction(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Success", "Success"),
        ("Failed", "Failed"),
        ("Cancelled", "Cancelled"),
    ]
    id = models.CharField(max_length=64, primary_key=True, default=new_id)
    date = models.DateTimeField(auto_now_add=True)
    phone = models.CharField(max_length=30)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    checkout_request_id = models.CharField(max_length=100, blank=True)
    merchant_request_id = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Pending")
    result_code = models.CharField(max_length=16, blank=True)
    result_desc = models.TextField(blank=True)
    mpesa_receipt_number = models.CharField(max_length=64, blank=True)
    transaction_date = models.DateTimeField(null=True, blank=True)
    callback_payload = models.TextField(blank=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.phone} — {self.amount} — {self.status}"
