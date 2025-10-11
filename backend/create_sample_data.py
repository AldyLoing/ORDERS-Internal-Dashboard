"""
Script untuk membuat sample data untuk testing
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'orders_backend.settings')
django.setup()

from core.models import Member

# Buat sample members
members_data = [
    {
        'name': 'Ahmad Rizki',
        'email': 'ahmad@orders.com',
        'roles': ['leader', 'developer'],
        'badges': ['⭐', '🏆']
    },
    {
        'name': 'Siti Nurhaliza',
        'email': 'siti@orders.com',
        'roles': ['pm', 'designer'],
        'badges': ['💎']
    },
    {
        'name': 'Budi Santoso',
        'email': 'budi@orders.com',
        'roles': ['developer'],
        'badges': ['🚀']
    },
    {
        'name': 'Dewi Lestari',
        'email': 'dewi@orders.com',
        'roles': ['finance'],
        'badges': ['💰']
    },
    {
        'name': 'Eko Prasetyo',
        'email': 'eko@orders.com',
        'roles': ['developer', 'designer'],
        'badges': ['🎨', '💻']
    },
]

print("🧠 ORDERS - Membuat Sample Data")
print("=" * 50)

for member_data in members_data:
    member, created = Member.objects.get_or_create(
        name=member_data['name'],
        defaults={
            'email': member_data['email'],
            'roles': member_data['roles'],
            'badges': member_data['badges']
        }
    )
    if created:
        print(f"✅ Membuat member: {member.name}")
    else:
        print(f"ℹ️  Member sudah ada: {member.name}")

print("\n" + "=" * 50)
print(f"✨ Total Members: {Member.objects.count()}")
print("✅ Sample data berhasil dibuat!")
