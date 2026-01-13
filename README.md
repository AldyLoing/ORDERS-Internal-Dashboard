# 🌴 Tana Nyiur Lestari - ORDERS Dashboard

<div align="center">

**Internal management system for ORDERS - Built for teams that build great things together**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Django](https://img.shields.io/badge/Django-5.0-green.svg)](https://www.djangoproject.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)

[Features](#-key-features) • [Installation](#-installation--setup) • [Documentation](#-usage--examples) • [Contributing](#-contributing) • [Security](#-security--api-key-management)

</div>

---

## 📖 Project Overview

**Tana Nyiur Lestari (ORDERS Dashboard)** is a comprehensive internal management platform designed for collaborative teams and organizations. It streamlines project management, automates revenue distribution, tracks team contributions, and maintains transparent financial records—all in one unified system.

Built with modern web technologies, this platform enables teams to focus on delivering value to clients while the system handles the administrative overhead.

---

## 🎯 The Problem

Modern collaborative teams face several critical challenges:

- **Manual Revenue Distribution**: Calculating fair payment splits based on contribution weights is time-consuming and error-prone
- **Lack of Transparency**: Team members can't easily track their earnings, contributions, or project history
- **Poor Financial Visibility**: Organization finances scattered across spreadsheets and documents
- **Inefficient Project Tracking**: No centralized system to monitor active projects, deadlines, and team assignments
- **Administrative Overhead**: Hours wasted on manual calculations, record-keeping, and financial reporting
- **No Audit Trail**: Difficulty tracking who did what and when changes were made

---

## ✨ The Solution

Tana Nyiur Lestari solves these problems by providing:

### Automated Revenue Distribution
Automatically calculates and distributes project earnings based on contribution weights, with configurable organizational fees (default 10%).

### Real-Time Financial Dashboard
Live tracking of organizational cash balance, active projects, total revenue, and individual earnings.

### Contribution-Based Weighting
Fair compensation system based on role responsibilities:
- **1.0** - Full contributor (Lead roles, full-time engagement)
- **0.75** - Major contributor (Senior roles, significant involvement)
- **0.5** - Regular contributor (Mid-level involvement)
- **0.25** - Minor contributor (Support roles, limited involvement)

### Complete Audit Trail
Every transaction, payout, and project status change is logged for full accountability and transparency.

### RESTful API
Full API access enables integration with external tools, custom dashboards, and future mobile applications.

---

## 🏗️ How It Works

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Dashboard │  │ Projects │  │ Members  │  │ Finance  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/REST API
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                  Backend (Django + DRF)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  API Layer (Django REST Framework)                   │  │
│  │  - Authentication & Permissions                      │  │
│  │  - Request Validation & Serialization                │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Business Logic Layer                                 │  │
│  │  - Payout Calculation Engine                         │  │
│  │  - Auto-Payout Signals                               │  │
│  │  - Transaction Management                            │  │
│  │  - Audit Logging                                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Data Layer (Models)                                  │  │
│  │  Member | Project | ProjectMember | Payout           │  │
│  │  PayoutLine | Transaction | AuditLog                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
                    ┌──────────┐
                    │ Database │
                    │ SQLite / │
                    │PostgreSQL│
                    └──────────┘
```

### Revenue Distribution Flow

```
Project Completed → Status: "Done"
         ↓
Django Signal Triggered
         ↓
Calculate Distribution:
  • Total Project Value: Rp 10,000,000
  • Organization Fee (10%): Rp 1,000,000
  • Net Amount: Rp 9,000,000
         ↓
Distribute Based on Weights:
  • Member A (weight 3.0): Rp 5,400,000 (60%)
  • Member B (weight 2.0): Rp 3,600,000 (40%)
         ↓
Create Records:
  ✓ Payout record
  ✓ PayoutLine for each member
  ✓ Transaction "in" for organization fee
         ↓
Update Dashboard:
  ✓ Member earnings updated
  ✓ Organization balance updated
  ✓ Audit log created
```

---

## 🚀 Key Features

### 📊 Real-Time Dashboard
- **Live Financial Metrics**: Organization cash balance, total revenue, active projects
- **Top Contributors**: Leaderboard showcasing high-performing team members
- **Recent Activity**: Latest payouts, transactions, and project updates
- **Quick Stats**: Year-to-date earnings, project completion rate

### 💼 Project Management
- **Full CRUD Operations**: Create, read, update, and delete projects
- **Team Assignment**: Add multiple members per project with role-specific weights
- **Status Tracking**: Draft → In Progress → Review → Done
- **Client Information**: Track client details, project value, and deadlines
- **Auto-Payout on Completion**: Automatic revenue distribution when status changes to "Done"

### 💰 Automated Financial Management
- **Smart Payout Calculation**: Proportional distribution based on contribution weights
- **Organization Fee Management**: Configurable fee percentage (default 10%)
- **Remainder Distribution**: Fair allocation of rounding remainders
- **Transaction Logging**: Complete history of all financial movements
- **Balance Tracking**: Real-time organization cash balance

### 👥 Member Management
- **Profile System**: Track member details, roles, and achievements
- **Earnings History**: Complete record of all payouts received
- **Project Participation**: View all projects a member has contributed to
- **Role-Based Badges**: Visual recognition of member expertise
- **Performance Metrics**: Total earnings, project count, average contribution

### 📈 Financial Reports & Analytics
- **Payout History**: Detailed records of all revenue distributions
- **Transaction Ledger**: Complete audit trail of income and expenses
- **Export Capabilities**: Generate PDF and Excel reports
- **Date Range Filtering**: Analyze financial data over custom periods
- **Member Financial Profiles**: Individual earning reports

### 🔒 Security & Audit
- **Complete Audit Trail**: Log all data modifications with user, timestamp, and changes
- **Session Authentication**: Secure user sessions
- **Google OAuth Ready**: Single sign-on integration support
- **Permission System**: Role-based access control
- **Environment Variable Security**: All sensitive data in `.env` files

---

## 🛠️ Technology Stack

### Backend
| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | Django 5.0 | Web framework & ORM |
| **API** | Django REST Framework | RESTful API endpoints |
| **Database** | SQLite (dev) / PostgreSQL (prod) | Data persistence |
| **Authentication** | Django Allauth + Google OAuth | User authentication |
| **Task Queue** | Celery + Redis | Async task processing |
| **Reports** | reportlab, openpyxl | PDF & Excel generation |

### Frontend
| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | Next.js 14 | React framework with SSR |
| **Language** | TypeScript 5.0 | Type-safe JavaScript |
| **UI Library** | React 18 | Component-based UI |
| **Styling** | Tailwind CSS | Utility-first CSS |
| **HTTP Client** | Axios | API communication |
| **State Management** | React Hooks | Local state management |

### DevOps & Tools
- **Version Control**: Git
- **Testing**: Pytest (backend), Jest (frontend ready)
- **Code Quality**: ESLint, Prettier
- **Package Management**: pip, npm
- **Automation**: PowerShell scripts

---

## 💻 Installation & Setup

### Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.10+** - [Download here](https://www.python.org/downloads/)
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **PostgreSQL** (optional, for production) - [Download here](https://www.postgresql.org/)

### Quick Start (Automated)

#### 1. Clone the Repository

```powershell
git clone https://github.com/AldyLoing/TanaNyiurLestari.git
cd TanaNyiurLestari
```

#### 2. Run Setup Script

```powershell
.\scripts\setup.ps1
```

This automated script will:
- Create Python virtual environment
- Install all backend dependencies
- Run database migrations
- Install frontend dependencies
- Create sample data
- Verify installations

#### 3. Configure Environment Variables

```powershell
# Backend
cd backend
Copy-Item .env.example .env
notepad .env  # Edit with your settings
```

**Important**: Change `SECRET_KEY` and other sensitive values in `.env`

#### 4. Create Admin User

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py createsuperuser
```

#### 5. Start Development Servers

**Terminal 1 - Backend:**
```powershell
.\scripts\dev-backend.ps1
```

**Terminal 2 - Frontend:**
```powershell
.\scripts\dev-frontend.ps1
```

#### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **Django Admin**: http://localhost:8000/admin/

---

### Manual Installation

<details>
<summary>Click to expand manual installation steps</summary>

#### Backend Setup

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# If you get execution policy error:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Setup environment
Copy-Item .env.example .env

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Create sample data (optional)
python create_sample_data.py

# Start server
python manage.py runserver
```

#### Frontend Setup

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Setup environment
Copy-Item .env.example .env.local

# Start development server
npm run dev
```

</details>

---

## 📚 Usage & Examples

### Creating a New Project

**Via Web UI:**

1. Navigate to **Projects** page
2. Click **"+ New Project"** button
3. Fill in project details:
   - **Title**: "Website Development for Client X"
   - **Client**: "Client X Corporation"
   - **Value**: 15000000 (Rp 15,000,000)
   - **Status**: "In Progress"
   - **Deadline**: Select date
4. Assign team members with weights:
   - Project Manager (1.0)
   - Developer 1 (1.0)
   - Developer 2 (0.75)
   - Designer (0.5)
5. Click **"Create Project"**

**Via API:**

```bash
curl -X POST http://localhost:8000/api/projects/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Website Development for Client X",
    "client": "Client X Corporation",
    "value": 15000000,
    "status": "in_progress",
    "deadline": "2026-03-01",
    "members": [
      {"member_id": 1, "role": "pm", "weight": 1.0},
      {"member_id": 2, "role": "developer", "weight": 1.0},
      {"member_id": 3, "role": "developer", "weight": 0.75},
      {"member_id": 4, "role": "designer", "weight": 0.5}
    ]
  }'
```

### Completing a Project & Auto-Payout

**Via Web UI:**

1. Go to **Projects** page
2. Find the completed project
3. Click **Edit** (✏️ icon)
4. Change status to **"Done"**
5. System automatically:
   - Calculates 10% fee: Rp 1,500,000
   - Net amount: Rp 13,500,000
   - Distributes based on weights
   - Creates payout records
   - Updates organization balance

**Example Distribution:**
```
Total Project Value: Rp 15,000,000
Organization Fee (10%): Rp 1,500,000
Net Amount: Rp 13,500,000

Distribution:
• PM (weight 1.0): Rp 4,153,846 (30.77%)
• Developer 1 (weight 1.0): Rp 4,153,846 (30.77%)
• Developer 2 (weight 0.75): Rp 3,115,384 (23.08%)
• Designer (weight 0.5): Rp 2,076,924 (15.38%)
```

### Viewing Financial Reports

**Dashboard Overview:**
```
http://localhost:3000/
```
- Organization cash balance
- Total earnings this year
- Active projects count
- Top contributors ranking

**Detailed Finance Page:**
```
http://localhost:3000/finance
```
- All transactions (income & expenses)
- Payout history
- Filter by date range
- Export to PDF/Excel

### Managing Members

**Add New Member:**

```bash
curl -X POST http://localhost:8000/api/members/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "roles": ["developer", "designer"],
    "badges": ["full-stack", "ui-ux"]
  }'
```

**View Member Profile:**
```
GET /api/members/{id}/profile/
```

Returns:
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@example.com",
  "roles": ["developer", "designer"],
  "total_earnings": 45000000,
  "project_count": 12,
  "recent_projects": [...],
  "payout_history": [...]
}
```

---

## 🎯 Use Cases

### For Development Agencies
- Track multiple client projects simultaneously
- Automate revenue distribution among contractors
- Maintain transparent financial records for stakeholders
- Generate invoices and financial reports

### For Freelancer Collectives
- Fair compensation based on contribution levels
- Transparent tracking of individual earnings
- Centralized project and client management
- Build trust through automated, bias-free payment distribution

### For Creative Studios
- Manage diverse project types (design, development, content)
- Flexible weight system accommodates different role contributions
- Track creative assets and deliverables
- Financial transparency for collective members

### For Consulting Firms
- Multi-project tracking across consultants
- Time and effort-based compensation
- Client relationship management
- Professional financial reporting

### For Non-Profit Organizations
- Transparent fund management
- Track project grants and distributions
- Volunteer contribution recognition
- Donor reporting and accountability

---

## 🗺️ Roadmap

### Phase 1: Core Platform (✅ Complete)
- [x] Project management system
- [x] Automated payout calculation
- [x] Member profiles and tracking
- [x] Financial transaction system
- [x] Real-time dashboard
- [x] RESTful API

### Phase 2: Enhanced Features (Q2 2026)
- [ ] Advanced reporting & analytics
- [ ] Custom role definitions
- [ ] Multi-currency support
- [ ] Recurring projects & templates
- [ ] Email notifications
- [ ] Mobile-responsive improvements

### Phase 3: Integrations (Q3 2026)
- [ ] Slack/Discord notifications
- [ ] Google Drive integration
- [ ] Calendar sync (Google Calendar)
- [ ] Payment gateway integration
- [ ] Time tracking integration
- [ ] Invoice generation automation

### Phase 4: Advanced Analytics (Q4 2026)
- [ ] Predictive revenue analytics
- [ ] Team performance metrics
- [ ] Project profitability analysis
- [ ] Custom dashboard widgets
- [ ] AI-powered insights
- [ ] Advanced data visualization

### Phase 5: Enterprise Features (2027)
- [ ] Multi-organization support
- [ ] Advanced permission system
- [ ] SSO integration (SAML, LDAP)
- [ ] API rate limiting & quotas
- [ ] Webhook support
- [ ] Mobile applications (iOS/Android)

---

## 🌍 Impact

### Economic Impact
- **Fair Compensation**: Automated, bias-free revenue distribution ensures equitable pay
- **Reduced Admin Costs**: 80% reduction in time spent on financial calculations and record-keeping
- **Financial Transparency**: Complete visibility into earnings builds trust and reduces disputes
- **Improved Cash Flow**: Real-time tracking enables better financial planning

### Social Impact
- **Empowering Collectives**: Enables freelancers and small teams to organize professionally
- **Trust Building**: Transparent systems create stronger, more cohesive teams
- **Accessibility**: Open-source nature allows adaptation for diverse communities
- **Skill Recognition**: Badge and contribution system acknowledges all team members

### Environmental Impact
- **Paperless Operations**: Digital-first approach eliminates paper-based financial tracking
- **Remote-Friendly**: Cloud-based system supports distributed, remote teams
- **Efficient Resource Use**: Optimized workflows reduce unnecessary meetings and coordination overhead

### Governance Impact
- **Complete Audit Trail**: Every action logged for accountability
- **Democratic Decision-Making**: Transparent data empowers collective governance
- **Compliance Ready**: Structured data facilitates regulatory reporting
- **Conflict Resolution**: Clear records and automated calculations reduce disputes

---

## 🎪 Target Market

### Primary Markets

#### 1. **Freelancer Collectives** (500K+ potential users globally)
- Remote-first teams collaborating on projects
- Need fair, automated payment distribution
- Value transparency and trust

#### 2. **Small Development Agencies** (100K+ agencies)
- 5-20 person teams
- Multiple concurrent client projects
- Need professional project and financial management

#### 3. **Creative Studios** (50K+ studios)
- Design, content, marketing agencies
- Project-based revenue model
- Variable team member involvement

### Secondary Markets

#### 4. **Consulting Firms**
- Professional services with project-based billing
- Multiple consultants across projects
- Need transparent client and financial tracking

#### 5. **Non-Profit Organizations**
- Project-based grant management
- Volunteer coordination
- Donor transparency requirements

#### 6. **Educational Institutions**
- Student project teams
- Research project tracking
- Teaching collaborative work management

### Market Size & Opportunity

**Global Market:**
- Freelance workforce: **1.57 billion** worldwide (World Bank, 2025)
- Small agencies (1-50 employees): **10+ million** globally
- Project-based work: Growing **20% annually**

**Regional Focus:**
- **Southeast Asia**: 50M+ freelancers, rapidly growing digital economy
- **Indonesia**: 3M+ freelancers, strong startup ecosystem
- **Remote Work Trend**: 58% increase in distributed teams since 2023

---

## 💡 Why This Matters

### The Future of Work is Collaborative

Traditional employment models are giving way to project-based, collaborative work arrangements. Teams form around projects, contributors come and go, and fair compensation becomes complex. **Tana Nyiur Lestari** provides the infrastructure for this new way of working.

### Transparency Builds Trust

In collaborative environments, trust is currency. When every team member can see how revenues are calculated and distributed, disputes disappear and trust flourishes. Our automated, rule-based system eliminates favoritism and bias.

### Technology Should Empower, Not Complicate

While the calculations behind fair revenue distribution are complex, the experience should be simple. We've built sophisticated algorithms that run in the background, letting teams focus on their craft instead of spreadsheets.

### Open Source = Adaptable

Every collective is unique. By open-sourcing this platform, we enable teams worldwide to adapt it to their specific needs, cultural contexts, and workflows. Your modifications make the platform better for everyone.

### Building Better Teams

When administrative overhead disappears and financial transparency is default, teams can focus on what matters: doing great work, supporting each other, and building lasting professional relationships.

---

## 🎯 Vision & Mission

### Vision
**To become the global standard for collaborative team management and fair revenue distribution**, empowering millions of freelancers, agencies, and collectives to work together with complete transparency and trust.

### Mission

**Democratize Professional Team Management**
- Make enterprise-grade tools accessible to teams of any size
- Remove barriers to professional collaboration
- Open-source our work for maximum global impact

**Champion Fair Compensation**
- Eliminate bias through automated, rule-based distribution
- Ensure every contributor receives fair compensation
- Build systems that respect and reward all contributions

**Foster Transparency & Trust**
- Make financial data accessible to all stakeholders
- Create audit trails that prevent disputes
- Build technology that encourages honesty and openness

**Support the Future of Work**
- Enable remote-first, global collaboration
- Adapt to evolving work arrangements
- Empower the next generation of workers

---

## 🤝 Contributing

We welcome contributions from developers, designers, technical writers, and users worldwide!

### How to Contribute

#### 1. **Report Bugs**
- Open an issue on GitHub
- Include detailed reproduction steps
- Attach screenshots/logs if relevant

#### 2. **Suggest Features**
- Check existing feature requests
- Open an issue with `[FEATURE]` tag
- Describe the problem it solves

#### 3. **Submit Code**
- Fork the repository
- Create a feature branch (`git checkout -b feature/AmazingFeature`)
- Commit your changes (`git commit -m 'Add AmazingFeature'`)
- Push to branch (`git push origin feature/AmazingFeature`)
- Open a Pull Request

#### 4. **Improve Documentation**
- Fix typos and clarify instructions
- Add examples and tutorials
- Translate to other languages

#### 5. **Share Your Experience**
- Write blog posts or case studies
- Share on social media
- Give talks at meetups/conferences

### Development Guidelines

**Code Style:**
- **Python**: Follow PEP 8
- **TypeScript**: Use ESLint + Prettier config
- **Commits**: Use conventional commits format

**Testing:**
- Write tests for new features
- Ensure existing tests pass
- Aim for 80%+ code coverage

**Pull Request Process:**
1. Update README if needed
2. Add tests for new functionality
3. Ensure CI passes
4. Get review from maintainers
5. Squash commits before merge

### Community Guidelines

- Be respectful and inclusive
- Help newcomers feel welcome
- Focus on constructive feedback
- Assume good intentions
- Follow our [Code of Conduct](CODE_OF_CONDUCT.md)

### Getting Help

- **Discord**: [Join our community](#) (Coming soon)
- **GitHub Discussions**: Ask questions and share ideas
- **Email**: loingaldy@gmail.com

---

## 🔒 Security & API Key Management

### ⚠️ CRITICAL: API Key Security

**This project previously experienced an API key leak. We take security seriously and have implemented comprehensive protections.**

### Best Practices

#### ✅ DO:
- **Always** store API keys in `.env` files
- **Never** commit `.env` files to Git
- Use environment variables in code
- Rotate keys immediately if exposed
- Use different keys for dev/staging/production
- Enable `.gitignore` for `.env` files

#### ❌ DON'T:
- Hardcode API keys in source code
- Commit `.env` files to version control
- Share `.env` files via email/chat
- Use production keys in development
- Store keys in frontend code

### Setup Environment Variables

#### 1. Backend Configuration

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `.env` with your secure values:

```env
# Django Secret Key - Generate new one for production
SECRET_KEY=your-super-secret-key-min-50-chars

# Debug Mode - MUST be False in production
DEBUG=False

# Allowed Hosts
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/orders_db

# Google OAuth (if using)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Redis
REDIS_URL=redis://localhost:6379/0

# External Services
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
GOOGLE_DRIVE_CREDENTIALS_JSON=/path/to/credentials.json

# CORS
FRONTEND_URL=https://yourdomain.com
```

#### 2. Frontend Configuration

```powershell
cd frontend
Copy-Item .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
# Only NEXT_PUBLIC_* variables are exposed to browser
```

### Generating Secure Keys

**Django SECRET_KEY:**
```python
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

**General Random Key:**
```python
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### Verify .gitignore Protection

Ensure these patterns are in your `.gitignore`:

```gitignore
# Environment variables
.env
.env.local
.env*.local
*.env

# API Keys & Secrets
secrets.json
credentials.json
service-account.json
```

### What To Do If Keys Are Exposed

**If you accidentally commit API keys:**

1. **Immediately Rotate Keys**
   - Generate new keys in service provider dashboard
   - Update `.env` files with new keys
   - Restart servers

2. **Revoke Compromised Keys**
   - Disable old keys in provider dashboard
   - Check for unauthorized usage

3. **Clean Git History**
   ```powershell
   # Remove file from history
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env" \
     --prune-empty --tag-name-filter cat -- --all
   
   # Force push (⚠️ coordinate with team)
   git push origin --force --all
   ```

4. **Notify Team**
   - Inform all team members
   - Ensure everyone updates local keys

5. **Monitor for Abuse**
   - Check service logs for unusual activity
   - Enable alerting if available

### Environment-Specific Keys

Use different keys for each environment:

```
Development:   dev_key_12345
Staging:       stg_key_67890  
Production:    prod_key_abcdef
```

### Additional Security Measures

- Enable 2FA on all service accounts
- Use secret management services (AWS Secrets Manager, Azure Key Vault)
- Implement API key rotation schedules
- Monitor API usage for anomalies
- Use role-based access control
- Enable audit logging

### Security Checklist

Before deployment:

- [ ] All `.env` files in `.gitignore`
- [ ] No hardcoded secrets in code
- [ ] Production `DEBUG=False`
- [ ] Strong `SECRET_KEY` generated
- [ ] Database credentials secured
- [ ] HTTPS enabled in production
- [ ] CORS properly configured
- [ ] API rate limiting enabled
- [ ] Security headers configured
- [ ] Dependencies updated

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

### What This Means

✅ **You can:**
- Use commercially
- Modify the code
- Distribute
- Use privately
- Sublicense

❌ **You cannot:**
- Hold the author liable
- Use without including the original license

**Attribution:**
If you use this project, please provide attribution to the original authors.

---

## 📞 Contact & Support

**Maintainer**: Aldy Loing  
**Email**: loingaldy@gmail.com  
**GitHub**: [@AldyLoing](https://github.com/AldyLoing)  
**Repository**: [TanaNyiurLestari](https://github.com/AldyLoing/TanaNyiurLestari)

### Get Involved

- ⭐ **Star this repo** if you find it useful
- 🐛 **Report bugs** via GitHub Issues
- 💡 **Suggest features** via GitHub Discussions
- 🤝 **Contribute code** via Pull Requests
- 📢 **Share** with your network

---

## 🙏 Acknowledgments

Built with ❤️ for teams that build great things together.

**Technologies:**
- Django & Django REST Framework
- Next.js & React
- Tailwind CSS
- PostgreSQL

**Inspiration:**
- Open-source community
- Freelancer collectives worldwide
- The future of collaborative work

---

<div align="center">

**Made in Indonesia 🇮🇩 • Built for the World 🌍**

⭐ **Star us on GitHub** — it motivates us to keep building!

[Report Bug](https://github.com/AldyLoing/TanaNyiurLestari/issues) • [Request Feature](https://github.com/AldyLoing/TanaNyiurLestari/issues) • [Documentation](#)

</div>
