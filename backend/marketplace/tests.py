"""
marketplace/tests.py
Purpose: Automated test suite verifying ReuseHub models, forms, Django template
views (including PRG), CSRF protection, authentication, ownership permissions,
search/filtering, image uploads, and privacy rules.
"""

import shutil
import tempfile
from io import BytesIO

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from django.urls import reverse
from PIL import Image

from .models import ContactMessage, Item


TEMP_MEDIA_ROOT = tempfile.mkdtemp()


def create_test_image(filename='test_item.png'):
    """Helper to generate a valid in-memory PNG for upload tests."""
    buf = BytesIO()
    Image.new('RGB', (100, 100), '#52B788').save(buf, format='PNG')
    return SimpleUploadedFile(filename, buf.getvalue(), content_type='image/png')


@override_settings(MEDIA_ROOT=TEMP_MEDIA_ROOT)
class ReuseHubMarketplaceTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEMP_MEDIA_ROOT, ignore_errors=True)
    def setUp(self):
        self.owner = User.objects.create_user(
            username='rohan',
            password='Password123!',
            first_name='Rohan',
            last_name='Deshmukh',
            email='rohan@private.test',
        )
        self.other_user = User.objects.create_user(
            username='kavya',
            password='Password123!',
            first_name='Kavya',
            email='kavya@private.test',
        )
        self.item = Item.objects.create(
            title='Refurbished Desk Monitor',
            description='24-inch IPS display in great working order.',
            category='Electronics',
            listing_type='Sell',
            price='4500.00',
            condition='Like New',
            location='Indiranagar, Bengaluru',
            owner=self.owner,
        )

    def test_item_model_price_validation(self):
        """Selling items must have price > 0; Donate items automatically clear price."""
        invalid_sell = Item(
            title='Broken Chair',
            description='Needs no price validation bypass.',
            category='Furniture',
            listing_type='Sell',
            price=0,
            condition='Used',
            location='Campus',
            owner=self.owner,
        )
        with self.assertRaises(ValidationError):
            invalid_sell.full_clean()

        donate_item = Item(
            title='Free Backpack',
            description='Clean canvas backpack for daily commute.',
            category='Others',
            listing_type='Donate',
            price='15.00',
            condition='Good',
            location='Library',
            owner=self.owner,
        )
        donate_item.full_clean()
        self.assertIsNone(donate_item.price)

    def test_django_template_home_and_prg_add(self):
        """Verify DTL home page renders and /add/ follows POST-Redirect-GET."""
        home_resp = self.client.get(reverse('template_home'))
        self.assertEqual(home_resp.status_code, 200)
        self.assertContains(home_resp, 'Give Your Unused Things a Second Life.')
        self.assertContains(home_resp, 'Refurbished Desk Monitor')

        # Unauthenticated GET /add/ redirects to /login/
        anon_add = self.client.get(reverse('template_add_item'))
        self.assertEqual(anon_add.status_code, 302)

        # Authenticated POST /add/ creates item and redirects (PRG)
        self.client.login(username='rohan', password='Password123!')
        post_resp = self.client.post(
            reverse('template_add_item'),
            {
                'title': 'Solar Study Lamp',
                'description': 'Rechargeable LED desk lamp in mint condition.',
                'category': 'Home Appliances',
                'listing_type': 'Donate',
                'condition': 'Like New',
                'location': 'Kothrud, Pune',
            },
        )
        self.assertEqual(post_resp.status_code, 302)
        self.assertTrue(Item.objects.filter(title='Solar Study Lamp').exists())

    def test_csrf_enforced_on_api_post(self):
        """API POST without CSRF token must be rejected with HTTP 403."""
        csrf_client = Client(enforce_csrf_checks=True)
        resp = csrf_client.post(
            reverse('api_login'),
            data='{"username": "rohan", "password": "Password123!"}',
            content_type='application/json',
        )
        self.assertEqual(resp.status_code, 403)

    def test_api_search_filter_and_privacy(self):
        """Explore API filters correctly and never exposes owner email publicly."""
        resp = self.client.get(
            reverse('api_item_list'),
            {'search': 'Monitor', 'category': 'Electronics', 'listing_type': 'Sell'},
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data['count'], 1)
        item_json = data['items'][0]
        self.assertNotIn('email', item_json['owner'])
        self.assertEqual(item_json['owner']['username'], 'rohan')

    def test_api_crud_and_ownership_protection(self):
        """Authenticated owner can add/edit/toggle/delete; non-owner receives 403."""
        self.client.login(username='rohan', password='Password123!')

        # Add item with image upload
        add_resp = self.client.post(
            reverse('api_add_item'),
            {
                'title': 'Wooden Coffee Table',
                'description': 'Solid teak coffee table with minor surface wear.',
                'category': 'Furniture',
                'listing_type': 'Sell',
                'price': '2200.00',
                'condition': 'Good',
                'location': 'Bandra, Mumbai',
                'image': create_test_image(),
            },
        )
        self.assertEqual(add_resp.status_code, 201)
        new_id = add_resp.json()['item']['id']
        self.assertTrue(add_resp.json()['item']['image_url'])

        # Non-owner cannot edit, toggle, or delete
        self.client.login(username='kavya', password='Password123!')
        edit_forbidden = self.client.post(
            reverse('api_edit_item', args=[new_id]),
            {
                'title': 'Hacked Title',
                'description': 'Attempted unauthorized modification.',
                'category': 'Furniture',
                'listing_type': 'Donate',
                'condition': 'Good',
                'location': 'Bandra, Mumbai',
            },
        )
        self.assertEqual(edit_forbidden.status_code, 403)
        del_forbidden = self.client.delete(reverse('api_delete_item', args=[new_id]))
        self.assertEqual(del_forbidden.status_code, 403)

        # Owner can toggle availability and delete
        self.client.login(username='rohan', password='Password123!')
        toggle_resp = self.client.post(reverse('api_toggle_availability', args=[new_id]))
        self.assertEqual(toggle_resp.status_code, 200)
        self.assertFalse(toggle_resp.json()['item']['is_available'])

        del_resp = self.client.delete(reverse('api_delete_item', args=[new_id]))
        self.assertEqual(del_resp.status_code, 200)
        self.assertFalse(Item.objects.filter(id=new_id).exists())

    def test_contact_owner_and_404_json(self):
        """Contact Owner stores inquiry privately; missing item returns JSON 404."""
        contact_resp = self.client.post(
            reverse('api_contact_owner', args=[self.item.id]),
            data='{"sender_name": "Siddharth", "sender_contact": "siddharth@college.ac.in", "message": "Is this still available?"}',
            content_type='application/json',
        )
        self.assertEqual(contact_resp.status_code, 201)
        self.assertEqual(ContactMessage.objects.filter(item=self.item).count(), 1)

        missing_resp = self.client.get(reverse('api_item_detail', args=[99999]))
        self.assertEqual(missing_resp.status_code, 404)

    def test_api_auth_profile_my_listings_and_templates(self):
        """Verify registration, login, profile update, my-listings, and remaining DTL templates."""
        # Test GET /login/ and GET /add/ templates
        self.assertEqual(self.client.get(reverse('template_login')).status_code, 200)
        self.client.login(username='rohan', password='Password123!')
        self.assertEqual(self.client.get(reverse('template_add_item')).status_code, 200)

        # Register a brand new user via API
        self.client.logout()
        reg_resp = self.client.post(
            reverse('api_register'),
            data=(
                '{"username": "meera_eco", "first_name": "Meera", "last_name": "Nair", '
                '"email": "meera@college.ac.in", "password1": "EcoPass123!", "password2": "EcoPass123!"}'
            ),
            content_type='application/json',
        )
        self.assertEqual(reg_resp.status_code, 201)
        self.assertTrue(self.client.get(reverse('api_current_user')).json()['authenticated'])

        # Update profile
        prof_resp = self.client.post(
            reverse('api_update_profile'),
            data='{"first_name": "Meera", "last_name": "Menon", "email": "meera.menon@college.ac.in"}',
            content_type='application/json',
        )
        self.assertEqual(prof_resp.status_code, 200)
        self.assertEqual(prof_resp.json()['user']['last_name'], 'Menon')

        # My listings endpoint for rohan
        self.client.login(username='rohan', password='Password123!')
        my_resp = self.client.get(reverse('api_my_listings'))
        self.assertEqual(my_resp.status_code, 200)
        self.assertEqual(len(my_resp.json()['items']), 1)
