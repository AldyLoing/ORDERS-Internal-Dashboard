from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Q, Count
from django.utils import timezone
from datetime import datetime, timedelta

from core.models import Member, Project, ProjectMember, Payout, PayoutLine, Transaction, Event, Minutes
from core.services import calculate_payout, validate_project_members
from .serializers import (
    MemberSerializer, ProjectSerializer, ProjectCreateSerializer,
    PayoutSerializer, GeneratePayoutSerializer, TransactionSerializer,
    DashboardSummarySerializer, EventSerializer, MinutesSerializer
)


class MemberViewSet(viewsets.ModelViewSet):
    """ViewSet untuk Member"""
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = []  # Disabled for development
    
    @action(detail=True, methods=['get'])
    def profile(self, request, pk=None):
        """Get detailed profile dengan history"""
        member = self.get_object()
        
        # Get project history
        projects = Project.objects.filter(
            members__member=member
        ).order_by('-created_at')[:10]
        
        # Get recent payouts
        recent_payouts = PayoutLine.objects.filter(
            member=member
        ).select_related('payout__project').order_by('-payout__created_at')[:10]
        
        data = self.get_serializer(member).data
        data['recent_projects'] = ProjectSerializer(projects, many=True).data
        data['recent_payouts'] = [
            {
                'project': line.payout.project.title,
                'amount': line.amount,
                'date': line.payout.created_at
            }
            for line in recent_payouts
        ]
        
        return Response(data)


class ProjectViewSet(viewsets.ModelViewSet):
    """ViewSet untuk Project"""
    queryset = Project.objects.all().prefetch_related('members__member')
    permission_classes = []  # Disabled for development
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ProjectCreateSerializer
        return ProjectSerializer
    
    def perform_update(self, serializer):
        """Override update to auto-generate payout when status changed to 'done'"""
        instance = self.get_object()
        old_status = instance.status
        new_instance = serializer.save()
        
        # Auto-generate payout when project marked as done
        if old_status != 'done' and new_instance.status == 'done':
            self._auto_generate_payout(new_instance)
        
        return new_instance
    
    def _auto_generate_payout(self, project):
        """Automatically generate payout for completed project"""
        from core.services import calculate_payout
        
        # Check if payout already exists
        if project.payouts.exists():
            print(f"⚠️ Payout already exists for project: {project.title}")
            return
        
        try:
            # Prepare members data for calculation
            members_data = []
            for pm in project.members.all():
                members_data.append({
                    'id': pm.member.id,
                    'name': pm.member.name,
                    'weight': pm.weight
                })
            
            if not members_data:
                print(f"⚠️ No team members in project: {project.title}")
                return
            
            # Calculate payout with 10% fee
            payout_data = calculate_payout(
                total_value=project.value_total,
                members=members_data,
                fee_percent=0.10
            )
            
            print(f"💰 Calculating payout for: {project.title}")
            print(f"   Total: Rp {payout_data['total_value']:,}")
            print(f"   Fee (10%): Rp {payout_data['fee']:,}")
            print(f"   Net to team: Rp {payout_data['net']:,}")
            
            # Create payout
            payout = Payout.objects.create(
                project=project,
                total_amount=payout_data['total_value'],
                fee_percent=payout_data['fee_percent'],
                fee_amount=payout_data['fee'],
                net_amount=payout_data['net'],
                notes=f'Auto-generated payout for completed project: {project.title}'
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
                print(f"   ✓ {line_data['name']}: Rp {line_data['amount']:,}")
            
            # Create payout line for Kas ORDERS
            kas_line = payout_data['kas_line']
            PayoutLine.objects.create(
                payout=payout,
                member_id=None,
                amount=kas_line['amount'],
                weight=kas_line['weight'],
                is_kas_orders=True
            )
            
            # 🎯 IMPORTANT: Create transaction to add fee to Kas ORDERS
            transaction = Transaction.objects.create(
                transaction_type='in',
                amount=payout_data['fee'],
                source=f'Project Fee: {project.title}',
                description=f'10% fee from completed project "{project.title}" (Client: {project.client})',
                reference=f'PROJECT-{project.id}-PAYOUT-{payout.id}'
            )
            
            print(f"   ✅ Kas ORDERS: Rp {payout_data['fee']:,} (Transaction ID: {transaction.id})")
            print(f"✅ Payout successfully generated for project: {project.title}")
            
        except Exception as e:
            # Log error but don't fail the update
            print(f"❌ Error auto-generating payout: {str(e)}")
            import traceback
            traceback.print_exc()
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by period
        period = self.request.query_params.get('period')
        if period:
            queryset = queryset.filter(period__icontains=period)
        
        return queryset.order_by('-created_at')
    
    @action(detail=True, methods=['post'])
    def generate_payout(self, request, pk=None):
        """Generate pembagian hasil untuk project"""
        project = self.get_object()
        serializer = GeneratePayoutSerializer(data=request.data)
        
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        # Get project members
        project_members = ProjectMember.objects.filter(project=project)
        if not project_members.exists():
            return Response(
                {'error': 'Project tidak memiliki member'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Prepare members data untuk calculation
        members_data = [
            {
                'id': pm.member.id,
                'name': pm.member.name,
                'weight': pm.weight
            }
            for pm in project_members
        ]
        
        # Calculate payout
        try:
            result = calculate_payout(
                total_value=serializer.validated_data['total_amount'],
                members=members_data,
                fee_percent=serializer.validated_data.get('fee_percent', 0.10)
            )
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get current user's member profile
        member_profile = None
        if request.user.is_authenticated:
            member_profile = Member.objects.filter(user=request.user).first()
        
        # Create Payout record
        payout = Payout.objects.create(
            project=project,
            total_amount=result['total_value'],
            fee_percent=result['fee_percent'],
            fee_amount=result['fee'],
            net_amount=result['net'],
            notes=serializer.validated_data.get('notes', ''),
            created_by=member_profile
        )
        
        # Create PayoutLines for members
        for line in result['lines']:
            PayoutLine.objects.create(
                payout=payout,
                member_id=line['member_id'],
                amount=line['amount'],
                weight=line['weight'],
                is_kas_orders=False
            )
        
        # Create PayoutLine for Kas ORDERS
        PayoutLine.objects.create(
            payout=payout,
            member=None,
            amount=result['kas_line']['amount'],
            weight=result['kas_line']['weight'],
            is_kas_orders=True
        )
        
        # Create Transaction for Kas income
        Transaction.objects.create(
            transaction_type='in',
            amount=result['fee'],
            source=f"Fee dari {project.title}",
            description=f"Potongan 10% dari pembagian hasil project",
            payout=payout,
            created_by=member_profile
        )
        
        return Response(
            PayoutSerializer(payout).data,
            status=status.HTTP_201_CREATED
        )


class PayoutViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet untuk Payout (read-only)"""
    queryset = Payout.objects.all().select_related('project').prefetch_related('lines__member')
    serializer_class = PayoutSerializer
    permission_classes = []  # Disabled for development
    
    @action(detail=True, methods=['get'])
    def export(self, request, pk=None):
        """Export payout ke PDF/XLSX"""
        payout = self.get_object()
        format_type = request.query_params.get('format', 'pdf')
        
        # TODO: Implement actual PDF/XLSX generation
        # For now, return JSON data
        return Response({
            'message': f'Export to {format_type} not yet implemented',
            'payout_id': payout.id,
            'data': PayoutSerializer(payout).data
        })


class TransactionViewSet(viewsets.ModelViewSet):
    """ViewSet untuk Transaction (Kas ORDERS)"""
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    permission_classes = []  # Disabled for development
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by type
        trans_type = self.request.query_params.get('type')
        if trans_type:
            queryset = queryset.filter(transaction_type=trans_type)
        
        return queryset.order_by('-created_at')
    
    def perform_create(self, serializer):
        # Attach current user's member profile
        member_profile = None
        if self.request.user.is_authenticated:
            member_profile = Member.objects.filter(user=self.request.user).first()
        
        serializer.save(created_by=member_profile)


class DashboardViewSet(viewsets.ViewSet):
    """ViewSet untuk Dashboard Summary"""
    permission_classes = []  # Disabled for development
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get dashboard summary data"""
        current_year = timezone.now().year
        
        # Calculate Kas balance
        transactions = Transaction.objects.all()
        kas_balance = sum(
            t.amount if t.transaction_type == 'in' else -t.amount
            for t in transactions
        )
        
        # Active projects
        active_projects = Project.objects.filter(
            status__in=['draft', 'running']
        ).count()
        
        # Total revenue YTD
        total_revenue_ytd = Payout.objects.filter(
            created_at__year=current_year
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        # Total projects YTD
        total_projects_ytd = Project.objects.filter(
            created_at__year=current_year
        ).count()
        
        # Top contributors (berdasarkan total earnings)
        top_contributors = Member.objects.annotate(
            total_earned=Sum('payout_lines__amount')
        ).order_by('-total_earned')[:5]
        
        top_contributors_data = [
            {
                'id': m.id,
                'name': m.name,
                'total_earned': m.total_earned or 0,
                'project_count': m.project_count
            }
            for m in top_contributors
        ]
        
        # Recent payouts
        recent_payouts = Payout.objects.select_related('project').order_by('-created_at')[:5]
        
        data = {
            'kas_balance': kas_balance,
            'active_projects': active_projects,
            'total_revenue_ytd': total_revenue_ytd,
            'total_projects_ytd': total_projects_ytd,
            'top_contributors': top_contributors_data,
            'recent_payouts': PayoutSerializer(recent_payouts, many=True).data
        }
        
        return Response(data)


class EventViewSet(viewsets.ModelViewSet):
    """ViewSet untuk Event/Kegiatan"""
    queryset = Event.objects.all().prefetch_related('participants', 'project')
    serializer_class = EventSerializer
    permission_classes = []  # Disabled for development
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by date range
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        if start_date:
            queryset = queryset.filter(start_datetime__gte=start_date)
        if end_date:
            queryset = queryset.filter(start_datetime__lte=end_date)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by event type
        event_type = self.request.query_params.get('event_type')
        if event_type:
            queryset = queryset.filter(event_type=event_type)
        
        # Filter by project
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        return queryset.order_by('start_datetime')
    
    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """Get upcoming events (next 7 days)"""
        today = timezone.now()
        next_week = today + timedelta(days=7)
        events = self.get_queryset().filter(
            start_datetime__gte=today,
            start_datetime__lte=next_week,
            status='scheduled'
        )
        serializer = self.get_serializer(events, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def today(self, request):
        """Get today's events"""
        today = timezone.now().date()
        events = self.get_queryset().filter(
            start_datetime__date=today
        )
        serializer = self.get_serializer(events, many=True)
        return Response(serializer.data)


class MinutesViewSet(viewsets.ModelViewSet):
    """ViewSet untuk Notulensi/Minutes"""
    queryset = Minutes.objects.all().select_related('event').prefetch_related('attendees', 'absent')
    serializer_class = MinutesSerializer
    permission_classes = []  # Disabled for development
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by event
        event_id = self.request.query_params.get('event')
        if event_id:
            queryset = queryset.filter(event_id=event_id)
        
        return queryset.order_by('-created_at')
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        """Get recent minutes (last 10)"""
        minutes = self.get_queryset()[:10]
        serializer = self.get_serializer(minutes, many=True)
        return Response(serializer.data)
