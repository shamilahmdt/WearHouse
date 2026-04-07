from django.db import models
from django.utils import timezone
from django.db.models.signals import post_save, post_delete, pre_save
from django.dispatch import receiver
from users.models import User
from django.utils.crypto import get_random_string
from django.contrib.auth import get_user_model
from django.contrib.auth.models import User

User = get_user_model()


# ---------- Category ----------
class Category(models.Model):
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    )

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    icon = models.FileField(upload_to="category_icons/", blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')

    class Meta:
        db_table = 'Category_Table'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['-id']

    def __str__(self):
        return self.name

# ---------- Unit (Warehouse Units) ----------
class Unit(models.Model):
    name = models.CharField(max_length=50)
    warehouse = models.ForeignKey('Warehouse', on_delete=models.CASCADE, related_name='units', null=True, blank=True)

    class Meta:
        db_table = 'Unit_Table'
        verbose_name = 'Unit'
        verbose_name_plural = 'Units'
        ordering = ['id']

    def __str__(self):
        return f"{self.name} ({self.warehouse.name})" if self.warehouse else self.name

# ---------- Warehouse ----------
class Warehouse(models.Model):
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=255)
    num_units = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = 'Warehouse_Table'
        verbose_name = 'Warehouse'
        verbose_name_plural = 'Warehouses'
        ordering = ['-id']

    def __str__(self):
        return self.name

# ---------- Item ----------
class Item(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE)
    units = models.ManyToManyField(Unit, blank=True, related_name='items')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity_in_stock = models.PositiveIntegerField(default=0)
    manufacture_date = models.DateField()
    expiry_date = models.DateField(blank=True, null=True)

    class Meta:
        db_table = 'Item_Table'
        verbose_name = 'Item'
        verbose_name_plural = 'Items'
        ordering = ['name']

    def __str__(self):
        return self.name

    def is_expired(self):
        return self.expiry_date < timezone.now().date()

# ---------- Supplier ----------
class Supplier(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=15)
    address = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'Supplier_Table'
        verbose_name = 'Supplier'
        verbose_name_plural = 'Suppliers'
        ordering = ['-id']

    def __str__(self):
        return self.name

# ---------- PurchaseOrder ----------
class PurchaseOrder(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('approved', 'Approved'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    order_number = models.CharField(max_length=50, unique=True, blank=True, null=True)
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE)
    order_date = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-id']

    def __str__(self):
        return f"PO-{self.order_number} ({self.supplier.name})"

# Auto-generate order_number
@receiver(pre_save, sender=PurchaseOrder)
def set_order_number(sender, instance, **kwargs):
    if not instance.order_number:
        instance.order_number = f"PO-{get_random_string(6).upper()}"

class PurchaseOrderItem(models.Model):
    purchase_order = models.ForeignKey(PurchaseOrder, related_name="items", on_delete=models.CASCADE)
    item = models.ForeignKey(Item, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.item.name} ({self.quantity} {self.item.unit})"

# ---------- PurchaseBill ----------
class PurchaseBill(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Paid", "Paid"),
        ("Partially Paid", "Partially Paid"),
        ("Cancelled", "Cancelled"),
    ]

    bill_number = models.CharField(max_length=100, unique=True, blank=True, null=True)
    bill_date = models.DateField()
    due_date = models.DateField(blank=True, null=True)
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, blank=True)
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.SET_NULL, null=True, blank=True)

    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    amount_paid = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance_due = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        db_table = 'PurchaseBill_Table'
        verbose_name = 'Purchase Bill'
        verbose_name_plural = 'Purchase Bills'
        ordering = ['-id']

    def __str__(self):
        return f"Bill {self.bill_number} - {self.supplier.name}"

    def update_totals(self):
        items = self.items.all()
        self.subtotal = sum(i.quantity * i.unit_price for i in items)
        self.total_discount = sum(i.discount for i in items)
        self.total_tax = sum((i.quantity * i.unit_price - i.discount) * (i.tax_rate / 100) for i in items)
        self.grand_total = self.subtotal - self.total_discount + self.total_tax
        self.balance_due = self.grand_total - self.amount_paid
        super(PurchaseBill, self).save(update_fields=['subtotal','total_discount','total_tax','grand_total','balance_due'])

# Auto-generate bill_number
@receiver(pre_save, sender=PurchaseBill)
def set_bill_number(sender, instance, **kwargs):
    if not instance.bill_number:
        instance.bill_number = f"PB-{get_random_string(6).upper()}"

# ---------- PurchaseBillItem ----------
class PurchaseBillItem(models.Model):
    purchase_bill = models.ForeignKey(PurchaseBill, related_name="items", on_delete=models.CASCADE)
    item = models.ForeignKey(Item, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    total_price = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    def save(self, *args, **kwargs):
        subtotal = self.quantity * self.unit_price
        subtotal_after_discount = subtotal - self.discount
        tax_amount = subtotal_after_discount * (self.tax_rate / 100)
        self.total_price = subtotal_after_discount + tax_amount
        super(PurchaseBillItem, self).save(*args, **kwargs)



class StockMovement(models.Model):
    MOVEMENT_TYPES = (
        ("IN", "Inbound"),
        ("OUT", "Outbound"),
        ("ADJ", "Adjustment"),
    )

    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name="stock_movements")
    movement_type = models.CharField(max_length=10, choices=MOVEMENT_TYPES)
    quantity = models.IntegerField(default=0)  # positive for IN, negative for OUT
    reason = models.CharField(max_length=255, blank=True, null=True)
    reference_id = models.PositiveIntegerField(null=True, blank=True)  # PurchaseBill or SalesBill ID
    reference_type = models.CharField(max_length=20, blank=True, null=True)  # "PurchaseBill" or "SalesBill"
    date = models.DateTimeField(auto_now_add=True)
    note = models.TextField(blank=True, null=True)

    class Meta:
        db_table = "StockMovement_Table"
        verbose_name = "Stock Movement"
        verbose_name_plural = "Stock Movements"
        ordering = ["-date"]

    def __str__(self):
        return f"{self.item.name} ({self.movement_type}) - {self.quantity}"



# ---------- Customer ----------
class Customer_Address(models.Model):
    name = models.CharField(max_length=100, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    phone = models.CharField(max_length=15, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        db_table = 'Customer_Address_Table'
        verbose_name = 'Customer'
        verbose_name_plural = 'Customers'
        ordering = ['-id']

    def __str__(self):
        return self.name



class SalesBill(models.Model):
    customer = models.ForeignKey('Customer_Address', on_delete=models.CASCADE)
    bill_number = models.CharField(max_length=100, unique=True, blank=True, null=True)
    date = models.DateTimeField(auto_now_add=True)
    is_delivered = models.BooleanField(default=False)
    payment_method = models.CharField(
        max_length=20,
        choices=[('CASH', 'Cash'), ('CARD', 'Card'), ('ONLINE', 'Online')],
        null=True,
        blank=True
    )
    tax = models.DecimalField(max_digits=5, decimal_places=2, default=0)           # percentage
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0)      # percentage

    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    amount_with_tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        db_table = 'SalesOrder_Table'
        verbose_name = 'Sales Order'
        verbose_name_plural = 'Sales Orders'
        ordering = ['-id']

    def __str__(self):
        return f"SO#{self.id} - {self.customer.name}"

    def calculate_totals(self):
        """Calculate subtotal, tax, discount, and total."""
        items = self.items.all()
        # Item-level total already includes item tax and discount
        item_total_sum = sum(i.total_price or 0 for i in items)

        tax_percent = self.tax or 0
        discount_percent = self.discount or 0

        self.discount_amount = (item_total_sum * discount_percent) / 100
        self.tax_amount = ((item_total_sum - self.discount_amount) * tax_percent) / 100
        self.amount_with_tax = item_total_sum - self.discount_amount + self.tax_amount
        self.total = self.amount_with_tax

    def save(self, *args, **kwargs):
        """Automatically calculate totals before saving."""
        super().save(*args, **kwargs)  # first save to get ID if new
        self.calculate_totals()
        super().save(update_fields=['discount_amount', 'tax_amount', 'amount_with_tax', 'total'])


class SalesOrderItem(models.Model):
    bill = models.ForeignKey(SalesBill, related_name="items", on_delete=models.CASCADE)
    item = models.ForeignKey(Item, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0) # percentage
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0) # percentage
    total_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        db_table = 'SalesOrderItem_Table'
        verbose_name = 'Sales Order Item'
        verbose_name_plural = 'Sales Order Items'
        ordering = ['-id']

    def save(self, *args, **kwargs):
        subtotal = self.quantity * self.unit_price
        discount_amount = (subtotal * self.discount) / 100
        tax_amount = ((subtotal - discount_amount) * self.tax_rate) / 100
        self.total_price = subtotal - discount_amount + tax_amount
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.item.name} x {self.quantity}"



# ---------- InventoryAdjustment ----------
class InventoryAdjustment(models.Model):
    item = models.ForeignKey(Item, on_delete=models.CASCADE)
    adjusted_by = models.CharField(max_length=100)
    quantity_change = models.IntegerField()
    reason = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'InventoryAdjustment_Table'
        verbose_name = 'Inventory Adjustment'
        verbose_name_plural = 'Inventory Adjustments'
        ordering = ['-id']


