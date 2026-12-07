# Django Syllabus Concepts Implemented in ReuseHub

This guide maps each of the six Django syllabus units to the exact files, classes, and functions inside **ReuseHub** so you can easily review and explain every concept.

---

## Unit 1: Django Introduction, Project Setup & MVT Architecture

- **Project & App Separation**:
  - Project folder: `backend/reusehub/` (holds global settings and root URLs).
  - App folder: `backend/marketplace/` (encapsulates all marketplace models, forms, views, templates, and URLs).
  - Registered in `INSTALLED_APPS` inside `backend/reusehub/settings.py`.
- **MVT (Model–View–Template) Pattern**:
  - **Model**: `Item` and `ContactMessage` in `backend/marketplace/models.py`.
  - **View**: Request handlers in `backend/marketplace/views.py`.
  - **Template**: HTML pages in `backend/marketplace/templates/marketplace/base.html` and `home.html` (plus React UI consuming JSON views).
- **Configuration Files**:
  - `backend/manage.py`: Command-line utility (`runserver`, `makemigrations`, `migrate`, `test`, `seed_data`).
  - `backend/reusehub/settings.py`: `BASE_DIR`, `DEBUG`, `ALLOWED_HOSTS`, `MIDDLEWARE`, `TEMPLATES`, `DATABASES`, `STATIC_URL`, `MEDIA_URL`, `MEDIA_ROOT`.

---

## Unit 2: URLs, Views, HTTP Methods & Error Handling

- **Project vs. App URLs**:
  - Root router `backend/reusehub/urls.py` delegates to app router using `path('', include('marketplace.urls'))`.
  - App router `backend/marketplace/urls.py` maps both DTL pages and `/api/...` routes.
- **URL Parameters**:
  - `path('api/items/<int:item_id>/', views.api_item_detail)` captures integer IDs from the URL and passes `item_id` into view functions.
- **HTTP Method Decorators**:
  - `@require_GET`, `@require_POST`, and `@require_http_methods(['POST', 'PUT'])` in `backend/marketplace/views.py`.
- **404 & Error Handling**:
  - `get_object_or_404(Item, id=item_id)` safely raises a 404 when a product ID does not exist.
  - Custom `handler404 = 'marketplace.views.custom_404_view'` in `backend/reusehub/urls.py` returns JSON `404` for `/api/...` routes and renders `marketplace/templates/marketplace/404.html` for standard browser routes.

---

## Unit 3: Django Template Language (DTL)

Demonstrated directly in `backend/marketplace/templates/marketplace/`:

- **Template Inheritance**:
  - `base.html` defines `{% block title %}`, `{% block extra_css %}`, and `{% block content %}`.
  - `home.html`, `item_form.html`, `login.html`, and `404.html` inherit from it using `{% extends "marketplace/base.html" %}`.
- **Context Variables & Filters**:
  - `{{ site_tagline }}`, `{{ total_items }}`, `{{ item.title }}`, `{{ item.description|truncatewords:16 }}`.
- **Loops & Empty Handling**:
  - `{% for item in recent_items %} ... {% empty %} ... {% endfor %}` in `home.html`.
- **Conditional Statements**:
  - `{% if item.listing_type == 'Sell' %} ... {% else %} ... {% endif %}` and `{% if user.is_authenticated %}` in `base.html` and `home.html`.
- **Built-in Template Tags**:
  - `{% url 'template_home' %}`, `{% url 'template_add_item' %}`, `{% csrf_token %}`.

---

## Unit 4: Models, SQLite Database, ORM & Django Admin

- **SQLite Configuration**:
  - Configured in `DATABASES` inside `backend/reusehub/settings.py` using `django.db.backends.sqlite3` (`backend/db.sqlite3`).
- **Models, Field Types, Choices & Defaults**:
  - `Item` model in `backend/marketplace/models.py` uses `CharField`, `TextField`, `DecimalField`, `ImageField`, `DateTimeField(auto_now_add=True)`, `BooleanField(default=True)`, `choices=...`, and model-level `clean()` validation.
- **ForeignKey Relationships**:
  - `Item.owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='items')`
  - `ContactMessage.item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='inquiries')`
- **Migrations**:
  - Generated and applied via `python manage.py makemigrations` and `python manage.py migrate` (`backend/marketplace/migrations/0001_initial.py`).
- **Django ORM Queries**:
  - `.filter()`, `.exclude()`, `.select_related('owner')`, `Q(...)` multi-field search, `Count('id')` aggregation, `.order_by(F('price').asc(nulls_last=True))`, `.create()`, `.save()`, and `.delete()` in `backend/marketplace/views.py`.
- **Django Admin**:
  - `ItemAdmin` and `ContactMessageAdmin` registered in `backend/marketplace/admin.py` with `list_display`, `list_filter`, `search_fields`, and `list_editable`.

---

## Unit 5: Forms, ModelForms, CSRF, Messages & POST-Redirect-GET

- **ModelForms**:
  - `ItemForm` and `ContactMessageForm` in `backend/marketplace/forms.py` automatically map model fields, choices, and `clean()` validation.
  - Custom field validators (`clean_title`, `clean_description`, `clean_location`) provide clean error messages.
- **GET & POST Handling + PRG Pattern**:
  - `template_add_item_view` in `backend/marketplace/views.py` renders `ItemForm` on `GET`, validates `ItemForm(post_data, request.FILES)` on `POST`, attaches `owner = request.user`, emits `messages.success(...)`, and returns `redirect('template_home')` (POST-Redirect-GET).
- **CSRF Protection**:
  - Enabled globally via `django.middleware.csrf.CsrfViewMiddleware` in `settings.py`.
  - Used via `{% csrf_token %}` in HTML forms and via `X-CSRFToken` header + `/api/csrf/` in React (`frontend/src/api/axiosClient.js`).

---

## Unit 6: Authentication, Sessions, Permissions & Media Handling

- **Built-in Authentication System**:
  - Uses `django.contrib.auth.models.User`, `UserCreationForm` (`UserRegisterForm`), `AuthenticationForm`, `authenticate()`, `login()`, and `logout()` in `backend/marketplace/views.py`.
- **Session-Based Authentication**:
  - `SessionMiddleware` stores the user's session in SQLite (`django_session` table) and sets the `sessionid` cookie.
- **Access Control & Ownership Checks**:
  - Template views use `@login_required`.
  - API views use `@api_login_required` (returning HTTP `401` JSON).
  - `api_edit_item`, `api_delete_item`, and `api_toggle_availability` verify `item.owner_id == request.user.id` and return HTTP `403` if another user attempts modification.
  - Owner email and phone numbers are never exposed by `serialize_item()`.
- **Image Uploads (`MEDIA_URL` / `MEDIA_ROOT`)**:
  - `Item.image` saves uploaded files to `backend/media/items/` and serves them in development via `static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)` in `backend/reusehub/urls.py`.
