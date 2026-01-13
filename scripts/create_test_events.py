import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'orders_backend.settings')
django.setup()

from core.models import Member, Project, Event, Minutes
from datetime import datetime, timedelta

def create_test_events():
    """Create test events and minutes"""
    
    print("🔍 Fetching existing data...")
    
    # Get members
    members = list(Member.objects.all()[:3])
    if not members:
        print("❌ No members found. Please create members first.")
        return
    
    print(f"✅ Found {len(members)} members")
    
    # Get project (optional)
    project = Project.objects.first()
    
    print("\n📅 Creating test events...")
    
    # Event 1: Team Meeting (scheduled for tomorrow)
    tomorrow = datetime.now() + timedelta(days=1)
    event1 = Event.objects.create(
        title="Sprint Planning Meeting",
        description="Planning untuk sprint berikutnya, review backlog, dan alokasi task.",
        event_type="meeting",
        start_datetime=tomorrow.replace(hour=10, minute=0),
        end_datetime=tomorrow.replace(hour=11, minute=30),
        location="Google Meet",
        project=project,
        status="scheduled"
    )
    event1.participants.set(members)
    print(f"✅ Created Event 1: {event1.title}")
    
    # Event 2: Workshop (scheduled for next week)
    next_week = datetime.now() + timedelta(days=7)
    event2 = Event.objects.create(
        title="Python Advanced Workshop",
        description="Workshop tentang advanced Python concepts: decorators, generators, context managers.",
        event_type="workshop",
        start_datetime=next_week.replace(hour=14, minute=0),
        end_datetime=next_week.replace(hour=17, minute=0),
        location="Ruang Training A",
        status="scheduled"
    )
    event2.participants.set(members)
    print(f"✅ Created Event 2: {event2.title}")
    
    # Event 3: Review Meeting (completed yesterday with minutes)
    yesterday = datetime.now() - timedelta(days=1)
    event3 = Event.objects.create(
        title="Project Review Meeting",
        description="Review hasil kerja minggu ini dan identifikasi blockers.",
        event_type="review",
        start_datetime=yesterday.replace(hour=15, minute=0),
        end_datetime=yesterday.replace(hour=16, minute=30),
        location="Zoom",
        project=project,
        status="completed"
    )
    event3.participants.set(members)
    print(f"✅ Created Event 3: {event3.title}")
    
    # Create minutes for event3
    minutes = Minutes.objects.create(
        event=event3,
        agenda="""
1. Review deliverables minggu ini
2. Diskusi blockers dan challenges
3. Planning untuk minggu depan
4. Q&A
        """.strip(),
        discussion="""
Meeting dibuka dengan review deliverables:
- Feature authentication sudah selesai 90%
- Dashboard UI masih dalam progress
- API integration sudah berjalan dengan baik

Blockers yang diidentifikasi:
- Waiting approval dari client untuk design changes
- Server deployment issues yang perlu fixed

Tim sepakat untuk fokus menyelesaikan blocking issues minggu depan.
        """.strip(),
        decisions="""
1. Prioritas utama: Fix deployment issues
2. Schedule follow-up meeting dengan client untuk design approval
3. Assign backup developer untuk authentication feature
        """.strip(),
        action_items=[
            {
                "task": "Fix deployment issues di production server",
                "assignee": members[0].name,
                "deadline": (datetime.now() + timedelta(days=3)).strftime("%Y-%m-%d"),
                "status": "in_progress"
            },
            {
                "task": "Schedule meeting dengan client untuk design review",
                "assignee": members[1].name if len(members) > 1 else members[0].name,
                "deadline": (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d"),
                "status": "pending"
            },
            {
                "task": "Complete authentication feature testing",
                "assignee": members[2].name if len(members) > 2 else members[0].name,
                "deadline": (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d"),
                "status": "pending"
            }
        ],
        next_meeting_date=(datetime.now() + timedelta(days=7)).date(),
        next_meeting_agenda="Follow-up on action items dan planning sprint berikutnya"
    )
    minutes.attendees.set(members[:2])  # First 2 members attended
    if len(members) > 2:
        minutes.absent.set([members[2]])  # Third member was absent
    
    print(f"✅ Created Minutes for: {event3.title}")
    
    # Event 4: Discussion (today)
    today = datetime.now()
    event4 = Event.objects.create(
        title="Tech Stack Discussion",
        description="Diskusi pemilihan tech stack untuk project baru.",
        event_type="discussion",
        start_datetime=today.replace(hour=13, minute=0),
        end_datetime=today.replace(hour=14, minute=0),
        location="Office - Meeting Room B",
        status="scheduled"
    )
    event4.participants.set(members)
    print(f"✅ Created Event 4: {event4.title}")
    
    # Event 5: Presentation Deadline
    deadline_date = datetime.now() + timedelta(days=5)
    event5 = Event.objects.create(
        title="Client Presentation Deadline",
        description="Deadline untuk final presentation ke client.",
        event_type="deadline",
        start_datetime=deadline_date.replace(hour=17, minute=0),
        end_datetime=deadline_date.replace(hour=17, minute=30),
        location="N/A",
        status="scheduled"
    )
    event5.participants.set([members[0]])
    print(f"✅ Created Event 5: {event5.title}")
    
    print("\n✨ Test data created successfully!")
    print("\n📊 Summary:")
    print(f"   Total Events: {Event.objects.count()}")
    print(f"   Total Minutes: {Minutes.objects.count()}")
    print(f"\n🌐 Visit http://localhost:3000/schedule to see the events!")

if __name__ == "__main__":
    create_test_events()
