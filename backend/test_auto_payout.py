#!/usr/bin/env python
"""
Test script untuk verifikasi auto-generate payout dan fee ke Kas ORDERS
"""
import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'orders_backend.settings')
django.setup()

from core.models import Project, Member, ProjectMember, Payout, Transaction
from django.db.models import Sum

def test_auto_payout():
    """Test auto-generate payout when project marked as done"""
    
    print("\n" + "="*60)
    print("🧪 TEST: Auto-Generate Payout & Fee ke Kas ORDERS")
    print("="*60)
    
    # Get or create test members
    member1, _ = Member.objects.get_or_create(
        name="Test Member 1",
        defaults={'email': 'test1@orders.com'}
    )
    member2, _ = Member.objects.get_or_create(
        name="Test Member 2",
        defaults={'email': 'test2@orders.com'}
    )
    
    print(f"\n📋 Test Members:")
    print(f"   - {member1.name} (ID: {member1.id})")
    print(f"   - {member2.name} (ID: {member2.id})")
    
    # Check Kas ORDERS balance before
    balance_before = Transaction.objects.aggregate(
        total_in=Sum('amount', filter=django.db.models.Q(transaction_type='in')),
        total_out=Sum('amount', filter=django.db.models.Q(transaction_type='out'))
    )
    kas_before = (balance_before['total_in'] or 0) - (balance_before['total_out'] or 0)
    
    print(f"\n💰 Kas ORDERS sebelum test:")
    print(f"   Saldo: Rp {kas_before:,}")
    
    # Create test project
    project = Project.objects.create(
        title="Test Project - Auto Payout",
        client="Test Client",
        value_total=10000000,  # Rp 10 juta
        status='running',  # Start as running
        period="2025-01"
    )
    
    # Add team members
    ProjectMember.objects.create(project=project, member=member1, role="Developer", weight=3)
    ProjectMember.objects.create(project=project, member=member2, role="Designer", weight=2)
    
    print(f"\n📁 Project created:")
    print(f"   Title: {project.title}")
    print(f"   Value: Rp {project.value_total:,}")
    print(f"   Status: {project.status}")
    print(f"   Team members: {project.members.count()}")
    
    # Check payout before marking as done
    payout_count_before = Payout.objects.filter(project=project).count()
    print(f"\n📊 Payout count before: {payout_count_before}")
    
    # Mark project as done (this should trigger auto-payout)
    print(f"\n🎯 Marking project as DONE...")
    project.status = 'done'
    project.save()
    
    # Refresh from database
    project.refresh_from_db()
    
    # Check payout after
    payout_count_after = Payout.objects.filter(project=project).count()
    print(f"📊 Payout count after: {payout_count_after}")
    
    if payout_count_after > payout_count_before:
        print("✅ Payout was auto-generated!")
        
        # Get the payout
        payout = Payout.objects.filter(project=project).latest('created_at')
        print(f"\n💸 Payout Details:")
        print(f"   ID: {payout.id}")
        print(f"   Total Amount: Rp {payout.total_amount:,}")
        print(f"   Fee (10%): Rp {payout.fee_amount:,}")
        print(f"   Net Amount: Rp {payout.net_amount:,}")
        print(f"   Lines: {payout.lines.count()}")
        
        # Show payout lines
        print(f"\n📋 Distribution:")
        for line in payout.lines.all():
            if line.is_kas_orders:
                print(f"   🏦 Kas ORDERS: Rp {line.amount:,} (10% fee)")
            else:
                print(f"   👤 {line.member.name}: Rp {line.amount:,} (weight: {line.weight})")
        
        # Check if transaction was created
        transaction = Transaction.objects.filter(
            transaction_type='in',
            reference__contains=f'PROJECT-{project.id}'
        ).first()
        
        if transaction:
            print(f"\n✅ Transaction to Kas ORDERS created!")
            print(f"   ID: {transaction.id}")
            print(f"   Type: {transaction.transaction_type}")
            print(f"   Amount: Rp {transaction.amount:,}")
            print(f"   Source: {transaction.source}")
            print(f"   Description: {transaction.description}")
        else:
            print(f"\n❌ Transaction NOT found!")
        
        # Check balance after
        balance_after = Transaction.objects.aggregate(
            total_in=Sum('amount', filter=django.db.models.Q(transaction_type='in')),
            total_out=Sum('amount', filter=django.db.models.Q(transaction_type='out'))
        )
        kas_after = (balance_after['total_in'] or 0) - (balance_after['total_out'] or 0)
        
        print(f"\n💰 Kas ORDERS setelah test:")
        print(f"   Saldo: Rp {kas_after:,}")
        print(f"   Perubahan: +Rp {kas_after - kas_before:,}")
        
        expected_fee = project.value_total * 0.10
        if kas_after - kas_before == expected_fee:
            print(f"\n✅ FEE MASUK DENGAN BENAR!")
            print(f"   Expected: Rp {expected_fee:,}")
            print(f"   Actual: Rp {kas_after - kas_before:,}")
        else:
            print(f"\n⚠️ Fee tidak sesuai!")
            print(f"   Expected: Rp {expected_fee:,}")
            print(f"   Actual: Rp {kas_after - kas_before:,}")
        
    else:
        print("❌ Payout was NOT auto-generated!")
    
    # Cleanup (optional - comment out to keep test data)
    print(f"\n🧹 Cleanup...")
    # project.delete()  # This will cascade delete payout and project members
    # Transaction.objects.filter(reference__contains=f'PROJECT-{project.id}').delete()
    print(f"   ⚠️ Test data kept for manual inspection")
    
    print("\n" + "="*60)
    print("✅ TEST COMPLETED")
    print("="*60 + "\n")

if __name__ == '__main__':
    test_auto_payout()
