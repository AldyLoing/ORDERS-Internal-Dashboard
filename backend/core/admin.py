from django.contrib import admin
from .models import Member, Project, ProjectMember, Payout, PayoutLine, Transaction, AuditLog


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'project_count', 'total_earnings', 'created_at']
    search_fields = ['name', 'email']
    list_filter = ['created_at']


class ProjectMemberInline(admin.TabularInline):
    model = ProjectMember
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'client', 'value_total', 'status', 'deadline', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['title', 'client']
    inlines = [ProjectMemberInline]


@admin.register(ProjectMember)
class ProjectMemberAdmin(admin.ModelAdmin):
    list_display = ['member', 'project', 'role', 'weight']
    list_filter = ['role']
    search_fields = ['member__name', 'project__title']


class PayoutLineInline(admin.TabularInline):
    model = PayoutLine
    extra = 0


@admin.register(Payout)
class PayoutAdmin(admin.ModelAdmin):
    list_display = ['project', 'total_amount', 'fee_amount', 'net_amount', 'created_at']
    list_filter = ['created_at']
    search_fields = ['project__title']
    inlines = [PayoutLineInline]


@admin.register(PayoutLine)
class PayoutLineAdmin(admin.ModelAdmin):
    list_display = ['payout', 'member', 'amount', 'weight', 'is_kas_orders']
    list_filter = ['is_kas_orders']


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['transaction_type', 'amount', 'source', 'reference', 'created_at']
    list_filter = ['transaction_type', 'created_at']
    search_fields = ['source', 'reference', 'description']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['entity', 'entity_id', 'action', 'by_user', 'timestamp']
    list_filter = ['entity', 'action', 'timestamp']
    search_fields = ['entity', 'entity_id']
    readonly_fields = ['entity', 'entity_id', 'action', 'data', 'by_user', 'timestamp']
