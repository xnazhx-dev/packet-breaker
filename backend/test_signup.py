import http.client
import json

def test_signup():
    try:
        conn = http.client.HTTPConnection("localhost", 8000)
        headers = {'Content-Type': 'application/json'}
        data = {"email": "test@example.com", "password": "password123"}
        
        conn.request("POST", "/api/v1/auth/signup", json.dumps(data), headers)
        response = conn.getresponse()
        
        print(f"Status: {response.status}")
        print(f"Response: {response.read().decode()}")
        conn.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_signup()
