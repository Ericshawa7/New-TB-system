from http.server import HTTPServer, SimpleHTTPRequestHandler
import webbrowser

def start_server():
    server = HTTPServer(('0.0.0.0', 8000), SimpleHTTPRequestHandler)
    print("\nLocal server started!")
    print("\nYou can access your site locally at:")
    print("http://localhost:8000")
    print("\nTo make it accessible from other devices:")
    print("1. Open a new terminal")
    print("2. Navigate to the folder containing ngrok.exe")
    print("3. Run: ./ngrok http 8000")
    print("\nPress Ctrl+C to stop the server")
    
    server.serve_forever()

if __name__ == '__main__':
    start_server()