from rest_framework import serializers
from core.models import Member, Project, ProjectMember, Payout, PayoutLine, Transaction, Event, Minutes


class MemberSerializer(serializers.ModelSerializer):
    total_earnings = serializers.IntegerField(read_only=True)
    project_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Member
        fields = [
            'id', 'name', 'email', 'roles', 'badges', 'avatar',
            'total_earnings', 'project_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class MemberSimpleSerializer(serializers.ModelSerializer):
    """Serializer sederhana untuk nested relationships"""
    class Meta:
        model = Member
        fields = ['id', 'name', 'email', 'avatar']


class ProjectMemberSerializer(serializers.ModelSerializer):
    member = MemberSimpleSerializer(read_only=True)
    member_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = ProjectMember
        fields = ['id', 'member', 'member_id', 'role', 'weight']


class ProjectSerializer(serializers.ModelSerializer):
    members = ProjectMemberSerializer(many=True, read_only=True)
    created_by = MemberSimpleSerializer(read_only=True)
    total_paid = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Project
        fields = [
            'id', 'title', 'client', 'value_total', 'currency', 'status',
            'deadline', 'period', 'notes', 'attachments', 'members',
            'created_by', 'total_paid', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class ProjectCreateSerializer(serializers.ModelSerializer):
    """Serializer untuk create project dengan members"""
    members = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        help_text="List of {'member_id': int, 'role': str, 'weight': float}"
    )
    
    class Meta:
        model = Project
        fields = [
            'title', 'client', 'value_total', 'currency', 'status',
            'deadline', 'period', 'notes', 'attachments', 'members'
        ]
    
    def create(self, validated_data):
        members_data = validated_data.pop('members')
        request = self.context.get('request')
        
        # Get or create member profile for user
        member_profile = None
        if request and request.user.is_authenticated:
            member_profile, _ = Member.objects.get_or_create(
                user=request.user,
                defaults={'name': request.user.get_full_name() or request.user.username}
            )
        
        project = Project.objects.create(
            **validated_data,
            created_by=member_profile
        )
        
        # Create project members
        for member_data in members_data:
            ProjectMember.objects.create(
                project=project,
                member_id=member_data['member_id'],
                role=member_data.get('role', 'Member'),
                weight=member_data.get('weight', 1.0)
            )
        
        return project


class PayoutLineSerializer(serializers.ModelSerializer):
    member = MemberSimpleSerializer(read_only=True)
    
    class Meta:
        model = PayoutLine
        fields = ['id', 'member', 'amount', 'weight', 'is_kas_orders']


class PayoutSerializer(serializers.ModelSerializer):
    lines = PayoutLineSerializer(many=True, read_only=True)
    project = ProjectSerializer(read_only=True)
    created_by = MemberSimpleSerializer(read_only=True)
    
    class Meta:
        model = Payout
        fields = [
            'id', 'project', 'total_amount', 'fee_percent', 'fee_amount',
            'net_amount', 'notes', 'lines', 'created_by', 'created_at'
        ]
        read_only_fields = ['created_at']


class GeneratePayoutSerializer(serializers.Serializer):
    """Serializer untuk generate payout"""
    total_amount = serializers.IntegerField(min_value=0)
    fee_percent = serializers.FloatField(default=0.10, min_value=0.0, max_value=1.0)
    notes = serializers.CharField(required=False, allow_blank=True)


class TransactionSerializer(serializers.ModelSerializer):
    created_by = MemberSimpleSerializer(read_only=True)
    
    class Meta:
        model = Transaction
        fields = [
            'id', 'transaction_type', 'amount', 'source', 'description',
            'reference', 'payout', 'created_by', 'created_at'
        ]
        read_only_fields = ['created_at']


class DashboardSummarySerializer(serializers.Serializer):
    """Serializer untuk dashboard summary"""
    kas_balance = serializers.IntegerField()
    active_projects = serializers.IntegerField()
    total_revenue_ytd = serializers.IntegerField()
    total_projects_ytd = serializers.IntegerField()
    top_contributors = serializers.ListField(
        child=serializers.DictField()
    )
    recent_payouts = PayoutSerializer(many=True)


class EventSerializer(serializers.ModelSerializer):
    """Serializer untuk Event/Kegiatan"""
    participants = MemberSimpleSerializer(many=True, read_only=True)
    participant_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    project_title = serializers.CharField(source='project.title', read_only=True)
    has_minutes = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'event_type', 
            'start_datetime', 'end_datetime', 'location',
            'participants', 'participant_ids', 'project', 'project_title',
            'status', 'reminder_sent', 'has_minutes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'reminder_sent']
    
    def get_has_minutes(self, obj):
        return hasattr(obj, 'minutes')
    
    def create(self, validated_data):
        participant_ids = validated_data.pop('participant_ids', [])
        event = Event.objects.create(**validated_data)
        if participant_ids:
            event.participants.set(participant_ids)
        return event
    
    def update(self, instance, validated_data):
        participant_ids = validated_data.pop('participant_ids', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if participant_ids is not None:
            instance.participants.set(participant_ids)
        return instance


class MinutesSerializer(serializers.ModelSerializer):
    """Serializer untuk Notulensi/Minutes"""
    event = EventSerializer(read_only=True)
    event_id = serializers.IntegerField(write_only=True)
    attendees = MemberSimpleSerializer(many=True, read_only=True)
    attendee_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    absent = MemberSimpleSerializer(many=True, read_only=True)
    absent_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Minutes
        fields = [
            'id', 'event', 'event_id',
            'attendees', 'attendee_ids', 'absent', 'absent_ids',
            'agenda', 'discussion', 'decisions',
            'action_items', 'next_meeting_date', 'next_meeting_agenda',
            'attachments', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def create(self, validated_data):
        attendee_ids = validated_data.pop('attendee_ids', [])
        absent_ids = validated_data.pop('absent_ids', [])
        minutes = Minutes.objects.create(**validated_data)
        if attendee_ids:
            minutes.attendees.set(attendee_ids)
        if absent_ids:
            minutes.absent.set(absent_ids)
        return minutes
    
    def update(self, instance, validated_data):
        attendee_ids = validated_data.pop('attendee_ids', None)
        absent_ids = validated_data.pop('absent_ids', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if attendee_ids is not None:
            instance.attendees.set(attendee_ids)
        if absent_ids is not None:
            instance.absent.set(absent_ids)
        return instance
