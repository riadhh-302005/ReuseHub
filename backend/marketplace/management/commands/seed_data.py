"""
marketplace/management/commands/seed_data.py
Purpose: Populates the SQLite database with sample users, realistic marketplace
listings across all categories and listing types, and clean studio-style PNG
product images stored in media/items/.
Run with: python manage.py seed_data
"""

import os
from io import BytesIO

from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from marketplace.models import ContactMessage, Item


def make_product_image(kind, bg_hex, accent_hex):
    """
    Creates an 800x600 minimalist studio-style PNG illustration using Pillow
    so every seeded item has a clean, reliable local image served by Django.
    """
    width, height = 800, 600
    img = Image.new('RGB', (width, height), bg_hex)
    draw = ImageDraw.Draw(img)

    # Soft studio floor & subtle backdrop arch
    draw.ellipse([140, 60, 660, 560], fill='#FAF8F3')
    draw.ellipse([210, 465, 590, 515], fill='#E2DFD5')

    if kind == 'headphones':
        # Over-ear wireless headphones
        draw.arc([260, 140, 540, 420], start=180, end=360, fill='#1B4332', width=26)
        draw.rounded_rectangle([240, 275, 305, 415], radius=28, fill=accent_hex, outline='#1B4332', width=6)
        draw.rounded_rectangle([495, 275, 560, 415], radius=28, fill=accent_hex, outline='#1B4332', width=6)
        draw.rounded_rectangle([285, 295, 315, 395], radius=14, fill='#1B4332')
        draw.rounded_rectangle([485, 295, 515, 395], radius=14, fill='#1B4332')

    elif kind == 'jacket':
        # Vintage denim jacket silhouette
        draw.polygon([(280, 160), (520, 160), (595, 260), (545, 305), (505, 255), (505, 455), (295, 455), (295, 255), (255, 305), (205, 260)], fill=accent_hex, outline='#1E3A5F', width=5)
        draw.polygon([(350, 160), (400, 220), (450, 160)], fill='#FAF8F3', outline='#1E3A5F', width=4)
        draw.line([(400, 220), (400, 455)], fill='#1E3A5F', width=4)
        draw.rectangle([325, 260, 375, 315], outline='#93C5FD', width=3)
        draw.rectangle([425, 260, 475, 315], outline='#93C5FD', width=3)

    elif kind == 'bookshelf':
        # Solid oak 3-tier bookshelf
        draw.rounded_rectangle([260, 130, 540, 475], radius=12, fill='#B07D4F', outline='#7C4F28', width=6)
        draw.rectangle([280, 150, 520, 238], fill='#FAF8F3')
        draw.rectangle([280, 256, 520, 344], fill='#FAF8F3')
        draw.rectangle([280, 362, 520, 455], fill='#FAF8F3')
        # Books and plant on shelves
        draw.rectangle([298, 172, 324, 238], fill='#2D6A4F')
        draw.rectangle([326, 180, 350, 238], fill='#52B788')
        draw.rectangle([352, 165, 380, 238], fill='#D97706')
        draw.ellipse([440, 286, 495, 344], fill='#40916C')
        draw.rectangle([450, 316, 485, 344], fill='#C2784A')
        draw.rectangle([305, 385, 395, 455], fill='#1B4332')

    elif kind == 'books':
        # Stack of classic hardcover books
        draw.rounded_rectangle([240, 365, 560, 445], radius=12, fill='#1B4332')
        draw.rectangle([265, 380, 535, 430], fill='#F3EFE6')
        draw.rounded_rectangle([265, 285, 535, 362], radius=12, fill='#2D6A4F')
        draw.rectangle([288, 300, 512, 348], fill='#FAF8F3')
        draw.rounded_rectangle([290, 210, 510, 282], radius=12, fill=accent_hex)
        draw.rectangle([312, 224, 488, 268], fill='#FAF8F3')
        # Ribbon bookmark
        draw.polygon([(385, 210), (415, 210), (415, 465), (400, 445), (385, 465)], fill='#D97706')

    elif kind == 'kettle':
        # Matte sage pour-over electric kettle
        draw.rounded_rectangle([270, 420, 530, 458], radius=12, fill='#1F2937')
        draw.polygon([(325, 210), (475, 210), (500, 418), (300, 418)], fill=accent_hex, outline='#1B4332', width=5)
        draw.rounded_rectangle([355, 185, 445, 212], radius=8, fill='#1B4332')
        draw.ellipse([382, 162, 418, 190], fill='#8C5E3C')
        # Gooseneck spout & handle
        draw.line([(312, 365), (235, 245), (218, 250)], fill='#1B4332', width=14)
        draw.arc([450, 235, 555, 375], start=270, end=90, fill='#1F2937', width=16)

    elif kind == 'lamp':
        # Mid-century desk lamp
        draw.rounded_rectangle([320, 435, 480, 465], radius=12, fill='#8C5E3C')
        draw.line([(400, 435), (350, 300), (415, 200)], fill='#B07D4F', width=14)
        draw.chord([360, 155, 520, 295], start=195, end=355, fill=accent_hex, outline='#1B4332', width=5)
        draw.ellipse([420, 225, 465, 260], fill='#FEF08A')

    elif kind == 'keyboard':
        # Compact mechanical keyboard
        draw.rounded_rectangle([210, 250, 590, 420], radius=18, fill='#1B4332')
        draw.rounded_rectangle([226, 266, 574, 404], radius=12, fill='#F3EFE6')
        for row_idx, y in enumerate([282, 318, 354]):
            for x in range(240, 540, 44):
                fill_color = accent_hex if (row_idx == 0 and x == 240) or (row_idx == 2 and x > 480) else '#FFFFFF'
                draw.rounded_rectangle([x, y, x + 36, y + 28], radius=6, fill=fill_color, outline='#CBD5E1', width=2)

    elif kind == 'coat':
        # Wool winter trench coat
        draw.polygon([(310, 150), (490, 150), (575, 270), (525, 300), (495, 245), (515, 465), (285, 465), (305, 245), (275, 300), (225, 270)], fill=accent_hex, outline='#374151', width=5)
        draw.polygon([(355, 150), (400, 240), (445, 150)], fill='#FAF8F3', outline='#374151', width=4)
        draw.line([(312, 315), (488, 315)], fill='#374151', width=8)

    elif kind == 'kindle':
        # E-reader tablet with clean paper screen
        draw.rounded_rectangle([275, 130, 525, 465], radius=24, fill='#1F2937', outline='#111827', width=4)
        draw.rounded_rectangle([300, 158, 500, 412], radius=10, fill='#FAF8F3')
        for y in range(182, 380, 26):
            line_end = 475 if y != 364 else 420
            draw.line([(322, y), (line_end, y)], fill='#9CA3AF', width=5)
        draw.rounded_rectangle([365, 428, 435, 444], radius=6, fill=accent_hex)

    elif kind == 'chair':
        # Ergonomic study chair
        draw.rounded_rectangle([305, 135, 495, 305], radius=34, fill=accent_hex, outline='#1B4332', width=5)
        draw.rounded_rectangle([295, 320, 505, 360], radius=14, fill='#1B4332')
        draw.line([(295, 270), (295, 330)], fill='#374151', width=10)
        draw.line([(505, 270), (505, 330)], fill='#374151', width=10)
        draw.line([(400, 360), (400, 435)], fill='#374151', width=14)
        draw.line([(315, 455), (485, 455)], fill='#374151', width=10)
        draw.ellipse([305, 450, 330, 475], fill='#1F2937')
        draw.ellipse([470, 450, 495, 475], fill='#1F2937')

    elif kind == 'tech_books':
        # Coding & Django textbook stack
        draw.rounded_rectangle([245, 355, 555, 438], radius=12, fill='#1B4332')
        draw.rectangle([270, 372, 530, 422], fill='#FAF8F3')
        draw.rounded_rectangle([265, 268, 535, 350], radius=12, fill=accent_hex)
        draw.rectangle([288, 284, 512, 334], fill='#FAF8F3')
        draw.rounded_rectangle([290, 185, 510, 264], radius=12, fill='#D97706')
        draw.rectangle([312, 200, 488, 248], fill='#FAF8F3')

    elif kind == 'coffee_maker':
        # Compact filter coffee maker
        draw.rounded_rectangle([295, 165, 505, 455], radius=20, fill='#1F2937')
        draw.rounded_rectangle([320, 188, 480, 245], radius=10, fill=accent_hex)
        draw.rounded_rectangle([330, 295, 470, 425], radius=14, fill='#E5E7EB', outline='#374151', width=4)
        draw.rectangle([336, 355, 464, 420], fill='#5C3D2E')
        draw.arc([445, 315, 505, 395], start=270, end=90, fill='#111827', width=10)

    elif kind == 'kurta':
        # Handloom cotton kurta shirt
        draw.polygon([(310, 150), (490, 150), (575, 255), (530, 290), (490, 235), (490, 465), (310, 465), (310, 235), (270, 290), (225, 255)], fill=accent_hex, outline='#1B4332', width=5)
        draw.polygon([(365, 150), (400, 195), (435, 150)], fill='#FAF8F3', outline='#1B4332', width=4)
        draw.line([(400, 195), (400, 305)], fill='#1B4332', width=5)
        draw.ellipse([395, 220, 405, 230], fill='#FAF8F3')
        draw.ellipse([395, 250, 405, 260], fill='#FAF8F3')
        draw.ellipse([395, 280, 405, 290], fill='#FAF8F3')

    elif kind == 'bicycle':
        # City commuter bicycle
        draw.ellipse([215, 305, 355, 445], outline='#1F2937', width=12)
        draw.ellipse([445, 305, 585, 445], outline='#1F2937', width=12)
        draw.line([(285, 375), (385, 375), (465, 275), (345, 275), (285, 375)], fill=accent_hex, width=10)
        draw.line([(385, 375), (335, 240)], fill=accent_hex, width=10)
        draw.line([(515, 375), (455, 235)], fill=accent_hex, width=10)
        draw.line([(312, 238), (362, 238)], fill='#1F2937', width=12)
        draw.line([(435, 232), (482, 222)], fill='#1F2937', width=10)

    else:
        # Ceramic planter + indoor monstera plant ('Others')
        draw.polygon([(325, 305), (475, 305), (450, 460), (350, 460)], fill=accent_hex, outline='#1B4332', width=5)
        draw.ellipse([325, 290, 475, 322], fill='#D8F3DC', outline='#1B4332', width=4)
        draw.ellipse([270, 175, 395, 290], fill='#40916C')
        draw.ellipse([400, 165, 525, 280], fill='#52B788')
        draw.ellipse([345, 130, 455, 260], fill='#2D6A4F')

    buffer = BytesIO()
    img.save(buffer, format='PNG')
    return ContentFile(buffer.getvalue())


class Command(BaseCommand):
    help = 'Seeds the ReuseHub SQLite database with sample users, items, and images.'

    def handle(self, *args, **options):
        # 1. Create or update sample Indian community users
        demo_user, created_demo = User.objects.get_or_create(
            username='demo_user',
            defaults={
                'first_name': 'Aarav',
                'last_name': 'Sharma',
                'email': 'aarav.sharma@reusehub.in',
            },
        )
        demo_user.first_name = 'Aarav'
        demo_user.last_name = 'Sharma'
        demo_user.email = 'aarav.sharma@reusehub.in'
        if created_demo:
            demo_user.set_password('ReuseHub123!')
        demo_user.save()

        ananya_user, created_ananya = User.objects.get_or_create(
            username='ananya_eco',
            defaults={
                'first_name': 'Ananya',
                'last_name': 'Iyer',
                'email': 'ananya.iyer@reusehub.in',
            },
        )
        if created_ananya:
            ananya_user.set_password('ReuseHub123!')
            ananya_user.save()

        sample_items = [
            {
                'title': 'Wireless Noise-Cancelling Headphones',
                'description': 'Lightly used over-ear Bluetooth headphones with 30-hour battery life, carrying pouch, and USB-C cable. Great for quiet study sessions.',
                'category': 'Electronics',
                'listing_type': 'Sell',
                'price': '3499.00',
                'condition': 'Like New',
                'location': 'Powai, Mumbai',
                'owner': ananya_user,
                'img_kind': 'headphones',
                'bg': '#E8F3EC',
                'accent': '#52B788',
                'filename': 'headphones.jpg',
            },
            {
                'title': 'Vintage Indigo Denim Jacket (Size M)',
                'description': 'Classic medium-wash cotton denim jacket with brass buttons. Freshly laundered and ready for a second wardrobe.',
                'category': 'Clothes & Fashion',
                'listing_type': 'Exchange',
                'price': None,
                'condition': 'Good',
                'location': 'Indiranagar, Bengaluru',
                'owner': demo_user,
                'img_kind': 'jacket',
                'bg': '#EFECE4',
                'accent': '#3B6E9C',
                'filename': 'denim_jacket.jpg',
            },
            {
                'title': 'Arched Oak 3-Tier Compact Bookshelf',
                'description': 'Sturdy natural oak arched 3-tier shelving unit. Ideal for hostel rooms, apartments, or storing plants and textbooks.',
                'category': 'Furniture',
                'listing_type': 'Sell',
                'price': '2800.00',
                'condition': 'Good',
                'location': 'Kothrud, Pune',
                'owner': ananya_user,
                'img_kind': 'bookshelf',
                'bg': '#EAEFE8',
                'accent': '#B07D4F',
                'filename': 'bookshelf.jpg',
            },
            {
                'title': 'Bundle of 3 Hardcover Non-Fiction & Comic Books',
                'description': 'Donating a curated stack of clean hardcover books in great condition. No highlights or torn pages.',
                'category': 'Books',
                'listing_type': 'Donate',
                'price': None,
                'condition': 'Like New',
                'location': 'Hauz Khas, New Delhi',
                'owner': ananya_user,
                'img_kind': 'books',
                'bg': '#F2EDE2',
                'accent': '#40916C',
                'filename': 'classic_books.jpg',
            },
            {
                'title': 'Electric Kettle (1.7L)',
                'description': 'Fast-boiling 1.7L white electric kettle with water-level indicator and auto shut-off. Works flawlessly; upgrading to a larger family kettle.',
                'category': 'Home Appliances',
                'listing_type': 'Sell',
                'price': '1650.00',
                'condition': 'Like New',
                'location': 'Koramangala, Bengaluru',
                'owner': demo_user,
                'img_kind': 'kettle',
                'bg': '#E4EFE8',
                'accent': '#52B788',
                'filename': 'sage_kettle.jpg',
            },
            {
                'title': 'Vintage Metal Desk Lamp',
                'description': 'Warm curved-arm desk reading lamp in classic bronze finish. Donating to a student who needs cozy evening lighting.',
                'category': 'Furniture',
                'listing_type': 'Donate',
                'price': None,
                'condition': 'Good',
                'location': 'Jubilee Hills, Hyderabad',
                'owner': ananya_user,
                'img_kind': 'lamp',
                'bg': '#F3EFE6',
                'accent': '#D99B26',
                'filename': 'desk_lamp.jpg',
            },
            {
                'title': 'RGB Mechanical Gaming Keyboard',
                'description': 'Full-size mechanical keyboard with customizable RGB backlight and wrist rest. Open to trading for a USB-C hub or monitor stand.',
                'category': 'Electronics',
                'listing_type': 'Exchange',
                'price': None,
                'condition': 'Like New',
                'location': 'Adyar, Chennai',
                'owner': demo_user,
                'img_kind': 'keyboard',
                'bg': '#E6F0EA',
                'accent': '#52B788',
                'filename': 'mechanical_keyboard.jpg',
            },
            {
                'title': 'Beige Belted Trench Coat (Size M)',
                'description': 'Tailored light-beige belted trench coat worn only one season. Clean lining, all buttons intact.',
                'category': 'Clothes & Fashion',
                'listing_type': 'Sell',
                'price': '2400.00',
                'condition': 'Like New',
                'location': 'Sector 17, Chandigarh',
                'owner': ananya_user,
                'img_kind': 'coat',
                'bg': '#F4EFE8',
                'accent': '#C19A6B',
                'filename': 'wool_coat.jpg',
            },
            {
                'title': 'Potted Aloe Plant',
                'description': 'Healthy balcony aloe plant in a bright planter pot. Happy to donate to someone local who can pick it up.',
                'category': 'Others',
                'listing_type': 'Donate',
                'price': None,
                'condition': 'New',
                'location': 'Salt Lake, Kolkata',
                'owner': demo_user,
                'img_kind': 'plant',
                'bg': '#E8F2EA',
                'accent': '#D4A373',
                'filename': 'ceramic_planter.jpg',
            },
            {
                'title': 'Kindle Paperwhite E-Reader (10th Gen)',
                'description': 'Waterproof 8GB e-reader with glare-free display and sage fabric sleeve. Holds charge for weeks; ideal for hostel reading.',
                'category': 'Electronics',
                'listing_type': 'Sell',
                'price': '4200.00',
                'condition': 'Like New',
                'location': 'Whitefield, Bengaluru',
                'owner': demo_user,
                'img_kind': 'kindle',
                'bg': '#E8F3EC',
                'accent': '#52B788',
                'filename': 'kindle_ereader.jpg',
            },
            {
                'title': 'Ergonomic Mesh Study Chair',
                'description': 'Breathable high-back mesh chair with adjustable lumbar support and smooth wheels. Clean and sturdy for long study hours.',
                'category': 'Furniture',
                'listing_type': 'Sell',
                'price': '3200.00',
                'condition': 'Good',
                'location': 'Bandra West, Mumbai',
                'owner': demo_user,
                'img_kind': 'chair',
                'bg': '#EFECE4',
                'accent': '#40916C',
                'filename': 'study_chair.jpg',
            },
            {
                'title': 'Python, Django & Web Dev Textbook Set (3 Books)',
                'description': 'Complete set of college reference books covering Python, Django ORM/MVT, and modern JavaScript. Clean pages with minimal pencil notes.',
                'category': 'Books',
                'listing_type': 'Sell',
                'price': '650.00',
                'condition': 'Good',
                'location': 'Aundh, Pune',
                'owner': demo_user,
                'img_kind': 'tech_books',
                'bg': '#F2EDE2',
                'accent': '#2D6A4F',
                'filename': 'tech_books.jpg',
            },
            {
                'title': 'Compact Filter Coffee Maker',
                'description': '4-cup drip filter coffee maker with reusable mesh filter. Looking to exchange for a French press or mixer jar.',
                'category': 'Home Appliances',
                'listing_type': 'Exchange',
                'price': None,
                'condition': 'Like New',
                'location': 'Vasant Kunj, New Delhi',
                'owner': demo_user,
                'img_kind': 'coffee_maker',
                'bg': '#E4EFE8',
                'accent': '#52B788',
                'filename': 'coffee_maker.jpg',
            },
            {
                'title': 'Handloom Cream Kurta & Nehru Vest Set (Size L)',
                'description': 'Breathable off-white cotton kurta with matching churidar and handloom Nehru vest worn twice for a college fest. Freshly washed and ready to donate.',
                'category': 'Clothes & Fashion',
                'listing_type': 'Donate',
                'price': None,
                'condition': 'Like New',
                'location': 'Banjara Hills, Hyderabad',
                'owner': demo_user,
                'img_kind': 'kurta',
                'bg': '#E8F2EA',
                'accent': '#52B788',
                'filename': 'cotton_kurta.jpg',
            },
            {
                'title': '26-Inch City Commuter Bicycle',
                'description': 'Comfortable maroon city commuter bicycle with front basket rack, bell, mudguards, and rear carrier. Great for daily campus rides.',
                'category': 'Others',
                'listing_type': 'Sell',
                'price': '4800.00',
                'condition': 'Good',
                'location': 'Anna Nagar, Chennai',
                'owner': demo_user,
                'img_kind': 'bicycle',
                'bg': '#EAEFE8',
                'accent': '#2D6A4F',
                'filename': 'city_bicycle.jpg',
            },
        ]

        # Remove legacy seed titles so re-seeding stays clean without duplicates
        Item.objects.filter(
            title__in=[
                'Solid Oak 3-Tier Compact Bookshelf',
                'Solid Sheesham Wood 3-Tier Compact Bookshelf',
                'Bundle of 5 Design & Literature Hardcovers',
                'Sage Electric Pour-Over Kettle (1L)',
                'Mid-Century Brass & Wood Desk Lamp',
                'Compact 75% Mechanical Keyboard',
                'Camel Wool Blend Winter Coat (Size L)',
                'Ceramic Planter with Healthy Monstera Plant',
                'Handloom Cotton Kurta Set (Size L)',
            ]
        ).delete()
        User.objects.filter(username='maya_green').delete()

        created_count = 0
        for data in sample_items:
            item, created = Item.objects.update_or_create(
                title=data['title'],
                defaults={
                    'description': data['description'],
                    'category': data['category'],
                    'listing_type': data['listing_type'],
                    'price': data['price'],
                    'condition': data['condition'],
                    'location': data['location'],
                    'owner': data['owner'],
                    'is_available': True,
                },
            )
            disk_path = os.path.join(settings.MEDIA_ROOT, 'items', data['filename'])
            if os.path.exists(disk_path):
                item.image.name = f"items/{data['filename']}"
                item.save(update_fields=['image'])
            elif created or not item.image:
                img_content = make_product_image(data['img_kind'], data['bg'], data['accent'])
                item.image.save(data['filename'], img_content, save=True)
            if created:
                created_count += 1

        # Add one sample inquiry on demo_user's kettle so My Listings shows the inbox feature
        kettle = Item.objects.filter(title='Electric Kettle (1.7L)').first()
        if kettle:
            kettle.inquiries.all().delete()
            ContactMessage.objects.create(
                item=kettle,
                sender=ananya_user,
                sender_name='Ananya Iyer',
                sender_contact='Available for pickup after 6 PM near Koramangala BDA Complex',
                message='Namaste! Is this kettle still available? I can pick it up tomorrow evening.',
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Seed complete! Created {created_count} new items. '
                f'Demo login: demo_user / ReuseHub123!'
            )
        )
