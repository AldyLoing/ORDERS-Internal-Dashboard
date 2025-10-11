"""
Django signals untuk auto-generate payout saat project selesai
"""
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from core.models import Project, Payout, PayoutLine, Transaction
from core.services import calculate_payout


@receiver(pre_save, sender=Project)
def track_project_status_change(sender, instance, **kwargs):
    """Track status changes before save"""
    if instance.pk:  # Only for existing projects
        try:
            old_instance = Project.objects.get(pk=instance.pk)
            instance._old_status = old_instance.status
        except Project.DoesNotExist:
            instance._old_status = None
    else:
        instance._old_status = None


@receiver(post_save, sender=Project)
def auto_generate_payout_on_completion(sender, instance, created, **kwargs):
    """
    Automatically generate payout when project status changed to 'done'
    """
    # Skip if this is a new project
    if created:
        return
    
    # Get old status from tracking
    old_status = getattr(instance, '_old_status', None)
    
    # Only trigger if status changed from non-done to done
    if old_status != 'done' and instance.status == 'done':
        print(f"\n🎯 Project marked as DONE: {instance.title}")
        print(f"   Triggering auto-payout generation...")
        
        # Check if payout already exists
        if instance.payouts.exists():
            print(f"   ⚠️ Payout already exists, skipping...")
            return
        
        try:
            # Prepare members data
            members_data = []
            for pm in instance.members.all():
                members_data.append({
                    'id': pm.member.id,
                    'name': pm.member.name,
                    'weight': pm.weight
                })
            
            if not members_data:
                print(f"   ⚠️ No team members, cannot generate payout")
                return
            
            # Calculate payout with 10% fee
            payout_data = calculate_payout(
                total_value=instance.value_total,
                members=members_data,
                fee_percent=0.10
            )
            
            print(f"   💰 Calculations:")
            print(f"      Total: Rp {payout_data['total_value']:,}")
            print(f"      Fee (10%): Rp {payout_data['fee']:,}")
            print(f"      Net to team: Rp {payout_data['net']:,}")
            
            # Create payout record
            payout = Payout.objects.create(
                project=instance,
                total_amount=payout_data['total_value'],
                fee_percent=payout_data['fee_percent'],
                fee_amount=payout_data['fee'],
                net_amount=payout_data['net'],
                notes=f'Auto-generated payout for completed project: {instance.title}'
            )
            
            # Create payout lines for team members
            for line_data in payout_data['lines']:
                PayoutLine.objects.create(
                    payout=payout,
                    member_id=line_data['member_id'],
                    amount=line_data['amount'],
                    weight=line_data['weight'],
                    is_kas_orders=False
                )
                print(f"      ✓ {line_data['name']}: Rp {line_data['amount']:,}")
            
            # Create payout line for Kas ORDERS
            kas_line = payout_data['kas_line']
            PayoutLine.objects.create(
                payout=payout,
                member_id=None,
                amount=kas_line['amount'],
                weight=kas_line['weight'],
                is_kas_orders=True
            )
            
            # 🎯 CRITICAL: Create transaction to add fee to Kas ORDERS
            transaction = Transaction.objects.create(
                transaction_type='in',
                amount=payout_data['fee'],
                source=f'Project Fee: {instance.title}',
                description=f'10% fee from completed project "{instance.title}" (Client: {instance.client})',
                reference=f'PROJECT-{instance.id}-PAYOUT-{payout.id}'
            )
            
            print(f"      ✅ Kas ORDERS: Rp {payout_data['fee']:,} (Transaction ID: {transaction.id})")
            print(f"   ✅ Payout successfully generated (ID: {payout.id})")
            
        except Exception as e:
            print(f"   ❌ Error generating payout: {str(e)}")
            import traceback
            traceback.print_exc()
