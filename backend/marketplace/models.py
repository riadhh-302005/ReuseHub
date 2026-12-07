"""
marketplace/models.py
Purpose: Defines the SQLite database schema using Django ORM models.
Includes the Item model (products listed for sale, donation, or exchange)
and the ContactMessage model (private inquiries sent to item owners).
"""

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db import models


class Item(models.Model):
    """Represents a reusable item listed on the ReuseHub marketplace."""

    CATEGORY_CHOICES = [
        ('Electronics', 'Electronics'),
        ('Clothes & Fashion', 'Clothes & Fashion'),
        ('Furniture', 'Furniture'),
        ('Books', 'Books'),
        ('Home Appliances', 'Home Appliances'),
        ('Others', 'Others'),
    ]

    LISTING_TYPE_CHOICES = [
        ('Sell', 'Sell'),
        ('Donate', 'Donate'),
        ('Exchange', 'Exchange'),
    ]

    CONDITION_CHOICES = [
        ('New', 'New'),
        ('Like New', 'Like New'),
        ('Good', 'Good'),
        ('Used', 'Used'),
    ]

    title = models.CharField(max_length=150)
    description = models.TextField()
    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default='Others',
    )
    listing_type = models.CharField(
        max_length=20,
        choices=LISTING_TYPE_CHOICES,
        default='Sell',
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Required only when listing type is Sell.',
    )
    condition = models.CharField(
        max_length=20,
        choices=CONDITION_CHOICES,
        default='Good',
    )
    location = models.CharField(max_length=120)
    image = models.ImageField(upload_to='items/', blank=True, null=True)

    # ForeignKey links each Item to a User; deleting the user removes their items.
    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='items',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_available = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def clean(self):
        """
        Model-level validation executed before saving via ModelForms or full_clean().
        Ensures selling items have a positive price, while donations/exchanges stay free.
        """
        super().clean()
        if self.listing_type == 'Sell':
            if self.price is None or self.price <= 0:
                raise ValidationError({
                    'price': 'Please enter a price greater than 0 for items marked as Sell.'
                })
        else:
            # Clear price automatically for Donate and Exchange listings
            self.price = None

    def __str__(self):
        return f"{self.title} ({self.listing_type})"


class ContactMessage(models.Model):
    """
    Stores buyer/community inquiries for a specific item so users can contact
    the owner without exposing the owner's email or phone number publicly.
    """

    item = models.ForeignKey(
        Item,
        on_delete=models.CASCADE,
        related_name='inquiries',
    )
    sender = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sent_inquiries',
    )
    sender_name = models.CharField(max_length=100)
    sender_contact = models.CharField(
        max_length=150,
        help_text='Email or phone shared privately only with the item owner.',
    )
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Inquiry on {self.item.title} from {self.sender_name}"
