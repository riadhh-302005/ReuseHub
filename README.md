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

## Running Automated Tests

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\backend
python manage.py test
```

```powershell
cd C:\Users\riadh\OneDrive\Desktop\reactjs\ReuseHub\frontend
npm run build
```
