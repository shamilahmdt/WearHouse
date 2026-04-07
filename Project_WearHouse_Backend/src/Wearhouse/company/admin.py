from django.contrib import admin
from company.models import *


class UnitInline(admin.TabularInline):
    model = Unit
    extra = 0
    fields = ['name']
    readonly_fields = ['name']


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ['name', 'location', 'num_units']
    inlines = [UnitInline]


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ['name', 'warehouse']
    list_filter = ['warehouse']


admin.site.register(Category)
admin.site.register(Item)
admin.site.register(Supplier)
admin.site.register(PurchaseOrder)
admin.site.register(PurchaseOrderItem)
admin.site.register(PurchaseBill)
admin.site.register(PurchaseBillItem)
admin.site.register(StockMovement)
admin.site.register(Customer_Address)
admin.site.register(SalesBill)
admin.site.register(SalesOrderItem)
admin.site.register(InventoryAdjustment)
