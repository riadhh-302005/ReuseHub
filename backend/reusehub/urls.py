"""
reusehub/urls.py
Purpose: Root URL configuration for the ReuseHub Django project.
Connects Django Admin, the marketplace app URLs, media file serving,
optional single-server React SPA serving in production, and the 404 handler.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from marketplace.views import serve_react_app, template_home_view

urlpatterns = [
    # Built-in Django Admin site for managing users, items, and inquiries
    path('admin/', admin.site.urls),

    # Serve uploaded & seeded product images from MEDIA_ROOT
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]

if settings.SERVE_REACT_BUILD:
    # In single-server production (Render), keep Django Template home at /django/
    # and serve React at / and all client-side routes.
    urlpatterns += [
        path('django/', template_home_view, name='template_home_prod'),
        path('', serve_react_app, name='react_root'),
        path('', include('marketplace.urls')),
        re_path(r'^(?!api/|admin/|media/|static/|assets/|django/|add/|login/|logout/).*$', serve_react_app),
    ]
else:
    # Local development: Django Template Language at /, React dev server on :5173
    urlpatterns += [
        path('', include('marketplace.urls')),
    ]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Custom 404 handler (returns JSON for /api/... routes and HTML for browser routes)
handler404 = 'marketplace.views.custom_404_view'
