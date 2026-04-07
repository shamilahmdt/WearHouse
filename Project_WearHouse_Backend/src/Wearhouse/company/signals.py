from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import PurchaseBillItem, SalesOrderItem, StockMovement

@receiver(post_save, sender=PurchaseBillItem)
def create_stock_movement_purchase(sender, instance, created, **kwargs):
    if created:
        StockMovement.objects.create(
            item=instance.item,
            movement_type="IN",
            quantity=instance.quantity,
            reason="Purchase Bill",
            reference_id=instance.purchase_bill.id,
            reference_type="PurchaseBill",
            note=f"Purchase Bill #{instance.purchase_bill.bill_number}"
        )

@receiver(post_save, sender=SalesOrderItem)
def create_stock_movement_sales(sender, instance, created, **kwargs):
    if created:
        StockMovement.objects.create(
            item=instance.item,
            movement_type="OUT",
            quantity=instance.quantity,
            reason="Sales Bill",
            reference_id=instance.bill.id,
            reference_type="SalesBill",
            note=f"Sales Bill #{instance.bill.bill_number or instance.bill.id}"
        )
