"""
marketplace/admin.py
Purpose: Registers marketplace models with Django's built-in Admin site
so administrators can inspect, filter, search, and moderate listings and inquiries.
"""

from django.contrib import admin

from .models import ContactMessage, Item


@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    """Admin configuration for managing listed items."""

    list_display = (
        'id',
        'title',
        'category',
        'listing_type',
        'price',
        'condition',
        'owner',
        'is_available',
        'created_at',
    )
    list_filter = ('category', 'listing_type', 'condition', 'is_available', 'created_at')
    search_fields = ('title', 'description', 'location', 'owner__username')
    list_editable = ('is_available',)
    readonly_fields = ('created_at',)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    """Admin configuration for viewing owner contact inquiries."""

    list_display = ('id', 'item', 'sender_name', 'created_at')
    search_fields = ('item__title', 'sender_name', 'message')
    readonly_fields = ('created_at',)
