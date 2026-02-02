import requests

# Test document upload
url = "http://127.0.0.1:8001/api/documents/upload"
files = {'file': open('test_invoice.pdf', 'rb')}
data = {'shipment_id': 1, 'type': 'invoice'}

response = requests.post(url, files=files, data=data)
print("Upload response:", response.status_code)
print(response.json())