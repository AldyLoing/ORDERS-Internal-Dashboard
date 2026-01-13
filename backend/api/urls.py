from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    MemberViewSet, ProjectViewSet, PayoutViewSet,
    TransactionViewSet, DashboardViewSet, EventViewSet, MinutesViewSet
)

router = DefaultRouter()
router.register(r'members', MemberViewSet)
router.register(r'projects', ProjectViewSet)
router.register(r'payouts', PayoutViewSet)
router.register(r'transactions', TransactionViewSet)
router.register(r'dashboard', DashboardViewSet, basename='dashboard')
router.register(r'events', EventViewSet)
router.register(r'minutes', MinutesViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
