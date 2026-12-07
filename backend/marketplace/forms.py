"""
marketplace/forms.py
Purpose: Django ModelForms and Authentication forms used for input validation,
CSRF-protected HTML templates, and JSON API validation.
"""

from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from .models import ContactMessage, Item


class ItemForm(forms.ModelForm):
    """
    ModelForm for creating and editing Item records.
    Automatically inherits field types, choices, and model.clean() validation.
    """

    class Meta:
        model = Item
        fields = [
            'title',
            'description',
            'category',
            'listing_type',
            'price',
            'condition',
            'location',
            'image',
            'is_available',
        ]
        widgets = {
            'title': forms.TextInput(attrs={
                'placeholder': 'e.g., Wooden Study Desk',
                'class': 'form-input',
            }),
            'description': forms.Textarea(attrs={
                'rows': 4,
                'placeholder': 'Describe the item condition, dimensions, or exchange preference...',
                'class': 'form-input',
            }),
            'location': forms.TextInput(attrs={
                'placeholder': 'e.g., Indiranagar, Bengaluru',
                'class': 'form-input',
            }),
            'price': forms.NumberInput(attrs={
                'step': '1',
                'min': '0',
                'placeholder': 'e.g., 1500',
                'class': 'form-input',
            }),
        }

    def clean_title(self):
        """Ensure item titles are meaningful and at least 3 characters long."""
        title = (self.cleaned_data.get('title') or '').strip()
        if len(title) < 3:
            raise forms.ValidationError('Item title must be at least 3 characters long.')
        return title

    def clean_description(self):
        """Ensure item descriptions provide helpful context."""
        description = (self.cleaned_data.get('description') or '').strip()
        if len(description) < 10:
            raise forms.ValidationError('Please provide a description of at least 10 characters.')
        return description

    def clean_location(self):
        """Ensure a pickup or exchange location is provided."""
        location = (self.cleaned_data.get('location') or '').strip()
        if len(location) < 2:
            raise forms.ValidationError('Please specify a valid city or neighborhood.')
        return location


class ContactMessageForm(forms.ModelForm):
    """Validates messages sent to an item owner via the Contact Owner feature."""

    class Meta:
        model = ContactMessage
        fields = ['sender_name', 'sender_contact', 'message']

    def clean_message(self):
        message = (self.cleaned_data.get('message') or '').strip()
        if len(message) < 5:
            raise forms.ValidationError('Please write a message of at least 5 characters.')
        return message


class UserRegisterForm(UserCreationForm):
    """
    Extends Django's built-in UserCreationForm to capture optional name and
    email during registration while keeping password hashing and validation intact.
    """

    first_name = forms.CharField(max_length=50, required=True)
    last_name = forms.CharField(max_length=50, required=False)
    email = forms.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name', 'email', 'password1', 'password2']

    def clean_email(self):
        email = (self.cleaned_data.get('email') or '').strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('An account with this email already exists.')
        return email
