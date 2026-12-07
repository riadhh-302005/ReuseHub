"""
reusehub/settings.py
Purpose: Main Django configuration file for the ReuseHub project.
Covers installed apps, middleware (including CORS and CSRF), templates,
SQLite database configuration, media uploads, and session cookie settings.
"""

import os
from pathlib import Path

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# SECURITY WARNING: Keep the secret key secret in production!
# Used by Django for cryptographic signing (sessions, CSRF tokens, etc.).
SECRET_KEY = os.environ.get(
    'DJANGO_SECRET_KEY',
    'django-insecure-reusehub-dev-key-change-in-production',
)

# SECURITY WARNING: Do not run with debug turned on in production!
DEBUG = os.environ.get('DJANGO_DEBUG', 'True').lower() in ('1', 'true', 'yes')

ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')
    if h.strip()
]

# When True (used in single-server production like Render), Django serves the built React SPA at /
SERVE_REACT_BUILD = os.environ.get('SERVE_REACT_BUILD', 'False').lower() in ('1', 'true', 'yes')


# Application definition: register built-in Django apps, third-party apps, and our marketplace app.
INSTALLED_APPS = [
    'django.contrib.admin',          # Django Admin interface
    'django.contrib.auth',           # Built-in User authentication & permissions
    'django.contrib.contenttypes',   # Content types framework for models
    'django.contrib.sessions',       # Session-based authentication support
    'django.contrib.messages',       # Flash messages framework (used with PRG pattern)
    'django.contrib.staticfiles',    # Static CSS/JS/image serving
    'corsheaders',                   # Enables Cross-Origin Resource Sharing for React frontend
    'marketplace',                   # Our ReuseHub marketplace Django app
]

# Middleware executes on every request/response cycle in order.
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',          # Must come before CommonMiddleware
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',     # Serves static/React build files in production
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',      # Protects POST/PUT/DELETE forms & APIs from CSRF
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'reusehub.urls'

# Django Template Language (DTL) configuration
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,  # Automatically looks inside marketplace/templates/
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'reusehub.wsgi.application'


# Database configuration: SQLite (stored as db.sqlite3 in the backend folder)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


# Password validation rules for Django's built-in User registration
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# Static files (CSS, JavaScript, Images bundled with Django templates & React build)
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
FRONTEND_DIST_DIR = BASE_DIR.parent / 'frontend' / 'dist'
STATICFILES_DIRS = [FRONTEND_DIST_DIR] if FRONTEND_DIST_DIR.exists() else []
WHITENOISE_ROOT = FRONTEND_DIST_DIR if (SERVE_REACT_BUILD and FRONTEND_DIST_DIR.exists()) else None

# Media files (User-uploaded product images stored in backend/media/)
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Login redirect URL for Django template views using @login_required
LOGIN_URL = '/login/'
LOGIN_REDIRECT_URL = '/'

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# ==============================================================================
# CORS & CSRF Configuration for React + Axios Session Authentication
# ==============================================================================
# Allow the React development server (Vite on 5173 or CRA on 3000) to make requests.
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
] + [
    origin.strip()
    for origin in os.environ.get('CORS_ALLOWED_ORIGINS', '').split(',')
    if origin.strip()
]

# Required so Axios can send and receive Django session & CSRF cookies across origins.
CORS_ALLOW_CREDENTIALS = True

# Allow Axios to read the 'csrftoken' cookie and send it back in the 'X-CSRFToken' header.
CSRF_TRUSTED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://*.onrender.com',
] + [
    origin.strip()
    for origin in os.environ.get('CSRF_TRUSTED_ORIGINS', '').split(',')
    if origin.strip()
]
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SAMESITE = 'Lax'
