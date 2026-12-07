# ReuseHub — Give Things a Second Life

ReuseHub is a full-stack sustainability-themed marketplace built with **Django** (Python + SQLite) and **React.js** (JavaScript + React Router + Axios). Community members can list unused electronics, clothes, furniture, books, and home appliances to **Sell**, **Donate**, or **Exchange**.

---

## Folder Structure

```text
ReuseHub/
├── backend/                          # Django Backend (Project: reusehub, App: marketplace)
│   ├── manage.py
│   ├── requirements.txt
│   ├── db.sqlite3                    # SQLite database (auto-created & seeded)
│   ├── media/items/                  # Uploaded & seeded product images
│   ├── reusehub/
│   │   ├── settings.py               # Database, Installed Apps, CORS, CSRF, Media config
│   │   ├── urls.py                   # Root URL routing + 404 handler
│   │   └── wsgi.py / asgi.py
│   └── marketplace/
│       ├── models.py                 # Item & ContactMessage ORM models
│       ├── forms.py                  # ItemForm, ContactMessageForm, UserRegisterForm
│       ├── views.py                  # Django Template views & JSON API views
│       ├── urls.py                   # App-level routes
│       ├── admin.py                  # Django Admin registrations
│       ├── tests.py                  # Automated backend verification tests
│       ├── management/commands/
│       │   └── seed_data.py          # Populates sample items, users, and PNG images
│       └── templates/marketplace/    # DTL templates (base.html, home.html, item_form.html, etc.)
├── frontend/                         # React Frontend (Vite + React Router + Axios)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/axiosClient.js        # Axios with withCredentials & X-CSRFToken interceptor
│       ├── context/AuthContext.jsx   # Session auth state
│       ├── components/               # Navbar, Footer, ProductCard, CategoryCard, SearchBar, ProtectedRoute
│       └── pages/                    # Home, Explore, ProductDetails, AddItem, EditItem, MyListings, Auth, Profile, About
├── DJANGO_CONCEPTS.md                # Maps the 6 Django syllabus units to exact project files
└── README.md
```

---

## Setup & Execution Instructions

### 1. Start the Django Backend (Terminal 1)

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

- Django API & Template server runs at: **http://localhost:8000/**
- Django Template Language (DTL) home page: **http://localhost:8000/**
- Django Admin panel: **http://localhost:8000/admin/**

*(Optional)* Create a Django Admin superuser if you want to log in to `/admin/`:
```powershell
python manage.py createsuperuser
```

### 2. Start the React Frontend (Terminal 2)

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\frontend
npm install
npm run dev
```

- React Marketplace runs at: **http://localhost:5173/**

---

## Demo Login Credentials

Use these seeded credentials on the **Login** page (or register your own account):

- **Username:** `demo_user` (`Aarav Sharma`)
- **Password:** `ReuseHub123!`

*(Second seeded community user: `ananya_eco` (`Ananya Iyer`) / `ReuseHub123!`)*

---

## How CSRF & Session Authentication Work Between React & Django

1. In `backend/reusehub/settings.py`:
   - `CORS_ALLOW_CREDENTIALS = True` allows the browser to send cookies across ports (`5173` → `8000`).
   - `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` whitelist `http://localhost:5173` and `http://127.0.0.1:5173`.
   - `CSRF_COOKIE_HTTPONLY = False` allows Axios in JavaScript to read the `csrftoken` cookie.
2. In `frontend/src/api/axiosClient.js`:
   - `withCredentials: true` ensures the `sessionid` and `csrftoken` cookies are included on every call.
   - An Axios request interceptor automatically reads `csrftoken` (fetching `/api/csrf/` first if needed) and sets the `X-CSRFToken` header on every `POST`, `PUT`, `PATCH`, and `DELETE` request.
3. All protected routes (`Add Item`, `Edit Item`, `My Listings`, `Profile`) check session auth both in React (`ProtectedRoute.jsx`) and in Django (`@api_login_required` + owner authorization checks).

---

## Running Automated Tests

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\backend
python manage.py test
```

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\frontend
npm run build
```
