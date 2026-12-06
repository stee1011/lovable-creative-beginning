from django.contrib import admin

from .models import (
    Branch,
    Category,
    Customer,
    DeliveryNote,
    Employee,
    Expense,
    InventoryMovement,
    LedgerEntry,
    Order,
    Product,
    PurchaseOrder,
    Quotation,
    Sale,
    Supplier,
    Ticket,
    UserProfile,
)

admin.site.register(
    [
        Branch,
        UserProfile,
        Category,
        Product,
        Customer,
        Supplier,
        Employee,
        Sale,
        InventoryMovement,
        PurchaseOrder,
        Expense,
        LedgerEntry,
        Quotation,
        Order,
        Ticket,
        DeliveryNote,
    ]
)
