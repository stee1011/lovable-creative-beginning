import random
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from hms.models import (
    Branch,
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

PASSWORD = "DemoPass!234"
CATEGORIES = [
    ("cat-power", "Power Tools", "power-tools", "power", "Drills, grinders & saws"),
    ("cat-hand", "Hand Tools", "hand-tools", "hand", "Hammers, spanners & more"),
    ("cat-building", "Building Materials", "building", "building", "Cement, steel & blocks"),
    ("cat-plumbing", "Plumbing", "plumbing", "plumbing", "Pipes, taps & fittings"),
    ("cat-electrical", "Electrical", "electrical", "electrical", "Cables, sockets & breakers"),
    ("cat-paint", "Paint & Finishes", "paint", "paint", "Emulsions, gloss & brushes"),
    ("cat-roofing", "Roofing", "roofing", "roofing", "Iron sheets & gutters"),
    ("cat-fasteners", "Fasteners", "fasteners", "fasteners", "Nails, screws & bolts"),
]
PRODUCTS = [
    ("NYD-POW-1001", "Cordless Drill 18V Kit", "Makita", "cat-power", 18500, 13200, 24, 8, "pc", "power", 4.8, True),
    ("NYD-POW-1002", "Angle Grinder 115mm 850W", "Bosch", "cat-power", 9800, 6900, 31, 10, "pc", "power", 4.7, True),
    ("NYD-POW-1003", "Circular Saw 185mm", "DeWalt", "cat-power", 21400, 15800, 9, 5, "pc", "power", 4.6, False),
    ("NYD-HAN-1005", "Claw Hammer 16oz Fibreglass", "Stanley", "cat-hand", 1250, 780, 120, 30, "pc", "hand", 4.7, True),
    ("NYD-HAN-1006", "Combination Spanner Set 12pc", "Tolsen", "cat-hand", 3400, 2200, 45, 15, "set", "hand", 4.5, False),
    ("NYD-BUI-1009", "Portland Cement 50kg", "Bamburi", "cat-building", 780, 640, 640, 200, "bag", "building", 4.8, True),
    ("NYD-BUI-1010", "Deformed Steel Bar Y12 (12m)", "Devki", "cat-building", 1150, 960, 410, 150, "length", "building", 4.7, False),
    ("NYD-BUI-1012", "Ballast 20mm (per tonne)", "Mlolongo Aggregates", "cat-building", 2800, 2100, 38, 20, "tonne", "building", 4.3, False),
    ("NYD-PLU-1013", "PPR Pipe 25mm x 4m", "Kenpipe", "cat-plumbing", 480, 310, 260, 80, "length", "plumbing", 4.6, False),
    ("NYD-PLU-1014", 'Brass Bib Tap 1/2"', "Pegler", "cat-plumbing", 890, 520, 75, 25, "pc", "plumbing", 4.5, True),
    ("NYD-ELE-1017", "Copper Cable 2.5mm 100m", "East African Cables", "cat-electrical", 8900, 6800, 22, 10, "roll", "electrical", 4.7, True),
    ("NYD-ELE-1018", "Double Socket 13A", "MK", "cat-electrical", 520, 340, 144, 40, "pc", "electrical", 4.6, False),
    ("NYD-PAI-1021", "Silk Vinyl Emulsion 20L", "Crown Paints", "cat-paint", 9200, 6900, 33, 12, "tin", "paint", 4.8, True),
    ("NYD-PAI-1022", "Gloss Paint 4L", "Crown Paints", "cat-paint", 2800, 1950, 27, 10, "tin", "paint", 4.5, False),
    ("NYD-ROO-1025", "Box Profile Sheet G28 3m Maroon", "Mabati Rolling Mills", "cat-roofing", 1450, 1050, 380, 100, "sheet", "roofing", 4.8, True),
    ("NYD-ROO-1026", "Ridge Cap 2m", "Mabati Rolling Mills", "cat-roofing", 850, 580, 68, 20, "pc", "roofing", 4.4, False),
    ("NYD-FAS-1029", "Common Nails 3 inch (1kg)", "Tononoka Steel", "cat-fasteners", 320, 220, 92, 30, "kg", "fasteners", 4.4, False),
    ("NYD-FAS-1030", "Single Nail", "Generic", "cat-fasteners", 1, 0.5, 1000, 100, "pc", "fasteners", 4.5, True),
]
CUSTOMERS = [
    ("cus-001", "Mwangi Builders Ltd", "Contractor", "Nairobi", "0712345678", "accounts@mwangi-builders.co.ke", 145000, 2840000),
    ("cus-002", "Jane Achieng", "Retail", "Kisumu", "0723456789", "jane.achieng@example.co.ke", 0, 48200),
    ("cus-003", "Rift Valley Construction", "Contractor", "Nakuru", "0734567890", "accounts@riftvalley.co.ke", 312000, 5120000),
    ("cus-004", "Samuel Kiptoo", "Retail", "Eldoret", "0745678901", "samuel.kiptoo@example.co.ke", 0, 22600),
    ("cus-005", "Coast Hardware Traders", "Wholesale", "Mombasa", "0756789012", "orders@coasthardware.co.ke", 88000, 3960000),
    ("cus-006", "Lucy Wairimu", "Retail", "Kiambu", "0767890123", "lucy.wairimu@example.co.ke", 0, 15400),
    ("cus-007", "Thika Road Developers", "Contractor", "Kiambu", "0778901234", "finance@thikaroad.co.ke", 54000, 1890000),
    ("cus-008", "Omondi & Sons Plumbing", "Contractor", "Nairobi", "0789012345", "info@omondiplumbing.co.ke", 0, 760000),
    ("cus-009", "Nyeri Farm Supplies", "Wholesale", "Nyeri", "0701122334", "orders@nyerifarm.co.ke", 41000, 1240000),
    ("cus-010", "Ahmed Abdi", "Retail", "Garissa", "0711223344", "ahmed.abdi@example.co.ke", 0, 9800),
    ("cus-011", "Kilimani Interiors", "Contractor", "Nairobi", "0722334455", "accounts@kilimaniinteriors.co.ke", 27500, 640000),
    ("cus-012", "Machakos Self-Builders Group", "Retail", "Machakos", "0733445566", "contact@machakosbuilders.co.ke", 0, 118000),
]
SUPPLIERS = [
    ("Bamburi Cement PLC", "Joseph Kariuki", "Building Materials", "0711000101", "orders@bamburicement.co.ke", 420000, 4.8, 3),
    ("Devki Steel Mills", "Ravi Patel", "Building Materials", "0711000102", "sales@devkigroup.co.ke", 0, 4.6, 5),
    ("Mabati Rolling Mills", "Ann Chebet", "Roofing", "0711000103", "orders@mabati.com", 186000, 4.7, 4),
    ("Crown Paints Kenya", "Michael Ngugi", "Paint & Finishes", "0711000104", "sales@crownpaints.co.ke", 92000, 4.5, 2),
    ("East African Cables", "Esther Moraa", "Electrical", "0711000105", "orders@eacables.com", 0, 4.4, 6),
    ("Kenpipe Industries", "Daniel Wekesa", "Plumbing", "0711000106", "sales@kenpipe.co.ke", 64000, 4.3, 4),
    ("Tool Masters Importers", "Li Wei", "Power & Hand Tools", "0711000107", "orders@toolmasters.co.ke", 238000, 4.2, 14),
    ("Tononoka Steel", "Fatuma Said", "Fasteners", "0711000108", "sales@tononokasteel.com", 15000, 4.5, 3),
]
USERS = [
    ("u1", "Wanjiru Kamau", "owner@nyundo.demo", "owner", "All branches", "WK"),
    ("u2", "Brian Otieno", "admin@nyundo.demo", "admin", "Nairobi HQ", "BO"),
    ("u3", "Grace Mutua", "accounts@nyundo.demo", "accountant", "Nairobi HQ", "GM"),
    ("u4", "Kevin Mwangi", "cashier@nyundo.demo", "cashier", "Nairobi HQ", "KM"),
    ("u5", "Hassan Ali", "store@nyundo.demo", "storekeeper", "Nairobi HQ", "HA"),
    ("u6", "Faith Njeri", "procurement@nyundo.demo", "procurement", "Nairobi HQ", "FN"),
    ("u7", "Mercy Wambui", "hr@nyundo.demo", "hr", "Nairobi HQ", "MW"),
    ("u8", "Dennis Kiprop", "sales@nyundo.demo", "sales", "Nakuru", "DK"),
    ("u9", "Peter Ochieng", "branch@nyundo.demo", "branch_manager", "Thika", "PO"),
    ("u10", "Aisha Mohamed", "support@nyundo.demo", "support", "Nairobi HQ", "AM"),
    ("u11", "Esther Akinyi", "dispatch@nyundo.demo", "dispatcher", "Nairobi HQ", "EA"),
    ("u12", "Collins Barasa", "driver@nyundo.demo", "driver", "Nakuru", "CB"),
]


class Command(BaseCommand):
    help = "Load realistic local Nyundo starter records into SQLite."

    def handle(self, *args, **options):
        branches = [
            ("branch-nairobi", "Nairobi HQ", "Nairobi"),
            ("branch-thika", "Thika", "Kiambu"),
            ("branch-nakuru", "Nakuru", "Nakuru"),
        ]
        for branch_id, name, county in branches:
            Branch.objects.get_or_create(id=branch_id, defaults={"name": name, "county": county})

        categories = {}
        for category_id, name, slug, image_key, blurb in CATEGORIES:
            category, _ = Category.objects.get_or_create(
                id=category_id,
                defaults={"name": name, "slug": slug, "image_key": image_key, "blurb": blurb},
            )
            categories[category_id] = category

        products = []
        for row in PRODUCTS:
            sku, name, brand, category_id, price, cost, stock, reorder, unit, image_key, rating, featured = row
            product, _ = Product.objects.get_or_create(
                sku=sku,
                defaults={
                    "name": name,
                    "brand": brand,
                    "category": categories[category_id],
                    "price": Decimal(price),
                    "cost": Decimal(cost),
                    "stock": Decimal(stock),
                    "reorder_level": Decimal(reorder),
                    "unit": unit,
                    "image_key": image_key,
                    "rating": Decimal(str(rating)),
                    "description": f"{brand} {name}",
                    "featured": featured,
                },
            )
            products.append(product)

        customers = []
        for customer_id, name, customer_type, county, phone, email, balance, spent in CUSTOMERS:
            customer, _ = Customer.objects.get_or_create(
                id=customer_id,
                defaults={
                    "name": name,
                    "type": customer_type,
                    "county": county,
                    "phone": phone,
                    "email": email,
                    "balance": Decimal(balance),
                    "total_spent": Decimal(spent),
                    "credit_limit": Decimal(max(balance * 1.5, 250000)),
                    "joined": timezone.now() - timedelta(days=365),
                },
            )
            customers.append(customer)

        suppliers = []
        for name, contact, category, phone, email, balance, rating, lead_days in SUPPLIERS:
            supplier, _ = Supplier.objects.get_or_create(
                name=name,
                defaults={
                    "contact": contact,
                    "category": category,
                    "phone": phone,
                    "email": email,
                    "balance": Decimal(balance),
                    "rating": Decimal(str(rating)),
                    "lead_days": lead_days,
                },
            )
            suppliers.append(supplier)

        for account_id, name, email, role, branch, avatar in USERS:
            username = email.split("@")[0]
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": email,
                    "first_name": name.split(" ")[0],
                    "last_name": " ".join(name.split(" ")[1:]),
                    "is_active": True,
                },
            )
            if created:
                user.set_password(PASSWORD)
                user.save(update_fields=["password"])
            UserProfile.objects.get_or_create(
                user=user,
                defaults={
                    "public_id": account_id,
                    "role": role,
                    "branch": branch,
                    "avatar": avatar,
                },
            )

        for i, (name, title, department, salary, status_value, branch_name) in enumerate(
            [
                ("Brian Otieno", "Systems Administrator", "Administration", 145000, "Active", "Nairobi HQ"),
                ("Grace Mutua", "Senior Accountant", "Finance", 168000, "Active", "Nairobi HQ"),
                ("Kevin Mwangi", "Cashier", "Sales", 48000, "Active", "Nairobi HQ"),
                ("Hassan Ali", "Storekeeper", "Warehouse", 56000, "Active", "Nairobi HQ"),
                ("Faith Njeri", "Procurement Officer", "Procurement", 112000, "Active", "Nairobi HQ"),
                ("Mercy Wambui", "HR Manager", "Human Resources", 138000, "Active", "Nairobi HQ"),
                ("Dennis Kiprop", "Sales Representative", "Sales", 72000, "Active", "Nakuru"),
                ("Peter Ochieng", "Branch Manager", "Operations", 155000, "Active", "Thika"),
                ("Aisha Mohamed", "Customer Support Lead", "Customer Service", 64000, "On Leave", "Nairobi HQ"),
                ("John Mutiso", "Cashier", "Sales", 46000, "Probation", "Thika"),
            ],
            start=1,
        ):
            Employee.objects.get_or_create(
                id=f"emp-{i:03}",
                defaults={
                    "name": name,
                    "title": title,
                    "department": department,
                    "salary": Decimal(salary),
                    "status": status_value,
                    "branch": branch_name,
                    "phone": f"07{20000000 + i * 3713917}"[-10:],
                    "email": f"{name.lower().replace(' ', '.')}@nyundo.demo",
                    "joined": timezone.now() - timedelta(days=1000 + i * 30),
                },
            )

        self.seed_transactions(products, customers, suppliers)
        self.stdout.write(self.style.SUCCESS(f"Seeded Nyundo local database. Demo password: {PASSWORD}"))

    def seed_transactions(self, products, customers, suppliers):
        rng = random.Random(42)
        now = timezone.now()
        branches = ["Nairobi HQ", "Nairobi HQ", "Thika", "Nakuru"]
        methods = ["M-Pesa", "M-Pesa", "Cash", "Cash", "Card", "Credit"]

        for i in range(40):
            sale_id = f"RCP-{24000 + i}"
            if Sale.objects.filter(pk=sale_id).exists():
                continue
            product = rng.choice(products)
            qty = Decimal(rng.randint(1, 8))
            total = product.price * qty
            vat = (total - total / Decimal("1.16")).quantize(Decimal("0.01"))
            customer = rng.choice(customers) if i % 3 else None
            method = rng.choice(methods)
            sale = Sale.objects.create(
                id=sale_id,
                date=now - timedelta(days=i % 60, hours=i % 8),
                customer=customer,
                customer_name=customer.name if customer else "Walk-in Customer",
                subtotal=total - vat,
                discount=0,
                vat=vat,
                total=total,
                method=method,
                cashier=rng.choice(["Kevin Mwangi", "John Mutiso", "Ruth Jeptoo"]),
                branch=rng.choice(branches),
                status="CREDIT" if method == "Credit" else "PAID",
            )
            SaleItem.objects.create(
                sale=sale,
                product=product,
                product_name=product.name,
                qty=qty,
                price=product.price,
            )
            LedgerEntry.objects.get_or_create(
                id=f"JE-S-{24000 + i}",
                defaults={
                    "date": sale.date,
                    "account": "Accounts Receivable" if method == "Credit" else "Sales Clearing",
                    "description": f"Sale {sale.id}",
                    "debit": total,
                    "credit": 0,
                    "reference": sale.id,
                },
            )

        for i, supplier in enumerate(suppliers[:7]):
            po_id = f"PO-{3100 + i}"
            if PurchaseOrder.objects.filter(pk=po_id).exists():
                continue
            product = products[(i + 5) % len(products)]
            qty = Decimal(20 + i * 5)
            price = (product.price * Decimal("0.75")).quantize(Decimal("0.01"))
            order = PurchaseOrder.objects.create(
                id=po_id,
                date=now - timedelta(days=i * 4 + 1),
                supplier=supplier,
                supplier_name=supplier.name,
                total=qty * price,
                status=["Received", "Received", "Ordered", "Ordered", "Draft", "Received", "Ordered"][i],
                expected=now + timedelta(days=supplier.lead_days),
            )
            PurchaseOrderItem.objects.create(
                purchase_order=order,
                product=product,
                product_name=product.name,
                qty=qty,
                price=price,
            )

        for i, category in enumerate(
            [
                ("Rent", "Nairobi HQ showroom rent", 280000),
                ("Utilities", "KPLC electricity bill", 46500),
                ("Utilities", "Nairobi Water bill", 8200),
                ("Transport", "Fuel – delivery lorry KDA 412X", 32000),
                ("Salaries", "Casual loaders weekly wages", 54000),
                ("Marketing", "Radio advert – Kameme FM", 75000),
                ("Maintenance", "Forklift servicing", 28500),
                ("Office", "Stationery & receipt rolls", 9600),
            ],
            start=1,
        ):
            category_name, description, amount = category
            expense_id = f"EXP-{510 + i}"
            expense, created = Expense.objects.get_or_create(
                id=expense_id,
                defaults={
                    "date": now - timedelta(days=i * 3 + 1),
                    "category": category_name,
                    "description": description,
                    "amount": Decimal(amount),
                    "method": "M-Pesa" if i % 2 else "Card",
                    "recorded_by": "Grace Mutua",
                },
            )
            if created:
                LedgerEntry.objects.create(
                    id=f"JE-E-{510 + i}",
                    date=expense.date,
                    account=f"{category_name} Expense",
                    description=description,
                    debit=expense.amount,
                    credit=0,
                    reference=expense.id,
                )

        for i, customer in enumerate([c for c in customers if c.type != "Retail"][:7]):
            quote_id = f"QT-{1500 + i}"
            if Quotation.objects.filter(pk=quote_id).exists():
                continue
            product = products[(i + 2) % len(products)]
            qty = Decimal(4 + i)
            quote = Quotation.objects.create(
                id=quote_id,
                date=now - timedelta(days=i + 1),
                customer_name=customer.name,
                total=qty * product.price,
                status=["Sent", "Accepted", "Draft", "Expired", "Sent", "Accepted", "Sent"][i],
                valid_until=now + timedelta(days=14),
                prepared_by="Dennis Kiprop",
            )
            QuotationItem.objects.create(
                quotation=quote,
                product=product,
                product_name=product.name,
                qty=qty,
                price=product.price,
            )

        for i, customer in enumerate(customers[:8]):
            order_id = f"ORD-{8000 + i}"
            if Order.objects.filter(pk=order_id).exists():
                continue
            product = products[(i + 3) % len(products)]
            qty = Decimal(i + 1)
            order = Order.objects.create(
                id=order_id,
                date=now - timedelta(days=i + 1),
                customer_name=customer.name,
                phone=customer.phone,
                address=f"{customer.county} County delivery site",
                total=product.price * qty,
                status=["Pending", "Processing", "Dispatched", "Delivered"][i % 4],
                payment="M-Pesa" if i % 2 == 0 else "Pay on Delivery",
            )
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                qty=qty,
                price=product.price,
            )

        for i, (subject, priority, channel) in enumerate(
            [
                ("Confirm delivery time for cement order", "Medium", "Phone"),
                ("Invoice copy needed for project records", "Low", "Email"),
                ("Short delivery reported at site", "High", "WhatsApp"),
                ("Request contractor price list", "Medium", "Walk-in"),
                ("Paint colour exchange request", "Low", "Phone"),
                ("M-Pesa payment allocation query", "High", "WhatsApp"),
            ],
            start=1,
        ):
            Ticket.objects.get_or_create(
                id=f"TCK-{410 + i}",
                defaults={
                    "date": now - timedelta(hours=i * 4),
                    "customer_name": customers[i % len(customers)].name,
                    "subject": subject,
                    "message": "Follow up with the customer and record the resolution.",
                    "status": ["Open", "In Progress", "Resolved"][i % 3],
                    "priority": priority,
                    "channel": channel,
                },
            )

        for note_id, invoice, customer, site, county, branch, item_count, weight, capacity, vehicle, driver, eta, state in [
            ("DN-2026-0148", "INV-2026-0921", "Mwangi Builders Ltd", "Ruiru bypass site", "Kiambu", "Nairobi HQ", 8, 1850, 3500, "KBZ 319A", "Collins Barasa", "10:30", "Ready"),
            ("DN-2026-0147", "INV-2026-0918", "Thika Road Developers", "Kamakis phase 2", "Kiambu", "Nairobi HQ", 12, 2900, 3500, "KBZ 319A", "Collins Barasa", "11:15", "In transit"),
            ("DN-2026-0146", "INV-2026-0912", "Rift Valley Construction", "Section 58, Nakuru", "Nakuru", "Nakuru", 5, 980, 1800, "KDG 802B", "Collins Barasa", "09:45", "Delivered"),
            ("DN-2026-0145", "INV-2026-0907", "Coast Hardware Traders", "Mombasa Road yard", "Mombasa", "Nairobi HQ", 3, 4200, 3500, "KBZ 319A", "Unassigned", "12:00", "Exception"),
        ]:
            DeliveryNote.objects.get_or_create(
                id=note_id,
                defaults={
                    "invoice": invoice,
                    "customer": customer,
                    "site": site,
                    "county": county,
                    "branch": branch,
                    "items": item_count,
                    "weight_kg": Decimal(weight),
                    "capacity_kg": Decimal(capacity),
                    "vehicle": vehicle,
                    "driver": driver,
                    "eta": eta,
                    "status": state,
                    "recipient": "Samuel Kiptoo" if state == "Delivered" else "",
                },
            )

        for i, product in enumerate(products[:12]):
            InventoryMovement.objects.get_or_create(
                id=f"MV-{8800 + i}",
                defaults={
                    "date": now - timedelta(days=i),
                    "product": product,
                    "product_name": product.name,
                    "type": "IN" if i % 2 == 0 else "OUT",
                    "qty": Decimal(i + 2),
                    "reference": f"PO-{3100 + i % 7}" if i % 2 == 0 else f"RCP-{24000 + i}",
                    "by": "Hassan Ali" if i % 2 == 0 else "Kevin Mwangi",
                    "branch": "Nairobi HQ",
                },
            )
