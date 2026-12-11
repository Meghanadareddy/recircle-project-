import argparse
import os
import signal
import subprocess
import sys
import time

processes: list[subprocess.Popen] = []


def terminate_processes(sig=None, frame=None):
    print("\n[start.py] Gracefully stopping backend services...")
    for proc in processes:
        if proc.poll() is None:
            proc.terminate()

    for proc in processes:
        if proc.poll() is None:
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
    print("[start.py] All backend processes terminated.")
    sys.exit(0)


def main():
    parser = argparse.ArgumentParser(description="ReCircle Unified Backend Server & Celery Worker Launcher")
    parser.add_argument("--host", "-H", default=os.getenv("HOST", "0.0.0.0"), help="Host IP binding (default: 0.0.0.0)")
    parser.add_argument("--port", "-p", type=int, default=int(os.getenv("PORT", "8000")), help="Port binding (default: 8000)")
    parser.add_argument("--workers", "-w", type=int, default=int(os.getenv("WEB_WORKERS", "1")), help="Number of Uvicorn web workers")
    parser.add_argument("--reload", "-r", action="store_true", help="Enable Uvicorn auto-reload for development")
    parser.add_argument("--with-beat", "-b", action="store_true", help="Also start Celery Beat periodic scheduler")
    parser.add_argument("--no-celery", action="store_true", help="Disable starting Celery background worker")

    args = parser.parse_args()

    # Register signal handlers for SIGINT (Ctrl+C) and SIGTERM
    signal.signal(signal.SIGINT, terminate_processes)
    signal.signal(signal.SIGTERM, terminate_processes)

    print("=" * 65)
    print("      Starting ReCircle Enterprise Backend System")
    print(f"      Host: {args.host}")
    print(f"      Port: {args.port}")
    print(f"      Uvicorn Workers: {args.workers}")
    print(f"      Celery Worker Enabled: {not args.no_celery}")
    print(f"      Celery Beat Enabled: {args.with_beat}")
    print("=" * 65)

    # 1. Start Celery Worker (if enabled)
    if not args.no_celery:
        celery_cmd = [
            sys.executable,
            "-m",
            "celery",
            "-A",
            "celery_worker.celery_app",
            "worker",
            "--loglevel=info",
        ]
        # On Windows, prefork pool requires solo or gevent execution
        if sys.platform == "win32":
            celery_cmd.extend(["-P", "solo"])

        print("[start.py] Launching Celery Worker Process...")
        celery_proc = subprocess.Popen(celery_cmd)
        processes.append(celery_proc)

    # 2. Start Celery Beat (if requested)
    if args.with_beat and not args.no_celery:
        beat_cmd = [
            sys.executable,
            "-m",
            "celery",
            "-A",
            "celery_worker.celery_app",
            "beat",
            "--loglevel=info",
        ]
        print("[start.py] Launching Celery Beat Scheduler Process...")
        beat_proc = subprocess.Popen(beat_cmd)
        processes.append(beat_proc)

    # 3. Start Uvicorn Server
    uvicorn_cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "main:app",
        "--host",
        args.host,
        "--port",
        str(args.port),
    ]

    if args.reload:
        uvicorn_cmd.append("--reload")
    elif args.workers > 1:
        uvicorn_cmd.extend(["--workers", str(args.workers)])

    print(f"[start.py] Launching Uvicorn Web Server at http://{args.host}:{args.port} ...")
    uvicorn_proc = subprocess.Popen(uvicorn_cmd)
    processes.append(uvicorn_proc)

    # Monitor subprocesses
    try:
        while True:
            time.sleep(1)
            for proc in processes:
                if proc.poll() is not None:
                    print(f"[start.py] Process {proc.pid} exited with code {proc.returncode}. Shutting down remaining services...")
                    terminate_processes()
    except KeyboardInterrupt:
        terminate_processes()


if __name__ == "__main__":
    main()
