from django.db import models

class Customer(models.Model):
    customer_name = models.CharField(max_length=100,null=True, blank=True)
    phone_number = models.CharField(max_length=15,null=True,blank=True)
    email = models.EmailField(null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    
    class Meta:
        db_table = 'Customer_Table'
        verbose_name = 'Customer'
        verbose_name_plural = 'Customers'
        ordering = ['-id']

    def __str__(self):
        return self.customer_name or "Unnamed Customer"



