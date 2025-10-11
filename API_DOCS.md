# 📡 API Documentation - ORDERS Dashboard

Base URL: `http://localhost:8000/api` (development)

## Authentication

Saat ini menggunakan **SessionAuthentication**. User harus login via `/admin` terlebih dahulu.

Untuk production, gunakan **Token Authentication** atau **JWT**.

---

## 📊 Dashboard

### Get Dashboard Summary

```http
GET /api/dashboard/summary/
```

**Response:**
```json
{
  "kas_balance": 5200000,
  "active_projects": 3,
  "total_revenue_ytd": 43500000,
  "total_projects_ytd": 12,
  "top_contributors": [
    {
      "id": 1,
      "name": "Aldy Loing",
      "total_earned": 15000000,
      "project_count": 8
    }
  ],
  "recent_payouts": [...]
}
```

---

## 👥 Members

### List All Members

```http
GET /api/members/
```

**Response:**
```json
{
  "count": 5,
  "results": [
    {
      "id": 1,
      "name": "Aldy Loing",
      "email": "aldy@orders.com",
      "roles": ["leader", "developer"],
      "badges": ["🏆", "🚀"],
      "avatar": null,
      "total_earnings": 15000000,
      "project_count": 8,
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-10T00:00:00Z"
    }
  ]
}
```

### Get Member Detail

```http
GET /api/members/{id}/
```

### Get Member Profile (Extended)

```http
GET /api/members/{id}/profile/
```

**Response:** Member data + recent projects + recent payouts

### Create Member

```http
POST /api/members/
Content-Type: application/json

{
  "name": "New Member",
  "email": "new@orders.com",
  "roles": ["developer"],
  "badges": []
}
```

---

## 📁 Projects

### List Projects

```http
GET /api/projects/
GET /api/projects/?status=running
GET /api/projects/?period=Q1%202025
```

**Response:**
```json
{
  "count": 10,
  "results": [
    {
      "id": 1,
      "title": "Website KarWanua",
      "client": "Pemkab Minahasa",
      "value_total": 8000000,
      "currency": "IDR",
      "status": "running",
      "deadline": "2025-03-31",
      "period": "Q1 2025",
      "notes": "Project untuk website desa",
      "attachments": ["https://drive.google.com/..."],
      "members": [
        {
          "id": 1,
          "member": {
            "id": 1,
            "name": "Aldy Loing",
            "email": "aldy@orders.com"
          },
          "role": "Lead Developer",
          "weight": 1.0
        }
      ],
      "created_by": {...},
      "total_paid": 8000000,
      "created_at": "2025-01-15T10:00:00Z",
      "updated_at": "2025-01-15T10:00:00Z"
    }
  ]
}
```

### Get Project Detail

```http
GET /api/projects/{id}/
```

### Create Project

```http
POST /api/projects/
Content-Type: application/json

{
  "title": "Website KarWanua",
  "client": "Pemkab Minahasa",
  "value_total": 8000000,
  "currency": "IDR",
  "status": "running",
  "deadline": "2025-03-31",
  "period": "Q1 2025",
  "notes": "Website untuk desa wisata",
  "attachments": [],
  "members": [
    {
      "member_id": 1,
      "role": "Lead Developer",
      "weight": 1.0
    },
    {
      "member_id": 2,
      "role": "Backend Developer",
      "weight": 1.0
    },
    {
      "member_id": 3,
      "role": "Designer",
      "weight": 0.75
    }
  ]
}
```

**Response:** Created project object

### Update Project

```http
PATCH /api/projects/{id}/
Content-Type: application/json

{
  "status": "done",
  "notes": "Project selesai dengan baik"
}
```

### Generate Payout for Project

```http
POST /api/projects/{id}/generate_payout/
Content-Type: application/json

{
  "total_amount": 8000000,
  "fee_percent": 0.10,
  "notes": "Pembayaran fase 1"
}
```

**Response:**
```json
{
  "id": 1,
  "project": {...},
  "total_amount": 8000000,
  "fee_percent": 0.10,
  "fee_amount": 800000,
  "net_amount": 7200000,
  "notes": "Pembayaran fase 1",
  "lines": [
    {
      "id": 1,
      "member": {
        "id": 1,
        "name": "Aldy Loing"
      },
      "amount": 2618182,
      "weight": 1.0,
      "is_kas_orders": false
    },
    {
      "id": 2,
      "member": {
        "id": 2,
        "name": "Kevin Pesik"
      },
      "amount": 2618182,
      "weight": 1.0,
      "is_kas_orders": false
    },
    {
      "id": 3,
      "member": {
        "id": 3,
        "name": "Owen Kalumata"
      },
      "amount": 1963636,
      "weight": 0.75,
      "is_kas_orders": false
    },
    {
      "id": 4,
      "member": null,
      "amount": 800000,
      "weight": 0.1,
      "is_kas_orders": true
    }
  ],
  "created_by": {...},
  "created_at": "2025-01-20T14:30:00Z"
}
```

---

## 💸 Payouts

### List Payouts

```http
GET /api/payouts/
```

**Response:** List of payout objects (similar to generate_payout response)

### Get Payout Detail

```http
GET /api/payouts/{id}/
```

### Export Payout

```http
GET /api/payouts/{id}/export/?format=pdf
GET /api/payouts/{id}/export/?format=xlsx
```

**Response:** 
```json
{
  "message": "Export to pdf not yet implemented",
  "payout_id": 1,
  "data": {...}
}
```

*Note: Implementasi PDF/XLSX masih dalam development*

---

## 💰 Transactions (Kas ORDERS)

### List Transactions

```http
GET /api/transactions/
GET /api/transactions/?type=in
GET /api/transactions/?type=out
```

**Response:**
```json
{
  "count": 25,
  "results": [
    {
      "id": 1,
      "transaction_type": "in",
      "amount": 800000,
      "source": "Fee dari Website KarWanua",
      "description": "Potongan 10% dari pembagian hasil project",
      "reference": "INV-2025-001",
      "payout": 1,
      "created_by": {...},
      "created_at": "2025-01-20T14:30:00Z"
    }
  ]
}
```

### Create Transaction

```http
POST /api/transactions/
Content-Type: application/json

{
  "transaction_type": "out",
  "amount": 500000,
  "source": "Biaya domain & hosting",
  "description": "Renewal domain orders.com untuk 1 tahun",
  "reference": "INV-HOSTING-2025"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "error": "Total weight harus lebih dari 0"
}
```

### 401 Unauthorized

```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 404 Not Found

```json
{
  "detail": "Not found."
}
```

### 500 Internal Server Error

```json
{
  "detail": "Internal server error"
}
```

---

## Pagination

List endpoints support pagination:

```http
GET /api/projects/?page=2
GET /api/projects/?page=1&page_size=10
```

**Response:**
```json
{
  "count": 50,
  "next": "http://localhost:8000/api/projects/?page=3",
  "previous": "http://localhost:8000/api/projects/?page=1",
  "results": [...]
}
```

---

## Rate Limiting

*To be implemented in production*

Recommended: 100 requests per minute per user.

---

## Webhooks (Future)

Planned webhook events:
- `project.created`
- `project.updated`
- `payout.generated`
- `transaction.created`

---

## Testing API

### Using curl

```powershell
# Login first to get session cookie
curl -c cookies.txt -X POST http://localhost:8000/admin/login/ `
  -d "username=admin&password=admin123"

# Use cookies for authenticated requests
curl -b cookies.txt http://localhost:8000/api/dashboard/summary/
```

### Using Postman

1. Import collection (create from this doc)
2. Set base URL: `http://localhost:8000/api`
3. Login via `/admin` in browser
4. Copy session cookie to Postman

### Using JavaScript (Frontend)

```javascript
import { api } from '@/lib/api';

// Get dashboard
const summary = await api.getDashboardSummary();

// Create project
const project = await api.createProject({
  title: "New Project",
  client: "Client Name",
  value_total: 5000000,
  members: [...]
});

// Generate payout
const payout = await api.generatePayout(projectId, {
  total_amount: 5000000,
  fee_percent: 0.10
});
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 204 | No Content - Successful, no response body |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - No permission |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error |

---

**Last updated:** 2025-01-11
