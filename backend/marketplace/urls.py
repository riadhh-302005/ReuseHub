"""
marketplace/urls.py
Purpose: App-level URL routing for the marketplace app.
Separates Django Template Language (DTL) pages from JSON API endpoints
used by the React frontend.
"""

from django.urls import path

from . import views

urlpatterns = [
    # ------------------------------------------------------------------
    # Django Template Language (DTL) Pages (Syllabus Demonstration)
    # ------------------------------------------------------------------
    path('', views.template_home_view, name='template_home'),
    path('add/', views.template_add_item_view, name='template_add_item'),
    path('login/', views.template_login_view, name='template_login'),
    path('logout/', views.template_logout_view, name='template_logout'),

    # ------------------------------------------------------------------
    # JSON API Endpoints for React + Axios
    # ------------------------------------------------------------------
    path('api/csrf/', views.get_csrf_token, name='api_csrf'),
    path('api/home/', views.api_home, name='api_home'),

    # Item CRUD & Search Endpoints (using <int:item_id> URL parameters)
    path('api/items/', views.api_item_list, name='api_item_list'),
    path('api/items/add/', views.api_add_item, name='api_add_item'),
    path('api/items/<int:item_id>/', views.api_item_detail, name='api_item_detail'),
    path('api/items/<int:item_id>/edit/', views.api_edit_item, name='api_edit_item'),
    path('api/items/<int:item_id>/delete/', views.api_delete_item, name='api_delete_item'),
    path(
        'api/items/<int:item_id>/toggle-availability/',
        views.api_toggle_availability,
        name='api_toggle_availability',
    ),
    path('api/items/<int:item_id>/contact/', views.api_contact_owner, name='api_contact_owner'),

    # User-specific listings
    path('api/my-listings/', views.api_my_listings, name='api_my_listings'),

    # Session-based Authentication Endpoints
    path('api/auth/register/', views.api_register, name='api_register'),
    path('api/auth/login/', views.api_login, name='api_login'),
    path('api/auth/logout/', views.api_logout, name='api_logout'),
    path('api/auth/me/', views.api_current_user, name='api_current_user'),
    path('api/auth/profile/', views.api_update_profile, name='api_update_profile'),
]
