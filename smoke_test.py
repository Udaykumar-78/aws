import threading
import time
import urllib.request
from app import app

server_thread = threading.Thread(
    target=lambda: app.run(host='127.0.0.1', port=5003, debug=False, use_reloader=False),
    daemon=True,
)
server_thread.start()
time.sleep(2)

with urllib.request.urlopen('http://127.0.0.1:5003/') as response:
    print('home', response.status)
    print(response.read(100).decode('utf-8', 'ignore'))

with urllib.request.urlopen('http://127.0.0.1:5003/api/locations') as response:
    print('api', response.status)
    print(response.read(120).decode('utf-8', 'ignore'))
