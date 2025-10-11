"""
Test creating project with exact data from user's form
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_create_project_exact_data():
    """Test with exact data from user's screenshot"""
    print("\n" + "="*60)
    print("🧪 Testing Project Creation with User's Exact Data")
    print("="*60)
    
    # Get members first
    try:
        members_response = requests.get(f"{BASE_URL}/members/")
        if members_response.status_code != 200:
            print(f"❌ Cannot get members: {members_response.status_code}")
            return
        
        members = members_response.json()
        print(f"✅ Found {len(members)} members")
        
        # Find Ahmad Rizki and Eko Prasetyo
        ahmad = next((m for m in members if 'Ahmad Rizki' in m['name']), None)
        eko = next((m for m in members if 'Eko Prasetyo' in m['name']), None)
        
        if not ahmad or not eko:
            print("❌ Ahmad Rizki or Eko Prasetyo not found")
            print("Available members:")
            for m in members:
                print(f"  - {m['name']} (ID: {m['id']})")
            return
        
        print(f"✅ Ahmad Rizki ID: {ahmad['id']}")
        print(f"✅ Eko Prasetyo ID: {eko['id']}")
        
        # Exact payload from user's form
        payload = {
            "title": "gonofu",
            "client": "sasa",
            "value_total": 1000000,
            "status": "draft",
            "deadline": "2025-10-12",
            "period": "",
            "notes": "",
            "members": [
                {
                    "member_id": ahmad['id'],
                    "role": "lead",
                    "weight": 1
                },
                {
                    "member_id": eko['id'],
                    "role": "dev",
                    "weight": 1
                }
            ]
        }
        
        print(f"\n📤 Sending payload:")
        print(json.dumps(payload, indent=2))
        
        response = requests.post(
            f"{BASE_URL}/projects/",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\n📥 Response Status: {response.status_code}")
        
        if response.status_code in [200, 201]:
            data = response.json()
            print(f"\n✅ SUCCESS! Project created!")
            print(f"   ID: {data.get('id')}")
            print(f"   Title: {data.get('title')}")
            print(f"   Client: {data.get('client')}")
            print(f"   Value: Rp {data.get('value_total'):,}")
            print(f"   Members: {len(data.get('members', []))}")
            print(f"\n📄 Full Response:")
            print(json.dumps(data, indent=2))
        else:
            print(f"\n❌ ERROR! Failed to create project")
            print(f"   Status: {response.status_code}")
            print(f"\n📄 Error Response:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2))
                
                # Analyze error
                print(f"\n🔍 Error Analysis:")
                if 'members' in error_data:
                    print(f"   ❌ Problem with 'members' field:")
                    print(f"      {error_data['members']}")
                if 'detail' in error_data:
                    print(f"   ❌ Detail: {error_data['detail']}")
                if 'message' in error_data:
                    print(f"   ❌ Message: {error_data['message']}")
            except:
                print(response.text)
        
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    import time
    print("\n⏳ Waiting 2 seconds for backend to be ready...")
    time.sleep(2)
    test_create_project_exact_data()
    print("\n" + "="*60)
    print("✅ Test completed!")
    print("="*60 + "\n")
