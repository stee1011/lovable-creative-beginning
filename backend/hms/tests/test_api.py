from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from hms.models import (
    Category,
    DeliveryNote,
    Product,
    PurchaseOrder,
    PurchaseOrderItem,
    Supplier,
    UserProfile,
)


class HmsApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="owner",
            email="owner@example.test",
            password="test-password",
            first_name="Test Owner",
        )
        UserProfile.objects.create(
            user=self.user,
            public_id="test-owner",
            role="owner",
            branch="Nairobi HQ",
            avatar="TO",
        )
        self.category = Category.objects.create(
            id="category-1",
            name="Tools",
            slug="tools",
            image_key="hand",
            blurb="Tools",
        )
        self.product = Product.objects.create(
            id="product-1",
            sku="SKU-1",
            name="Hammer",
            brand="Test",
            category=self.category,
            price=100,
            cost=60,
            stock=5,
            reorder_level=1,
            unit="pc",
            image_key="hand",
        )
        self.client = APIClient()

    def test_login_and_bootstrap_return_authenticated_database_data(self):
        login = self.client.post(
            "/api/v1/auth/login",
            {"email": "owner@example.test", "password": "test-password"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['token']}")

        response = self.client.get("/api/v1/bootstrap")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["id"], "test-owner")
        self.assertEqual(response.data["products"][0]["id"], self.product.id)
        self.assertEqual(response.data["categories"][0]["id"], self.category.id)

    def test_public_catalog_is_available_without_exposing_product_cost(self):
        response = self.client.get("/api/v1/catalog")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["products"][0]["id"], self.product.id)
        self.assertEqual(response.data["categories"][0]["id"], self.category.id)
        self.assertNotIn("cost", response.data["products"][0])
        self.assertNotIn("reorderLevel", response.data["products"][0])

    def test_sale_decrements_stock_and_rejects_overselling(self):
        self.client.force_authenticate(self.user)
        sale = {
            "id": "sale-1",
            "date": timezone.now().isoformat(),
            "customerName": "Walk-in Customer",
            "items": [{"productId": self.product.id, "name": self.product.name, "qty": 2, "price": 100}],
            "subtotal": 200,
            "discount": 0,
            "vat": 34,
            "total": 234,
            "method": "Cash",
            "cashier": "Test Owner",
            "branch": "Nairobi HQ",
        }

        response = self.client.post("/api/v1/sales", sale, format="json")

        self.assertEqual(response.status_code, 201, response.data)
        self.product.refresh_from_db()
        self.assertEqual(float(self.product.stock), 3)

        sale["id"] = "sale-2"
        sale["items"][0]["qty"] = 4
        response = self.client.post("/api/v1/sales", sale, format="json")

        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(float(self.product.stock), 3)

    def test_client_generated_customer_and_supplier_ids_are_preserved(self):
        self.client.force_authenticate(self.user)

        customer = self.client.post(
            "/api/v1/customers",
            {
                "id": "CUS-local",
                "name": "Local Customer",
                "phone": "0712345678",
                "email": "",
                "type": "Retail",
                "county": "Nairobi",
            },
            format="json",
        )
        supplier = self.client.post(
            "/api/v1/suppliers",
            {
                "id": "SUP-local",
                "name": "Local Supplier",
                "contact": "Contact",
                "phone": "0700000000",
                "email": "",
                "category": "Tools",
                "leadDays": 2,
            },
            format="json",
        )
        employee = self.client.post(
            "/api/v1/employees",
            {
                "id": "EMP-local",
                "name": "Local Employee",
                "title": "Cashier",
                "department": "Sales",
                "phone": "0700000000",
                "email": "",
                "salary": 50000,
                "status": "Active",
                "branch": "Nairobi HQ",
            },
            format="json",
        )

        self.assertEqual(customer.status_code, 201, customer.data)
        self.assertEqual(customer.data["data"]["id"], "CUS-local")
        self.assertEqual(supplier.status_code, 201, supplier.data)
        self.assertEqual(supplier.data["data"]["id"], "SUP-local")
        self.assertEqual(employee.status_code, 201, employee.data)
        self.assertEqual(employee.data["data"]["id"], "EMP-local")

    def test_purchase_receipt_and_delivery_proof_are_persisted(self):
        self.client.force_authenticate(self.user)
        supplier = Supplier.objects.create(
            id="supplier-1",
            name="Test Supplier",
            contact="Supplier Contact",
            phone="0700000000",
            category="Tools",
        )
        order = PurchaseOrder.objects.create(
            id="po-1",
            date=timezone.now(),
            supplier=supplier,
            supplier_name=supplier.name,
            total=200,
            expected=timezone.now(),
        )
        PurchaseOrderItem.objects.create(
            purchase_order=order,
            product=self.product,
            product_name=self.product.name,
            qty=2,
            price=100,
        )
        delivery = DeliveryNote.objects.create(
            id="delivery-1",
            invoice="invoice-1",
            customer="Test Customer",
            site="Test Site",
            county="Nairobi",
            branch="Nairobi HQ",
            items=1,
            weight_kg=10,
            capacity_kg=100,
            vehicle="KAA 123A",
            driver="Test Driver",
            eta="10:30",
        )

        received = self.client.post("/api/v1/purchase-orders/po-1/receive", {}, format="json")
        self.assertEqual(received.status_code, 200, received.data)
        self.product.refresh_from_db()
        self.assertEqual(float(self.product.stock), 7)
        order.refresh_from_db()
        self.assertEqual(order.status, "Received")

        proof = self.client.post(
            f"/api/v1/delivery-notes/{delivery.id}/pod",
            {
                "recipient": "Test Recipient",
                "recipientPhone": "0712345678",
                "signatureName": "Test Recipient",
            },
            format="json",
        )
        self.assertEqual(proof.status_code, 200, proof.data)
        delivery.refresh_from_db()
        self.assertEqual(delivery.status, "Delivered")
        self.assertEqual(delivery.recipient_phone, "0712345678")

    def test_over_capacity_delivery_cannot_be_dispatched(self):
        self.client.force_authenticate(self.user)
        delivery = DeliveryNote.objects.create(
            id="over-capacity",
            invoice="invoice-2",
            customer="Test Customer",
            site="Test Site",
            county="Nairobi",
            branch="Nairobi HQ",
            items=1,
            weight_kg=200,
            capacity_kg=100,
            vehicle="KAA 123A",
            driver="Test Driver",
            eta="10:30",
        )

        response = self.client.patch(
            f"/api/v1/delivery-notes/{delivery.id}",
            {"status": "In transit"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        delivery.refresh_from_db()
        self.assertEqual(delivery.status, "Ready")
