from http.server import HTTPServer, SimpleHTTPRequestHandler
import os

def start_server():
    # Get the current directory
    current_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"\nServing files from: {current_dir}")
    
    # List the files in the directory
    print("\nAvailable files:")
    for file in os.listdir(current_dir):
        print(f"- {file}")
    
    # Start the server
    server_address = ('', 8000)
    httpd = HTTPServer(server_address, SimpleHTTPRequestHandler)
    print("\nServer started at http://localhost:8000")
    print("Press Ctrl+C to stop the server")
    httpd.serve_forever()

if __name__ == '__main__':
    try:
        start_server()
    except KeyboardInterrupt:
        print("\nServer stopped.")