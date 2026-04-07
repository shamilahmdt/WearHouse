from django.urls import path
from api.v1.company import views

urlpatterns = [
    # ----------------- ITEM -----------------
    path('item/', views.item, name='item-list'),
    path('item/add/', views.add_item, name='add-item'),
    path('item/<int:item_id>/', views.get_item, name='get-item'),
    path('item/<int:item_id>/update/', views.update_item, name='update-item'),
    path('item/<int:item_id>/delete/', views.delete_item, name='delete-item'),

    # ----------------- CATEGORY -----------------
    path('category/', views.category, name='category-list'),
    path('category/add/', views.add_category, name='add-category'),
    path('category/<int:category_id>/', views.get_category, name='get-category'),
    path('category/<int:category_id>/update/', views.update_category, name='edit-category'),
    path('category/<int:category_id>/delete/', views.delete_category, name='delete-category'),
    

    # ----------------- UNIT -----------------
    path('unit/', views.get_unit, name='unit-list'),

    # ----------------- WAREHOUSE -----------------
    path('warehouse/', views.warehouse, name='warehouse-list'),
    path('warehouse/add/', views.add_warehouse, name='add-warehouse'),
    path('warehouse/<int:warehouse_id>/', views.get_warehouse, name='get-warehouse'),
    path('warehouse/<int:warehouse_id>/update/', views.update_warehouse, name='warehouse-update'),
    path('warehouse/<int:warehouse_id>/delete/', views.delete_warehouse, name='warehouse-delete'),

    # ----------------- SUPPLIER -----------------
    path('supplier/', views.supplier, name='supplier-list'),
    path('supplier/add/', views.add_supplier, name='add-supplier'),
    path('supplier/<int:supplier_id>/', views.get_supplier, name='get-supplier'),
    path('supplier/<int:supplier_id>/update/', views.update_supplier, name='supplier-update'),
    path('supplier/<int:supplier_id>/delete/', views.delete_supplier, name='supplier-delete'),

    # ----------------- PURCHASE ORDER -----------------
    path('purchase-order/', views.purchase_order_list, name='purchase-order-list'),
    path('purchase-order/add/', views.add_purchase_order, name='add-purchase-order'),
    path('purchase-order/<int:pk>/', views.get_purchase_order, name='get-purchase-order'),
    path('purchase-order/<int:pk>/update-status/', views.purchase_order_update_status, name='update-purchase-order-status'),

    # ----------------- PURCHASE BILL -----------------
    path('purchase-bill/', views.purchase_bill_list, name='purchase-bill-list'),
    path('purchase-bill/add/', views.add_purchase_bill, name='add-purchase-bill'),
    path('purchase-bill/<int:pk>/update-status/', views.update_purchase_bill_status, name='update-purchase-bill-status'),
    path('purchase-bill/<int:pk>/update/', views.update_purchase_bill, name='update-purchase-bill'),
    path("purchase-bill/<int:pk>/delete/", views.delete_purchase_bill, name="delete_purchase_bill"),
    
    path('item/low_stock/', views.low_stock, name='low_stock'),
    
    path('salesbill/', views.sales_bill_list, name='salesbill-list'),
    path('salesbill/add/', views.create_sales_bill, name='salesbill-add'),
    path("sales-bill/delete/<int:bill_id>/", views.delete_sales_bill, name="delete_sales_bill"),
    
    path('customer/', views.customer, name='customer'),
    path('customer/add/', views.add_customer, name='add-customer'),
    path("customer/<int:customer_id>/update/", views.update_customer, name="customer-update"),
    path("customer/<int:customer_id>/delete/", views.delete_customer, name="customer-delete"),
    
    path('expiry_date/', views.get_expiry_date, name='get-expiry-date'),
    path('dashbord/', views.get_dashbord, name='get-dashbord'),
    
    path("stockmovements/", views.stock_movements_view, name="get_stock_movements"),
    path("stockmovements/add/", views.add_stock_movement, name="get_stock_movements"),
    
    
]
