from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator


class Member(models.Model):
    """Model untuk anggota tim ORDERS"""
    ROLE_CHOICES = [
        ('leader', 'Leader'),
        ('pm', 'Project Manager'),
        ('finance', 'Finance'),
        ('developer', 'Developer'),
        ('designer', 'Designer'),
        ('member', 'Member'),
    ]
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        null=True, 
        blank=True,
        related_name='member_profile'
    )
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True, null=True)
    roles = models.JSONField(default=list, help_text="List of roles: ['leader', 'developer', etc]")
    badges = models.JSONField(default=list, help_text="Achievement badges")
    avatar = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    @property
    def total_earnings(self):
        """Total pendapatan dari semua payout"""
        from django.db.models import Sum
        result = self.payout_lines.aggregate(total=Sum('amount'))
        return result['total'] or 0
    
    @property
    def project_count(self):
        """Jumlah proyek yang pernah diikuti"""
        return self.project_memberships.count()


class Project(models.Model):
    """Model untuk proyek ORDERS"""
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('running', 'Berjalan'),
        ('done', 'Selesai'),
        ('cancelled', 'Dibatalkan'),
    ]
    
    title = models.CharField(max_length=300)
    client = models.CharField(max_length=200)
    value_total = models.BigIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Total nilai proyek dalam Rupiah"
    )
    currency = models.CharField(max_length=3, default='IDR')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    deadline = models.DateField(null=True, blank=True)
    period = models.CharField(max_length=50, blank=True, help_text="e.g., Q1 2025, Jan 2025")
    notes = models.TextField(blank=True)
    attachments = models.JSONField(
        default=list, 
        help_text="List of attachment links/URLs"
    )
    
    created_by = models.ForeignKey(
        Member, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='created_projects'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.client}"
    
    @property
    def total_paid(self):
        """Total yang sudah dibayarkan melalui payout"""
        from django.db.models import Sum
        result = self.payouts.aggregate(total=Sum('total_amount'))
        return result['total'] or 0


class ProjectMember(models.Model):
    """Model untuk anggota yang terlibat dalam proyek"""
    project = models.ForeignKey(
        Project, 
        on_delete=models.CASCADE, 
        related_name='members'
    )
    member = models.ForeignKey(
        Member, 
        on_delete=models.CASCADE, 
        related_name='project_memberships'
    )
    role = models.CharField(max_length=100, help_text="e.g., Lead Developer, Designer")
    weight = models.FloatField(
        default=1.0,
        validators=[MinValueValidator(0.0)],
        help_text="Bobot kontribusi (1.0 = full, 0.5 = half, dll)"
    )
    
    class Meta:
        unique_together = ['project', 'member']
        ordering = ['-weight', 'member__name']
    
    def __str__(self):
        return f"{self.member.name} - {self.project.title} ({self.weight})"


class Payout(models.Model):
    """Model untuk pembagian hasil proyek"""
    project = models.ForeignKey(
        Project, 
        on_delete=models.CASCADE, 
        related_name='payouts'
    )
    total_amount = models.BigIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Total amount to distribute"
    )
    fee_percent = models.FloatField(
        default=0.10,
        validators=[MinValueValidator(0.0)],
        help_text="Fee percentage for Kas ORDERS (0.10 = 10%)"
    )
    fee_amount = models.BigIntegerField(validators=[MinValueValidator(0)])
    net_amount = models.BigIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Amount after fee deduction"
    )
    notes = models.TextField(blank=True)
    
    created_by = models.ForeignKey(
        Member, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='created_payouts'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Payout for {self.project.title} - Rp {self.total_amount:,}"


class PayoutLine(models.Model):
    """Model untuk detail pembagian per anggota"""
    payout = models.ForeignKey(
        Payout, 
        on_delete=models.CASCADE, 
        related_name='lines'
    )
    member = models.ForeignKey(
        Member, 
        on_delete=models.SET_NULL, 
        null=True,
        blank=True,
        related_name='payout_lines',
        help_text="Null jika ini adalah line untuk Kas ORDERS"
    )
    amount = models.BigIntegerField(validators=[MinValueValidator(0)])
    weight = models.FloatField(validators=[MinValueValidator(0.0)])
    is_kas_orders = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-amount']
    
    def __str__(self):
        target = "Kas ORDERS" if self.is_kas_orders else self.member.name if self.member else "Unknown"
        return f"{target}: Rp {self.amount:,}"


class Transaction(models.Model):
    """Model untuk transaksi kas ORDERS (pemasukan/pengeluaran)"""
    TYPE_CHOICES = [
        ('in', 'Pemasukan'),
        ('out', 'Pengeluaran'),
    ]
    
    transaction_type = models.CharField(max_length=3, choices=TYPE_CHOICES)
    amount = models.BigIntegerField(validators=[MinValueValidator(0)])
    source = models.CharField(max_length=200, help_text="Sumber/tujuan transaksi")
    description = models.TextField(blank=True)
    reference = models.CharField(max_length=100, blank=True, help_text="No. invoice/reference")
    
    payout = models.ForeignKey(
        Payout,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='transactions'
    )
    
    created_by = models.ForeignKey(
        Member,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_transactions'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        type_label = 'IN' if self.transaction_type == 'in' else 'OUT'
        return f"[{type_label}] Rp {self.amount:,} - {self.source}"


class AuditLog(models.Model):
    """Model untuk audit trail"""
    entity = models.CharField(max_length=100, help_text="Model name (Project, Payout, etc)")
    entity_id = models.IntegerField()
    action = models.CharField(max_length=50, help_text="created, updated, deleted, etc")
    data = models.JSONField(default=dict, help_text="Snapshot or changes")
    
    by_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audit_logs'
    )
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['entity', 'entity_id']),
            models.Index(fields=['-timestamp']),
        ]
    
    def __str__(self):
        return f"{self.entity}#{self.entity_id} - {self.action} at {self.timestamp}"


class Event(models.Model):
    """Model untuk kegiatan/event tim"""
    EVENT_TYPE_CHOICES = [
        ('meeting', 'Meeting'),
        ('workshop', 'Workshop'),
        ('discussion', 'Diskusi'),
        ('deadline', 'Deadline'),
        ('presentation', 'Presentasi'),
        ('review', 'Review'),
        ('other', 'Lainnya'),
    ]
    
    title = models.CharField(max_length=255, help_text="Judul kegiatan")
    description = models.TextField(blank=True, help_text="Deskripsi kegiatan")
    event_type = models.CharField(max_length=50, choices=EVENT_TYPE_CHOICES, default='meeting')
    
    # Schedule
    start_datetime = models.DateTimeField(help_text="Waktu mulai")
    end_datetime = models.DateTimeField(help_text="Waktu selesai")
    location = models.CharField(max_length=255, blank=True, help_text="Lokasi (fisik atau online link)")
    
    # Participants
    participants = models.ManyToManyField(
        Member,
        related_name='events',
        blank=True,
        help_text="Peserta kegiatan"
    )
    
    # Related to project (optional)
    project = models.ForeignKey(
        Project,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='events',
        help_text="Terkait dengan proyek tertentu"
    )
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=[
            ('scheduled', 'Terjadwal'),
            ('ongoing', 'Sedang Berlangsung'),
            ('completed', 'Selesai'),
            ('cancelled', 'Dibatalkan'),
        ],
        default='scheduled'
    )
    
    # Reminder
    reminder_sent = models.BooleanField(default=False)
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_events'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-start_datetime']
        indexes = [
            models.Index(fields=['start_datetime']),
            models.Index(fields=['status']),
            models.Index(fields=['event_type']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.start_datetime.strftime('%d/%m/%Y %H:%M')}"


class Minutes(models.Model):
    """Model untuk notulensi/minutes of meeting"""
    event = models.OneToOneField(
        Event,
        on_delete=models.CASCADE,
        related_name='minutes',
        help_text="Kegiatan yang dinotulensi"
    )
    
    # Meeting details
    attendees = models.ManyToManyField(
        Member,
        related_name='attended_meetings',
        help_text="Yang hadir"
    )
    absent = models.ManyToManyField(
        Member,
        related_name='absent_meetings',
        blank=True,
        help_text="Yang tidak hadir"
    )
    
    # Notes
    agenda = models.TextField(help_text="Agenda pembahasan")
    discussion = models.TextField(help_text="Isi diskusi/pembahasan")
    decisions = models.TextField(blank=True, help_text="Keputusan yang diambil")
    
    # Action items (stored as JSON)
    action_items = models.JSONField(
        default=list,
        help_text="List of action items: [{'task': 'Do something', 'assignee': 'Name', 'deadline': 'date', 'status': 'pending'}]"
    )
    
    # Next meeting
    next_meeting_date = models.DateTimeField(null=True, blank=True)
    next_meeting_agenda = models.TextField(blank=True)
    
    # Attachments
    attachments = models.JSONField(
        default=list,
        help_text="List of attachment URLs or file references"
    )
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_minutes'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "Minutes"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Notulensi - {self.event.title}"
