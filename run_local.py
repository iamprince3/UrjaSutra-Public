import subprocess
import sys
import time
import os
import signal

def start_backend():
    print("[Launcher] Starting FastAPI Backend on port 8000...")
    
    # Check if we are on Windows
    if os.name == 'nt':
        python_exe = os.path.join("apps", "api", ".venv", "Scripts", "python.exe")
    else:
        python_exe = os.path.join("apps", "api", ".venv", "bin", "python")
        
    backend = subprocess.Popen(
        [python_exe, "-m", "uvicorn", "app.main:app", "--reload", "--port", "8000"],
        cwd="apps/api"
    )
    return backend

def start_frontend():
    print("[Launcher] Starting Next.js Frontend on port 3000...")
    
    # Inject an alternative SWC cache directory to bypass Windows permissions errors
    env = os.environ.copy()
    env["SWC_NATIVE_BINDING_CACHE"] = os.path.join(os.getcwd(), "apps", "web", ".swc_cache")
    os.makedirs(env["SWC_NATIVE_BINDING_CACHE"], exist_ok=True)
    
    # Use npx pnpm to ensure it works across environments
    frontend = subprocess.Popen(
        "npx pnpm run dev",
        cwd="apps/web",
        shell=True,
        env=env
    )
    return frontend

def main():
    print("=======================================")
    print(" URJASUTRA V4 LOCALHOST LAUNCHER")
    print("=======================================")
    
    backend = start_backend()
    
    # Wait a few seconds for backend to start before starting frontend
    time.sleep(3)
    frontend = start_frontend()
    
    print("\n=======================================")
    print(" SERVICES RUNNING")
    print(" Frontend: http://localhost:3000")
    print(" Backend API: http://localhost:8000")
    print(" API Docs: http://localhost:8000/docs")
    print("=======================================")
    print(" Press Ctrl+C to stop all services\n")
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[Launcher] Shutting down services...")
        try:
            backend.terminate()
            if os.name == 'nt':
                # On Windows, shell=True spawns a cmd process which spawns node. 
                # Terminating the cmd process doesn't terminate node. We need to kill the process group.
                # Since we didn't use process groups, we use taskkill
                subprocess.call(['taskkill', '/F', '/T', '/PID', str(frontend.pid)])
            else:
                frontend.terminate()
        except Exception as e:
            print(f"Error shutting down: {e}")
        
        print("[Launcher] Shutdown complete.")
        sys.exit(0)

if __name__ == "__main__":
    main()
