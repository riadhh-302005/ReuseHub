"""
marketplace/views.py
Purpose: Implements all business logic for ReuseHub.
Contains two clean groups of views:
1. Django Template Language (DTL) views (demonstrating template inheritance,
   ModelForms, CSRF tokens, Django messages, and the POST-Redirect-GET pattern).
2. JSON API views consumed by the React + Axios frontend using Django's
   session authentication and CSRF protection.
"""

import json
from functools import wraps

from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm
from django.db.models import Count, F, Q
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from .forms import ContactMessageForm, ItemForm, UserRegisterForm
from .models import ContactMessage, Item


# ==============================================================================
# Helper Functions & Decorators
# ==============================================================================

def api_login_required(view_func):
    """
    Decorator for JSON API views.
    Unlike @login_required (which redirects to an HTML login page), this returns
    HTTP 401 JSON so Axios/React can handle unauthenticated requests cleanly.
    """
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {'error': 'Authentication required. Please log in to continue.'},
                status=401,
            )
        return view_func(request, *args, **kwargs)

    return wrapper


def serialize_item(item, request):
    """
    Converts an Item model instance into a safe JSON-serializable dictionary.
    Security: Never exposes the owner's email address or phone number publicly.
    """
    image_url = request.build_absolute_uri(item.image.url) if item.image else None
    owner_name = item.owner.get_full_name().strip() or item.owner.username

    return {
        'id': item.id,
        'title': item.title,
        'description': item.description,
        'category': item.category,
        'listing_type': item.listing_type,
        # Only expose price when the listing is for sale
        'price': float(item.price) if item.listing_type == 'Sell' and item.price is not None else None,
        'condition': item.condition,
        'location': item.location,
        'image_url': image_url,
        'is_available': item.is_available,
        'created_at': item.created_at.isoformat(),
        'created_display': item.created_at.strftime('%b %d, %Y'),
        'is_owner': request.user.is_authenticated and request.user.id == item.owner_id,
        'owner': {
            'id': item.owner.id,
            'username': item.owner.username,
            'display_name': owner_name,
            'member_since': item.owner.date_joined.strftime('%B %Y'),
        },
    }


def serialize_user(user):
    """Returns profile data for the currently logged-in user."""
    return {
        'id': user.id,
        'username': user.username,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'email': user.email,
        'display_name': user.get_full_name().strip() or user.username,
        'date_joined': user.date_joined.strftime('%B %d, %Y'),
    }


def parse_json_body(request):
    """Safely parses a JSON request body and returns (data, error_response)."""
    try:
        data = json.loads(request.body.decode('utf-8') or '{}')
        return data, None
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None, JsonResponse({'error': 'Invalid JSON payload.'}, status=400)


# ==============================================================================
# Django Template Language (DTL) Views (Syllabus Demonstration)
# ==============================================================================

def template_home_view(request):
    """
    Renders the Django template-based home page (home.html extending base.html).
    Demonstrates ORM queries, context variables, loops, and conditional tags.
    """
    recent_items = Item.objects.filter(is_available=True).select_related('owner')[:6]
    total_items = Item.objects.filter(is_available=True).count()
    donated_count = Item.objects.filter(listing_type='Donate').count()

    context = {
        'page_title': 'ReuseHub — Give Things a Second Life',
        'site_tagline': 'A sustainable campus & neighborhood marketplace for reusing, recycling, and exchanging.',
        'recent_items': recent_items,
        'total_items': total_items,
        'donated_count': donated_count,
        'categories': [choice[0] for choice in Item.CATEGORY_CHOICES],
    }
    return render(request, 'marketplace/home.html', context)


@login_required
def template_add_item_view(request):
    """
    Demonstrates a full Django ModelForm workflow using:
    - GET to display an empty form
    - POST to validate and save the Item with CSRF protection
    - Django messages framework
    - POST-Redirect-GET (PRG) pattern to prevent duplicate form submissions
    """
    if request.method == 'POST':
        post_data = request.POST.copy()
        post_data.setdefault('is_available', 'on')
        form = ItemForm(post_data, request.FILES)
        if form.is_valid():
            new_item = form.save(commit=False)
            new_item.owner = request.user
            new_item.save()
            messages.success(request, f'"{new_item.title}" has been listed on ReuseHub!')
            # POST-Redirect-GET: always redirect after a successful POST
            return redirect('template_home')
        messages.error(request, 'Please correct the errors below before submitting.')
    else:
        form = ItemForm(initial={'is_available': True})

    return render(request, 'marketplace/item_form.html', {
        'page_title': 'List an Item (Django Form)',
        'form': form,
    })


def template_login_view(request):
    """Simple Django template login page supporting @login_required template views."""
    if request.user.is_authenticated:
        return redirect('template_home')

    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            login(request, form.get_user())
            messages.success(request, 'Welcome back to ReuseHub!')
            next_url = request.GET.get('next') or 'template_home'
            return redirect(next_url)
        messages.error(request, 'Invalid username or password.')
    else:
        form = AuthenticationForm()

    return render(request, 'marketplace/login.html', {
        'page_title': 'Sign In',
        'form': form,
    })


@require_POST
def template_logout_view(request):
    """Logs out the current user via POST (CSRF-protected) and redirects home."""
    logout(request)
    messages.info(request, 'You have been logged out.')
    return redirect('template_home')


# ==============================================================================
# JSON API Views for React + Axios Frontend
# ==============================================================================

@require_GET
@ensure_csrf_cookie
def get_csrf_token(request):
    """
    Ensures Django sets the 'csrftoken' cookie and returns the token value
    so Axios can send it in the 'X-CSRFToken' header for all unsafe requests.
    """
    return JsonResponse({
        'detail': 'CSRF cookie set successfully.',
        'csrfToken': get_token(request),
    })


@require_GET
def api_home(request):
    """Returns featured category counts, recent listings, and sustainability metrics."""
    available_items = Item.objects.filter(is_available=True).select_related('owner')
    recent_items = [serialize_item(item, request) for item in available_items[:6]]

    # Count available items per category using Django ORM aggregation
    counts_qs = available_items.values('category').annotate(total=Count('id'))
    count_map = {row['category']: row['total'] for row in counts_qs}

    categories = [
        {'name': name, 'count': count_map.get(name, 0)}
        for name, _label in Item.CATEGORY_CHOICES
    ]

    total_listed = Item.objects.count()
    reused_or_shared = Item.objects.filter(
        Q(listing_type='Donate') | Q(listing_type='Exchange') | Q(is_available=False)
    ).count()

    return JsonResponse({
        'categories': categories,
        'recent_items': recent_items,
        'impact': {
            'active_listings': available_items.count(),
            'items_rehomed': reused_or_shared,
            'total_listings': total_listed,
            # Conservative sustainability estimate (~4.5 kg CO2e & waste avoided per reused item)
            'waste_saved_kg': round(max(total_listed, 1) * 4.5, 1),
        },
    })


@require_GET
def api_item_list(request):
    """
    Lists available items with optional search, category, listing_type, and sorting.
    Query parameters:
      - search: matches title, description, or location
      - category: exact category name
      - listing_type: Sell | Donate | Exchange
      - sort: newest | price_asc | price_desc
    """
    queryset = Item.objects.filter(is_available=True).select_related('owner')

    search = request.GET.get('search', '').strip()
    if search:
        queryset = queryset.filter(
            Q(title__icontains=search)
            | Q(description__icontains=search)
            | Q(location__icontains=search)
        )

    category = request.GET.get('category', '').strip()
    if category and category != 'All':
        queryset = queryset.filter(category=category)

    listing_type = request.GET.get('listing_type', '').strip()
    if listing_type and listing_type != 'All':
        queryset = queryset.filter(listing_type=listing_type)

    sort_by = request.GET.get('sort', 'newest').strip()
    if sort_by == 'price_asc':
        queryset = queryset.order_by(F('price').asc(nulls_last=True), '-created_at')
    elif sort_by == 'price_desc':
        queryset = queryset.order_by(F('price').desc(nulls_last=True), '-created_at')
    else:
        queryset = queryset.order_by('-created_at')

    items_data = [serialize_item(item, request) for item in queryset]
    return JsonResponse({'items': items_data, 'count': len(items_data)})


@require_GET
def api_item_detail(request, item_id):
    """Returns full details for a single item, or HTTP 404 JSON if missing."""
    item = get_object_or_404(Item.objects.select_related('owner'), id=item_id)
    return JsonResponse({'item': serialize_item(item, request)})


@require_POST
@api_login_required
def api_add_item(request):
    """
    Creates a new Item for the authenticated user using Django's ItemForm.
    Accepts multipart/form-data so product images can be uploaded directly.
    """
    post_data = request.POST.copy()
    # Ensure new items default to available unless explicitly unchecked
    if 'is_available' not in post_data:
        post_data['is_available'] = 'true'

    form = ItemForm(post_data, request.FILES)
    if form.is_valid():
        item = form.save(commit=False)
        item.owner = request.user
        item.save()
        return JsonResponse(
            {
                'message': 'Item listed successfully!',
                'item': serialize_item(item, request),
            },
            status=201,
        )

    return JsonResponse(
        {
            'error': 'Validation failed. Please check the highlighted fields.',
            'errors': form.errors,
        },
        status=400,
    )


@require_http_methods(['POST', 'PUT'])
@api_login_required
def api_edit_item(request, item_id):
    """
    Updates an existing item. Only the item's owner is authorized to modify it.
    """
    item = get_object_or_404(Item, id=item_id)
    if item.owner_id != request.user.id:
        return JsonResponse(
            {'error': 'You do not have permission to edit this listing.'},
            status=403,
        )

    post_data = request.POST.copy()
    if 'is_available' not in post_data:
        post_data['is_available'] = 'true' if item.is_available else ''

    form = ItemForm(post_data, request.FILES, instance=item)
    if form.is_valid():
        updated_item = form.save()
        return JsonResponse({
            'message': 'Listing updated successfully!',
            'item': serialize_item(updated_item, request),
        })

    return JsonResponse(
        {
            'error': 'Validation failed. Please review your entries.',
            'errors': form.errors,
        },
        status=400,
    )


@require_http_methods(['POST', 'DELETE'])
@api_login_required
def api_delete_item(request, item_id):
    """Deletes an item after verifying ownership."""
    item = get_object_or_404(Item, id=item_id)
    if item.owner_id != request.user.id:
        return JsonResponse(
            {'error': 'You do not have permission to delete this listing.'},
            status=403,
        )

    title = item.title
    item.delete()
    return JsonResponse({'message': f'"{title}" was deleted.'})


@require_POST
@api_login_required
def api_toggle_availability(request, item_id):
    """Toggles is_available between True and False for the owner's item."""
    item = get_object_or_404(Item, id=item_id)
    if item.owner_id != request.user.id:
        return JsonResponse(
            {'error': 'You do not have permission to update this listing.'},
            status=403,
        )

    item.is_available = not item.is_available
    item.save(update_fields=['is_available'])
    status_label = 'available' if item.is_available else 'unavailable'
    return JsonResponse({
        'message': f'Listing marked as {status_label}.',
        'item': serialize_item(item, request),
    })


@require_POST
def api_contact_owner(request, item_id):
    """
    Saves an inquiry message to the database so interested users can contact
    the item owner without exposing the owner's email or phone number publicly.
    """
    item = get_object_or_404(Item, id=item_id)
    data, error_response = parse_json_body(request)
    if error_response:
        return error_response

    form = ContactMessageForm(data)
    if form.is_valid():
        inquiry = form.save(commit=False)
        inquiry.item = item
        if request.user.is_authenticated:
            inquiry.sender = request.user
        inquiry.save()
        return JsonResponse(
            {'message': 'Your message was sent securely to the owner!'},
            status=201,
        )

    return JsonResponse(
        {
            'error': 'Please fill in all fields accurately.',
            'errors': form.errors,
        },
        status=400,
    )


@require_GET
@api_login_required
def api_my_listings(request):
    """
    Returns all items created by the logged-in user along with any private
    inquiries received on their listings.
    """
    user_items = Item.objects.filter(owner=request.user).select_related('owner')
    items_data = [serialize_item(item, request) for item in user_items]

    inquiries = ContactMessage.objects.filter(item__owner=request.user).select_related('item')
    inquiries_data = [
        {
            'id': msg.id,
            'item_id': msg.item.id,
            'item_title': msg.item.title,
            'sender_name': msg.sender_name,
            'sender_contact': msg.sender_contact,
            'message': msg.message,
            'created_display': msg.created_at.strftime('%b %d, %Y %I:%M %p'),
        }
        for msg in inquiries
    ]

    return JsonResponse({
        'items': items_data,
        'inquiries': inquiries_data,
    })


# ==============================================================================
# Authentication & User Profile API Views (Django Session Auth)
# ==============================================================================

@require_POST
def api_register(request):
    """Registers a new user via Django's UserRegisterForm and starts a session."""
    data, error_response = parse_json_body(request)
    if error_response:
        return error_response

    form = UserRegisterForm(data)
    if form.is_valid():
        user = form.save()
        login(request, user)
        return JsonResponse(
            {
                'message': 'Account created successfully! Welcome to ReuseHub.',
                'user': serialize_user(user),
            },
            status=201,
        )

    return JsonResponse(
        {
            'error': 'Registration failed. Please fix the errors below.',
            'errors': form.errors,
        },
        status=400,
    )


@require_POST
def api_login(request):
    """Authenticates a user against Django's auth system and creates a session cookie."""
    data, error_response = parse_json_body(request)
    if error_response:
        return error_response

    username = (data.get('username') or '').strip()
    password = data.get('password') or ''

    if not username or not password:
        return JsonResponse(
            {'error': 'Both username and password are required.'},
            status=400,
        )

    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse(
            {'error': 'Invalid username or password. Please try again.'},
            status=401,
        )

    login(request, user)
    return JsonResponse({
        'message': f'Welcome back, {user.first_name or user.username}!',
        'user': serialize_user(user),
    })


@require_POST
def api_logout(request):
    """Logs out the current user and clears the Django session."""
    logout(request)
    return JsonResponse({'message': 'You have been logged out safely.'})


@require_GET
def api_current_user(request):
    """Checks whether the current browser session is authenticated."""
    if not request.user.is_authenticated:
        return JsonResponse({'authenticated': False, 'user': None})

    total_items = Item.objects.filter(owner=request.user).count()
    available_items = Item.objects.filter(owner=request.user, is_available=True).count()
    inquiries_count = ContactMessage.objects.filter(item__owner=request.user).count()

    user_data = serialize_user(request.user)
    user_data['stats'] = {
        'total_items': total_items,
        'available_items': available_items,
        'inquiries_count': inquiries_count,
    }
    return JsonResponse({'authenticated': True, 'user': user_data})


@require_POST
@api_login_required
def api_update_profile(request):
    """Allows logged-in users to update their own profile details."""
    data, error_response = parse_json_body(request)
    if error_response:
        return error_response

    first_name = (data.get('first_name') or '').strip()
    last_name = (data.get('last_name') or '').strip()
    email = (data.get('email') or '').strip().lower()

    if not first_name:
        return JsonResponse({'error': 'First name cannot be empty.'}, status=400)
    if not email or '@' not in email:
        return JsonResponse({'error': 'Please provide a valid email address.'}, status=400)

    request.user.first_name = first_name
    request.user.last_name = last_name
    request.user.email = email
    request.user.save(update_fields=['first_name', 'last_name', 'email'])

    return JsonResponse({
        'message': 'Profile updated successfully!',
        'user': serialize_user(request.user),
    })


# ==============================================================================
# Custom Error Handler
# ==============================================================================

def custom_404_view(request, exception=None):
    """Returns JSON 404 for API endpoints and an HTML 404 template for browser views."""
    if request.path.startswith('/api/'):
        return JsonResponse({'error': 'The requested resource was not found.'}, status=404)
    return render(request, 'marketplace/404.html', {'page_title': 'Page Not Found'}, status=404)


def serve_react_app(request):
    """Serves the compiled React SPA index.html when deployed as a single web service."""
    from django.conf import settings
    from django.http import HttpResponse

    index_path = settings.FRONTEND_DIST_DIR / 'index.html'
    if index_path.exists():
        return HttpResponse(index_path.read_text(encoding='utf-8'), content_type='text/html')
    return template_home_view(request)
