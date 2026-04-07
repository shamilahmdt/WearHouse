from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from datetime import timedelta, date
from django.db.models import Sum

from django.contrib.auth import authenticate
from users.models import User

from django.db.models import Sum, Count
from api.v1.company.serializers import *
from django.db import transaction

# ----------------- ITEM -----------------

@api_view(['GET'])
@permission_classes([AllowAny])
def item(request):
    try:
        category_id = request.GET.get("category")
        if category_id:
            instance = Item.objects.filter(category_id=category_id)
        else:
            instance = Item.objects.all()
        serializer = ItemSerializer(instance, many=True, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Items retrieved successfully"
        })
    except Exception as e:
        return Response({
            "status_code": 6001,
            "message": f"Failed to retrieve items: {str(e)}"
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_item(request):
    try:
        serializer = ItemSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status_code": 6000,
                "data": serializer.data,
                "message": "Item added successfully"
            })
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid item data"
        })
    except Exception as e:
        return Response({
            "status_code": 6003,
            "message": f"Failed to add item: {str(e)}"
        })


@api_view(['GET'])
@permission_classes([AllowAny])
def get_item(request, item_id):
    try:
        instance = Item.objects.get(id=item_id)
        serializer = ItemSerializer(instance, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Item retrieved successfully"
        })
    except Item.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Item not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to retrieve item: {str(e)}"
        })
        
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_item(request, item_id):
    try:
        item = Item.objects.get(id=item_id)
        serializer = ItemSerializer(item, data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            return Response({"status_code": 6000, "data": serializer.data, "message": "Item updated successfully"})
        return Response({"status_code": 6002, "errors": serializer.errors, "message": "Invalid item data"})
    except Item.DoesNotExist:
        return Response({"status_code": 6004, "message": "Item not found"})

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_item(request, item_id):
    try:
        item = Item.objects.get(id=item_id)
        item.delete()
        return Response({"status_code": 6000, "message": "Item deleted successfully"})
    except Item.DoesNotExist:
        return Response({"status_code": 6004, "message": "Item not found"})


# ----------------- CATEGORY -----------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def category(request):
    try:
        instance = Category.objects.annotate(items_count=Count('item'))
        serializer = CategorySerializer(instance, many=True, context={"request": request})
        status_choices = [{"value": choice[0], "label": choice[1]} for choice in Category.STATUS_CHOICES]
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "status_choices": status_choices,
            "message": "Categories fetched successfully"
        })
    except Exception as e:
        return Response({
            "status_code": 6001,
            "message": f"Failed to fetch categories: {str(e)}"
        })


@api_view(['GET'])
@permission_classes([AllowAny])
def get_category(request, category_id):
    try:
        instance = Category.objects.get(id=category_id)
        serializer = CategorySerializer(instance, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Category retrieved successfully"
        })
    except Category.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Category not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to retrieve category: {str(e)}"
        })
        
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_category(request, category_id):
    try:
        category = Category.objects.get(id=category_id)
        serializer = CategorySerializer(category, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"status_code": 6000, "data": serializer.data, "message": "Category updated successfully"})
        return Response({"status_code": 6001, "message": serializer.errors})
    except Category.DoesNotExist:
        return Response({"status_code": 6004, "message": "Category not found"})


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_category(request, category_id):
    try:
        category = Category.objects.get(id=category_id)
        category.delete()
        return Response({"status_code": 6000, "message": "Category deleted successfully"})
    except Category.DoesNotExist:
        return Response({"status_code": 6004, "message": "Category not found"})



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_category(request):
    try:
        serializer = CategorySerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status_code": 6000,
                "data": serializer.data,
                "message": "Category added successfully"
            })
        return Response({
            "status_code": 6003,
            "errors": serializer.errors,
            "message": "Validation failed"
        })
    except Exception as e:
        return Response({
            "status_code": 6004,
            "message": f"Failed to add category: {str(e)}"
        })


# ----------------- UNIT -----------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_unit(request):
    try:
        instance = Unit.objects.all()
        serializer = UnitSerializer(instance, many=True, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Units fetched successfully"
        })
    except Exception as e:
        return Response({
            "status_code": 6001,
            "message": f"Failed to fetch units: {str(e)}"
        })


# ----------------- WAREHOUSE -----------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def warehouse(request):
    try:
        instance = Warehouse.objects.all()
        serializer = WarehouseSerializer(instance, many=True, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Warehouses retrieved successfully"
        })
    except Exception as e:
        return Response({
            "status_code": 6001,
            "message": f"Failed to retrieve warehouses: {str(e)}"
        })


def _get_ordinal(n):
    """Return ordinal string for a number, e.g. 1st, 2nd, 3rd, 4th..."""
    s = ["th", "st", "nd", "rd"]
    v = n % 100
    return str(n) + (s[v % 10] if v % 10 < 4 and v not in (11, 12, 13) else s[0])


def _sync_warehouse_units(warehouse, num_units):
    """Delete existing units and recreate based on num_units."""
    warehouse.units.all().delete()
    for i in range(1, num_units + 1):
        Unit.objects.create(
            name=f"{_get_ordinal(i)} unit",
            warehouse=warehouse
        )
    warehouse.num_units = num_units
    warehouse.save(update_fields=['num_units'])


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_warehouse(request):
    try:
        num_units = int(request.data.get('num_units', 0))
        serializer = WarehouseSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            warehouse = serializer.save()
            # Auto-create unit records
            _sync_warehouse_units(warehouse, num_units)
            # Re-serialize to include units
            response_serializer = WarehouseSerializer(warehouse)
            return Response({
                "status_code": 6000,
                "data": response_serializer.data,
                "message": "Warehouse added successfully"
            })
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid warehouse data"
        })
    except Exception as e:
        return Response({
            "status_code": 6003,
            "message": f"Failed to add warehouse: {str(e)}"
        })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_warehouse(request, warehouse_id):
    try:
        instance = Warehouse.objects.get(id=warehouse_id)
        serializer = WarehouseSerializer(instance, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Warehouse retrieved successfully"
        })
    except Warehouse.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Warehouse not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to retrieve warehouse: {str(e)}"
        })
        
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_warehouse(request, warehouse_id):
    try:
        warehouse = Warehouse.objects.get(id=warehouse_id)
        num_units = int(request.data.get('num_units', warehouse.num_units))
        serializer = WarehouseSerializer(warehouse, data=request.data, partial=True)
        if serializer.is_valid():
            warehouse = serializer.save()
            # Sync units
            _sync_warehouse_units(warehouse, num_units)
            response_serializer = WarehouseSerializer(warehouse)
            return Response({
                "status_code": 6000,
                "data": response_serializer.data,
                "message": "Warehouse updated successfully"
            })
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid data"
        })
    except Warehouse.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Warehouse not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to update warehouse: {str(e)}"
        })


# Delete warehouse
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_warehouse(request, warehouse_id):
    try:
        warehouse = Warehouse.objects.get(id=warehouse_id)
        warehouse.delete()
        return Response({
            "status_code": 6000,
            "message": "Warehouse deleted successfully"
        })
    except Warehouse.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Warehouse not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to delete warehouse: {str(e)}"
        })


# ----------------- SUPPLIER -----------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def supplier(request):
    try:
        suppliers = Supplier.objects.all()
        serializer = SupplierSerializer(suppliers, many=True, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Suppliers fetched successfully"
        })
    except Exception as e:
        return Response({
            "status_code": 6001,
            "message": f"Failed to fetch suppliers: {str(e)}"
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_supplier(request):
    try:
        serializer = SupplierSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status_code": 6000,
                "data": serializer.data,
                "message": "Supplier added successfully"
            })
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Supplier data is invalid"
        })
    except Exception as e:
        return Response({
            "status_code": 6003,
            "message": f"Failed to add supplier: {str(e)}"
        })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_supplier(request, supplier_id):
    try:
        supplier = Supplier.objects.get(id=supplier_id)
        serializer = SupplierSerializer(supplier, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Supplier fetched successfully"
        })
    except Supplier.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Supplier not found"
        })
    except Exception as e:
        return Response({
            "status_code": 6005,
            "message": f"Failed to fetch supplier: {str(e)}"
        })
        
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_supplier(request, supplier_id):
    try:
        supplier = Supplier.objects.get(id=supplier_id)
        serializer = SupplierSerializer(supplier, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status_code": 6000,
                "data": serializer.data,
                "message": "Supplier updated successfully"
            })
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid supplier data"
        })
    except Supplier.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Supplier not found"
        })


# Delete supplier
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_supplier(request, supplier_id):
    try:
        supplier = Supplier.objects.get(id=supplier_id)
        supplier.delete()
        return Response({
            "status_code": 6000,
            "message": "Supplier deleted successfully"
        })
    except Supplier.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Supplier not found"
        })


# ----------------- PURCHASE ORDER -----------------

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_order_list(request):
    orders = PurchaseOrder.objects.all()
    serializer = PurchaseOrderSerializer(orders, many=True, context={"request": request})
    return Response({
        "status_code": 6000,
        "data": serializer.data,
        "message": "Purchase Orders fetched successfully"
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_purchase_order(request):
    serializer = PurchaseOrderSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Purchase Order created successfully"
        })
    return Response({
        "status_code": 6002,
        "errors": serializer.errors,
        "message": "Invalid purchase order data"
    })
    



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_purchase_order(request, pk):
    try:
        order = PurchaseOrder.objects.get(pk=pk)
        serializer = PurchaseOrderSerializer(order, context={"request": request})
        return Response({
            "status_code": 6000,
            "data": serializer.data,
            "message": "Purchase Order fetched successfully"
        })
    except PurchaseOrder.DoesNotExist:
        return Response({"status_code": 6004, "message": "Purchase Order not found"})


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def purchase_order_update_status(request, pk):
    try:
        po = PurchaseOrder.objects.get(pk=pk)
    except PurchaseOrder.DoesNotExist:
        return Response({"status_code": 6004, "message": "Purchase order not found"})
    
    status = request.data.get("status")
    if not status:
        return Response({"status_code": 6002, "message": "Status field is required"})
    if status not in dict(PurchaseOrder.STATUS_CHOICES).keys():
        return Response({"status_code": 6002, "message": "Invalid status"})
    
    po.status = status
    po.save()
    return Response({"status_code": 6000, "message": "Status updated successfully", "data": {"status": po.status}})


# ----------------- PURCHASE BILL -----------------

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_bill_list(request):
    bills = PurchaseBill.objects.all()
    context = {
        "request" : request
    }
    serializer = PurchaseBillSerializer(bills, many=True,context=context)
    return Response({
        "status_code": 6000,
        "data": serializer.data, 
        "message": "Purchase bills fetched successfully"
        })







@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_purchase_bill(request):
    serializer = PurchaseBillSerializer(data=request.data, context={"request": request})
    if serializer.is_valid():
        try:
            purchase_bill = serializer.save()
            response_serializer = PurchaseBillSerializer(purchase_bill)
            return Response({
                "status_code": 6000,
                "data": response_serializer.data,
                "message": "Purchase bill created successfully"
            })
        except Exception as e:
            import traceback
            print(traceback.format_exc())
            return Response({
                "status_code": 6003,
                "message": f"Failed to create purchase bill: {str(e)}"
            })
    else:
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid purchase bill data"
        })
        


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_purchase_bill_status(request, pk):
    try:
        bill = PurchaseBill.objects.get(pk=pk)
    except PurchaseBill.DoesNotExist:
        return Response({"status_code": 6004, "message": "Purchase bill not found"})
    
    status = request.data.get("status")
    if not status:
        return Response({"status_code": 6002, "message": "Status field is required"})
    if status not in dict(PurchaseBill.STATUS_CHOICES).keys():
        return Response({"status_code": 6002, "message": "Invalid status"})
    
    bill.status = status
    bill.save()
    return Response({"status_code": 6000, "message": "Bill status updated successfully", "data": {"status": bill.status}})
    
@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def update_purchase_bill(request, pk):
    try:
        bill = PurchaseBill.objects.get(pk=pk)
    except PurchaseBill.DoesNotExist:
        return Response({"status_code": 6004, "message": "Purchase bill not found"})
    
    serializer = PurchaseBillSerializer(bill, data=request.data, partial=True, context={"request": request})
    if serializer.is_valid():
        try:
            bill = serializer.save()
            response_serializer = PurchaseBillSerializer(bill)
            return Response({
                "status_code": 6000,
                "data": response_serializer.data,
                "message": "Purchase bill updated successfully"
            })
        except Exception as e:
            return Response({
                "status_code": 6003,
                "message": f"Failed to update purchase bill: {str(e)}"
            })
    else:
        return Response({
            "status_code": 6002,
            "errors": serializer.errors,
            "message": "Invalid purchase bill data"
        })

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_purchase_bill(request, pk):
    """
    Delete a specific purchase bill by its ID (pk)
    """
    try:
        bill = PurchaseBill.objects.get(pk=pk)
    except PurchaseBill.DoesNotExist:
        return Response({
            "status_code": 6004,
            "message": "Purchase bill not found"
        })

    bill.delete()
    return Response({
        "status_code": 6000,
        "message": "Purchase bill deleted successfully"
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def low_stock(request):
    try:
        threshold = int(request.query_params.get('threshold',10))
        item = Item.objects.filter(quantity_in_stock__lte=threshold)
        context = {
            "request" : request
        }
        serializers = ItemSerializer(item,many=True,context=context)
        response_data = {
            "status" : 600,
            "data" : serializers.data,
            "message" : "The item is fetched"
        }
        return Response(response_data)
    except Exception as e:
        response_data = {
            "status" : 601,
            "message" : "The item is not fetched"
        }
        return Response(response_data)
    


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def sales_bill_list(request):
    try:
        bills = SalesBill.objects.all()
        serializer = SalesBillSerializer(bills, many=True, context={"request": request})
        response_data = {
            "status": 200,
            "data": serializer.data,
            "message": "Sales bills fetched successfully"
        }
        return Response(response_data)
    except Exception as e:
        return_data = {
            "status": 500,
            "data": [],
            "message": f"Failed to fetch sales bills: {str(e)}"
        }
        return Response(return_data)



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_sales_bill(request):
    try:
        serializer = SalesBillSerializer(data=request.data)
        if serializer.is_valid():
            sales_bill = serializer.save()

            # ✅ Create stock movements for each item in the sales bill
            for item_data in sales_bill.items.all():  # assuming a related_name 'items' in SalesBillItem
                StockMovement.objects.create(
                    item=item_data.item,                # the Item instance
                    movement_type="OUT",                # outbound
                    quantity=-item_data.quantity,       # negative quantity for outbound
                    reason="Sales Bill",                # reason
                    performed_by=request.user,          # the current user
                    note=f"Sales Bill #{sales_bill.id}" # optional note
                )

            response_data = {
                "status": 200,
                "message": "Sales Bill created successfully and stock updated",
                "data": serializer.data
            }
            return Response(response_data)
        else:
            return Response({
                "status": 400,
                "errors": serializer.errors,
                "message": "Invalid sales bill data"
            })
    except Exception as e:
        return Response({
            "status": 500,
            "message": f"Failed to create sales bill: {str(e)}"
        })
        


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_sales_bill(request, bill_id):
    bill = SalesBill.objects.get(id=bill_id)
    try:
        bill.delete()
        return Response({
            "status": 200,
            "message": f"Sales Bill {bill_id} deleted successfully",
            "data": []
        })
    except SalesBill.DoesNotExist:
        return Response({
            "status": 404,
            "message": f"Sales Bill with id {bill_id} does not exist",
            "data": []
        })
    except Exception as e:
        return Response({
            "status": 500,
            "message": f"Failed to delete Sales Bill: {str(e)}",
            "data": []
        })

        
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def customer(request):
    try:
        customer = Customer_Address.objects.all()
        context = {
            "request": request
        }
        serializers = CustomerAddressSerializer(customer, many=True, context=context)
        response_data = {
            "status": 200,
            "data": serializers.data,
            "message": "Customers fetched successfully"
        }
        return Response(response_data)
    except Exception as e:
        return_data = {
            "status": 500,
            "data": [],
            "message": f"Failed to fetch customers: {str(e)}"
        }
        return Response(return_data)
    
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_customer(request):
    try:
        serializer = CustomerAddressSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            response_data = {
                "status": 200,
                "message": "Customer added successfully",
                "data": serializer.data
            }
            return Response(response_data)
        else:
            return Response({
                "status": 400,
                "errors": serializer.errors,
                "message": "Invalid customer data"
            })
    except Exception as e:
        return Response({
            "status": 500,
            "message": f"Failed to add customer: {str(e)}"
        })
        
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_customer(request, customer_id):
    try:
        customer = Customer_Address.objects.get(id=customer_id)
        serializer = CustomerAddressSerializer(customer, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status": 200,
                "message": "Customer updated successfully",
                "data": serializer.data
            })
        return Response({
            "status": 400,
            "errors": serializer.errors,
            "message": "Invalid data"
        })
    except Customer_Address.DoesNotExist:
        return Response({"status": 404, "message": "Customer not found"})
    except Exception as e:
        return Response({"status": 500, "message": f"Failed to update customer: {str(e)}"})

# Delete customer
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_customer(request, customer_id):
    try:
        customer = Customer_Address.objects.get(id=customer_id)
        customer.delete()
        return Response({"status": 200, "message": "Customer deleted successfully"})
    except Customer_Address.DoesNotExist:
        return Response({"status": 404, "message": "Customer not found"})
    except Exception as e:
        return Response({"status": 500, "message": f"Failed to delete customer: {str(e)}"})
        
        
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_expiry_date(request):
    time = date.today()
    next_month = time + timedelta(days=30)
    try:
        item = Item.objects.filter(expiry_date__range=(time, next_month))
        context = {
            "request": request
        }
        serializers = ItemSerializer(item, many=True, context=context)
        response_data = {
            "status": 200,
            "data": serializers.data,
            "message": "Items with expiry date within the next month fetched successfully"
        }
        return Response(response_data)
    except Exception as e:
        return_data = {
            "status": 500,
            "data": [],
            "message": f"Failed to fetch items with expiry date within the next month: {str(e)}"
        }
        return Response(return_data)
    



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_dashbord(request):
    try:
        # Count of items, purchase orders, and sales bills
        item_count = Item.objects.count()
        purchase_order_count = PurchaseOrder.objects.count()
        sales_bill_count = SalesBill.objects.count()

        # Total quantity in stock
        quantity_stock_total = Item.objects.aggregate(total=Sum("quantity_in_stock"))["total"] or 0

        # Extra insights
        low_stock_count = Item.objects.filter(quantity_in_stock__lt=5).count()
        expiring_soon_count = Item.objects.filter(
            expiry_date__range=(date.today(), date.today() + timedelta(days=30))
        ).count()

        response_data = {
            "status": 200,
            "data": {
                "item_count": item_count,
                "purchase_order_count": purchase_order_count,
                "sales_bill_count": sales_bill_count,
                "quantity_stock_total": quantity_stock_total,
                "low_stock_count": low_stock_count,
                "expiring_soon_count": expiring_soon_count,
            },
            "message": "✅ Dashboard data fetched successfully",
        }
        return Response(response_data)

    except Exception as e:
        return Response({
            "status": 500,
            "data": {},
            "message": f"❌ Failed to fetch dashboard data: {str(e)}",
        })
        

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def stock_movements_view(request):
    movements = StockMovement.objects.all().order_by("-date")
    serializer = StockMovementSerializer(movements, many=True)

    inbound_total = PurchaseBillItem.objects.aggregate(Sum("quantity"))["quantity__sum"] or 0
    outbound_total = SalesOrderItem.objects.aggregate(Sum("quantity"))["quantity__sum"] or 0

    net_total = inbound_total - outbound_total

    chart_data = [
        {"name": m.item.name, "value": m.quantity, "type": m.movement_type}
        for m in movements
    ]

    response = {
        "data": {   # ✅ wrap it here
            "chartData": chart_data,
            "summary": {
                "inbound_total": inbound_total,
                "outbound_total": outbound_total,
                "net_total": net_total,
            },
            "movements": serializer.data,
        }
    }
    return Response(response)





@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_stock_movement(request):
    data = request.data
    item_id = data.get("item")
    quantity_change = data.get("quantity_change")
    reason = data.get("reason", "")

    if not item_id or quantity_change is None:
        return Response({
            "status_code": 6002,
            "message": "Item and quantity_change are required."
        })

    try:
        item = Item.objects.get(id=item_id)

        # Determine movement type
        if int(quantity_change) > 0:
            movement_type = "IN"
        elif int(quantity_change) < 0:
            movement_type = "OUT"
        else:
            movement_type = "ADJ"

        stock_movement = StockMovement.objects.create(
            item=item,
            movement_type=movement_type,
            quantity=abs(int(quantity_change)),
            reason=reason,
            date=timezone.now(),
            note=f"Manual adjustment by {request.user.username}"
        )

        return Response({
            "status_code": 6000,
            "data": {
                "id": stock_movement.id,
                "item": item.name,
                "quantity": stock_movement.quantity,
                "movement_type": stock_movement.movement_type,
                "reason": stock_movement.reason,
                "date": stock_movement.date
            },
            "message": "Stock movement added successfully."
        })

    except Item.DoesNotExist:
        return Response({
            "status_code": 6002,
            "message": "Invalid item ID."
        })
    except Exception as e:
        return Response({
            "status_code": 6003,
            "message": f"Failed to add stock movement: {str(e)}"
        })



