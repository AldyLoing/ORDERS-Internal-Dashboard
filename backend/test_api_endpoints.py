"""
Script untuk test API endpoints - debugging
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_get_members():
    """Test GET members"""
    print("\n" + "="*60)
    print("🧪 Testing GET /api/members/")
    print("="*60)
    
    try:
        response = requests.get(f"{BASE_URL}/members/")
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success! Found {len(data)} members")
            if data:
                print(f"First member: {data[0]['name']}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {str(e)}")

def test_create_member():
    """Test POST member"""
    print("\n" + "="*60)
    print("🧪 Testing POST /api/members/")
    print("="*60)
    
    payload = {
        "name": "Test API User",
        "email": "testapi@orders.com",
        "roles": ["developer"]
    }
    
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/members/",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        print(f"Status: {response.status_code}")
        
        if response.status_code in [200, 201]:
            data = response.json()
            print(f"✅ Success! Created member ID: {data.get('id')}")
            print(f"Response: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Error: {response.text}")
            print(f"Response data: {response.json() if response.text else 'No response body'}")
    except Exception as e:
        print(f"❌ Exception: {str(e)}")

def test_create_project():
    """Test POST project"""
    print("\n" + "="*60)
    print("🧪 Testing POST /api/projects/")
    print("="*60)
    
    # Get a member first
    try:
        members_response = requests.get(f"{BASE_URL}/members/")
        if members_response.status_code == 200:
            members = members_response.json()
            if not members:
                print("❌ No members found. Create a member first.")
                return
            
            member_id = members[0]['id']
            print(f"Using member ID: {member_id}")
            
            payload = {
                "title": "Test API Project",
                "client": "Test Client API",
                "value_total": 5000000,
                "status": "running",
                "period": "2025-01",
                "notes": "Test project via API",
                "members": [
                    {
                        "member_id": member_id,
                        "role": "Developer",
                        "weight": 1
                    }
                ]
            }
            
            print(f"Payload: {json.dumps(payload, indent=2)}")
            
            response = requests.post(
                f"{BASE_URL}/projects/",
                json=payload,
                headers={"Content-Type": "application/json"}
            )
            print(f"Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                data = response.json()
                print(f"✅ Success! Created project ID: {data.get('id')}")
                print(f"Response: {json.dumps(data, indent=2)}")
            else:
                print(f"❌ Error Response:")
                try:
                    error_data = response.json()
                    print(json.dumps(error_data, indent=2))
                except:
                    print(response.text)
    except Exception as e:
        print(f"❌ Exception: {str(e)}")

def test_dashboard():
    """Test GET dashboard"""
    print("\n" + "="*60)
    print("🧪 Testing GET /api/dashboard/")
    print("="*60)
    
    try:
        response = requests.get(f"{BASE_URL}/dashboard/")
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success!")
            print(f"Kas Balance: Rp {data.get('kas_balance', 0):,}")
            print(f"Active Projects: {data.get('active_projects', 0)}")
        else:
            print(f"❌ Error: {response.text}")
    except Exception as e:
        print(f"❌ Exception: {str(e)}")

if __name__ == "__main__":
    print("\n🔍 ORDERS API TESTING SCRIPT")
    print("="*60)
    print("Testing all endpoints to find errors...")
    
    test_get_members()
    test_create_member()
    test_create_project()
    test_dashboard()
    
    print("\n" + "="*60)
    print("✅ Testing completed!")
    print("="*60 + "\n")
