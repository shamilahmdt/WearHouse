from rest_framework import serializers
from rest_framework.serializers import ModelSerializer 

from company.models import *
from users.models import User

class CategorySerializer(serializers.ModelSerializer):
    items_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = '__all__' 

class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = ['id', 'name', 'warehouse']


class WarehouseUnitSerializer(serializers.ModelSerializer):
    """Lightweight serializer for units nested inside warehouse response"""
    class Meta:
        model = Unit
        fields = ['id', 'name']


class WarehouseSerializer(serializers.ModelSerializer):
    units = WarehouseUnitSerializer(many=True, read_only=True)

    class Meta:
        model = Warehouse
        fields = ['id', 'name', 'location', 'num_units', 'units']


class ItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    warehouse_name = serializers.CharField(source='warehouse.name', read_only=True)
    unit_names = serializers.SerializerMethodField()
    units = serializers.PrimaryKeyRelatedField(many=True, queryset=Unit.objects.all(), required=False)

    class Meta:
        model = Item
        fields = '__all__'
        extra_fields = ['category_name', 'warehouse_name', 'unit_names']
        extra_kwargs = {
            'expiry_date': {'required': False, 'allow_null': True},
        }

    def get_unit_names(self, obj):
        return [u.name for u in obj.units.all()]

    def create(self, validated_data):
        units_data = validated_data.pop('units', [])
        item = Item.objects.create(**validated_data)
        item.units.set(units_data)
        return item

    def update(self, instance, validated_data):
        units_data = validated_data.pop('units', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if units_data is not None:
            instance.units.set(units_data)
        return instance

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'


class PurchaseOrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.ReadOnlyField(source="item.name")

    class Meta:
        model = PurchaseOrderItem
        fields = ["id", "item", "item_name", "quantity", "unit_price"]

class PurchaseOrderSerializer(serializers.ModelSerializer):
    items = PurchaseOrderItemSerializer(many=True)
    supplier_name = serializers.ReadOnlyField(source="supplier.name")

    class Meta:
        model = PurchaseOrder
        fields = ["id", "order_number", "supplier", "supplier_name", "order_date", "status", "items"]

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        po = PurchaseOrder.objects.create(**validated_data)
        for item_data in items_data:
            PurchaseOrderItem.objects.create(purchase_order=po, **item_data)
        return po

    def update(self, instance, validated_data):
        instance.status = validated_data.get("status", instance.status)
        instance.save()
        return instance


class PurchaseBillItemSerializer(serializers.ModelSerializer):
    item_name = serializers.ReadOnlyField(source="item.name")
    class Meta:
        model = PurchaseBillItem
        fields = ["id", "item","item_name", "quantity", "unit_price", "discount", "tax_rate", "total_price"]


class PurchaseBillSerializer(serializers.ModelSerializer):
    items = PurchaseBillItemSerializer(many=True)
    supplier_name = serializers.ReadOnlyField(source="supplier.name")
    warehouse_name = serializers.ReadOnlyField(source="warehouse.name")

    class Meta:
        model = PurchaseBill
        fields = [
            "id",
            "bill_number",
            "supplier",          # ✅ Added
            "supplier_name",
            "purchase_order",
            "bill_date",
            "due_date",
            "warehouse",         # ✅ Added
            "warehouse_name",
            "status",
            "notes",
            "subtotal",
            "total_discount",
            "total_tax",
            "grand_total",
            "amount_paid",
            "balance_due",
            "items",
        ]
        read_only_fields = [
            "subtotal", "total_discount", "total_tax",
            "grand_total", "amount_paid", "balance_due"
        ]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        request = self.context.get("request")
        purchase_bill = PurchaseBill.objects.create(
            created_by=request.user if request else None,
            **validated_data
        )

        subtotal = total_discount = total_tax = 0

        for item_data in items_data:
            item_obj = item_data["item"]
            if isinstance(item_obj, int):
                item_obj = Item.objects.get(id=item_obj)

            quantity = item_data.get("quantity", 0)
            unit_price = item_data.get("unit_price", 0)
            discount = item_data.get("discount", 0)
            tax_rate = item_data.get("tax_rate", 0)

            total_price = (quantity * unit_price - discount)
            total_price += total_price * (tax_rate / 100)

            PurchaseBillItem.objects.create(
                purchase_bill=purchase_bill,
                item=item_obj,
                quantity=quantity,
                unit_price=unit_price,
                discount=discount,
                tax_rate=tax_rate,
                total_price=total_price,
            )

            subtotal += quantity * unit_price
            total_discount += discount
            total_tax += (quantity * unit_price - discount) * (tax_rate / 100)

        purchase_bill.subtotal = subtotal
        purchase_bill.total_discount = total_discount
        purchase_bill.total_tax = total_tax
        purchase_bill.grand_total = subtotal - total_discount + total_tax
        purchase_bill.balance_due = purchase_bill.grand_total - purchase_bill.amount_paid
        purchase_bill.save()

        return purchase_bill

    def update(self, instance, validated_data):
        items_data = validated_data.pop("items", None)
        
        # Update top-level fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        if items_data is not None:
            # Clear existing items and recreate them
            instance.items.all().delete()
            subtotal = total_discount = total_tax = 0

            for item_data in items_data:
                item_obj = item_data["item"]
                quantity = item_data.get("quantity", 0)
                unit_price = item_data.get("unit_price", 0)
                discount = item_data.get("discount", 0)
                tax_rate = item_data.get("tax_rate", 0)

                total_price = (quantity * unit_price - discount)
                total_price += total_price * (tax_rate / 100)

                PurchaseBillItem.objects.create(
                    purchase_bill=instance,
                    item=item_obj,
                    quantity=quantity,
                    unit_price=unit_price,
                    discount=discount,
                    tax_rate=tax_rate,
                    total_price=total_price,
                )

                subtotal += quantity * unit_price
                total_discount += discount
                total_tax += (quantity * unit_price - discount) * (tax_rate / 100)

            instance.subtotal = subtotal
            instance.total_discount = total_discount
            instance.total_tax = total_tax
            instance.grand_total = subtotal - total_discount + total_tax
            instance.balance_due = instance.grand_total - instance.amount_paid
        
        instance.save()
        return instance



class StockMovementSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.name", read_only=True)
    quantity_change = serializers.SerializerMethodField()
    timestamp = serializers.DateTimeField(source="date", read_only=True)

    class Meta:
        model = StockMovement
        fields = ["id", "timestamp", "item_name", "reason", "quantity_change"]

    def get_quantity_change(self, obj):
        return obj.quantity if obj.movement_type == "IN" else -obj.quantity

class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer_Address
        fields = '__all__'


class SalesOrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.name", read_only=True)

    class Meta:
        model = SalesOrderItem
        fields = ["id", "item", "item_name", "quantity", "unit_price", "discount", "tax_rate", "total_price"]


class SalesBillSerializer(serializers.ModelSerializer):
    items = SalesOrderItemSerializer(many=True)
    customer_name = serializers.CharField(source="customer.name", read_only=True)

    class Meta:
        model = SalesBill
        fields = [
            "id",
            "customer",
            "customer_name",
            "date",
            "is_delivered",
            "payment_method",
            "tax",              # percentage
            "discount",         # percentage
            "tax_amount",       # actual amount
            "discount_amount",  # actual amount
            "total",
            "amount_with_tax",
            "items",
        ]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])

        # Create the sales bill first
        sales_bill = SalesBill.objects.create(**validated_data)

        # Create all items linked to the bill
        for item_data in items_data:
            discount = item_data.get("discount", 0)
            tax_rate = item_data.get("tax_rate", 0)
            SalesOrderItem.objects.create(
                bill=sales_bill, 
                item=item_data["item"],
                quantity=item_data["quantity"],
                unit_price=item_data["unit_price"],
                discount=discount,
                tax_rate=tax_rate
            )

        # Recalculate totals after all items are added
        sales_bill.calculate_totals()
        sales_bill.save(update_fields=['discount_amount', 'tax_amount', 'amount_with_tax', 'total'])

        return sales_bill
    



class InventoryAdjustmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryAdjustment
        fields = '__all__'




