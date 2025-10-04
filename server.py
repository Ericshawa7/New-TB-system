from http.server import HTTPServer, SimpleHTTPRequestHandler
from pyngrok import ngrok
import threading
import webbrowser
import time

# Start HTTP server in a thread
def start_server():
    server = HTTPServer(('localhost', 8000), SimpleHTTPRequestHandler)
    print("Local server started at http://localhost:8000")
    server.serve_forever()

# Start the server in a thread
thread = threading.Thread(target=start_server)
thread.daemon = True
thread.start()

# Create an ngrok tunnel
public_url = ngrok.connect(8000)
print(f"\nNgrok tunnel created! Your site is now available at:\n{public_url}")
print("\nShare this URL to access your site from any device")
print("\nPress Ctrl+C to stop the server")

# Keep the script running
try:
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("\nShutting down server...")
    ngrok.kill()