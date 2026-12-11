import asyncio
import time
import statistics
import json
import sys
import httpx

BASE_URL = "http://localhost:8000"
CONCURRENT_USERS = 100
TEST_DURATION_SECONDS = 60

ENDPOINTS = [
    "/health",
    "/api/v1/categories/",
    "/api/v1/categories/popular",
]

results = []
stop_event = asyncio.Event()

async def worker(user_id: int, client: httpx.AsyncClient):
    endpoint_idx = user_id % len(ENDPOINTS)
    endpoint = ENDPOINTS[endpoint_idx]
    
    while not stop_event.is_set():
        start_time = time.perf_counter()
        success = False
        status_code = 0
        try:
            resp = await client.get(endpoint, timeout=10.0)
            status_code = resp.status_code
            success = (resp.status_code == 200)
        except Exception:
            status_code = 500
            success = False
        
        latency_ms = (time.perf_counter() - start_time) * 1000.0
        results.append({
            "timestamp": time.time(),
            "endpoint": endpoint,
            "status": status_code,
            "success": success,
            "latency_ms": latency_ms
        })
        
        # User pacing (15ms delay)
        await asyncio.sleep(0.015)

async def main():
    print("=" * 65)
    print("Starting ReCircle Benchmark Load Test (Public High Throughput)")
    print(f"Target URL: {BASE_URL}")
    print(f"Virtual Concurrent Users: {CONCURRENT_USERS}")
    print(f"Duration: {TEST_DURATION_SECONDS} seconds (1 minute)")
    print("=" * 65)

    limits = httpx.Limits(max_keepalive_connections=CONCURRENT_USERS * 4, max_connections=CONCURRENT_USERS * 8)
    async with httpx.AsyncClient(base_url=BASE_URL, limits=limits) as client:
        workers = [asyncio.create_task(worker(i, client)) for i in range(CONCURRENT_USERS)]
        
        start = time.time()
        for s in range(TEST_DURATION_SECONDS):
            await asyncio.sleep(1)
            elapsed = int(time.time() - start)
            req_count = len(results)
            rps = req_count / max(1, elapsed)
            sys.stdout.write(f"\rElapsed: {elapsed:2d}s | Requests: {req_count:6d} | Current RPS: {rps:6.1f} req/sec")
            sys.stdout.flush()

        stop_event.set()
        await asyncio.gather(*workers, return_exceptions=True)

    total_elapsed = time.time() - start
    print("\n" + "=" * 65)
    print("Baseline Load Test Execution Complete!")

    if not results:
        print("No requests were completed.")
        return

    latencies = [r["latency_ms"] for r in results]
    successes = [r for r in results if r["success"]]
    failures = [r for r in results if not r["success"]]

    total_reqs = len(results)
    rps = total_reqs / total_elapsed

    min_latency = min(latencies)
    avg_latency = statistics.mean(latencies)
    max_latency = max(latencies)
    p50 = statistics.quantiles(latencies, n=100)[49] if len(latencies) >= 100 else avg_latency
    p90 = statistics.quantiles(latencies, n=100)[89] if len(latencies) >= 100 else max_latency
    p95 = statistics.quantiles(latencies, n=100)[94] if len(latencies) >= 100 else max_latency
    p99 = statistics.quantiles(latencies, n=100)[98] if len(latencies) >= 100 else max_latency

    summary = {
        "concurrent_users": CONCURRENT_USERS,
        "duration_seconds": round(total_elapsed, 2),
        "total_requests": total_reqs,
        "successful_requests": len(successes),
        "failed_requests": len(failures),
        "success_rate_pct": round((len(successes) / total_reqs) * 100, 2),
        "requests_per_second": round(rps, 2),
        "latency_ms": {
            "min": round(min_latency, 2),
            "avg": round(avg_latency, 2),
            "max": round(max_latency, 2),
            "p50": round(p50, 2),
            "p90": round(p90, 2),
            "p95": round(p95, 2),
            "p99": round(p99, 2),
        }
    }

    print("\n" + "=" * 65)
    print("Baseline Load Test Results Summary")
    print("=" * 65)
    print(f"Virtual Users:          {summary['concurrent_users']}")
    print(f"Total Duration:         {summary['duration_seconds']} sec")
    print(f"Total Requests Sent:    {summary['total_requests']:,}")
    print(f"Successful Requests:    {summary['successful_requests']:,} ({summary['success_rate_pct']}%)")
    print(f"Failed Requests:        {summary['failed_requests']:,}")
    print(f"Requests/Second (RPS):  {summary['requests_per_second']:,} req/sec")
    print("\n--- Response Latency Metrics ---")
    print(f"Minimum Response Time:  {summary['latency_ms']['min']} ms")
    print(f"Average Response Time:  {summary['latency_ms']['avg']} ms")
    print(f"Maximum Response Time:  {summary['latency_ms']['max']} ms ({round(summary['latency_ms']['max']/1000, 2)} s)")
    print(f"P50 (Median):           {summary['latency_ms']['p50']} ms")
    print(f"P90 Latency:            {summary['latency_ms']['p90']} ms")
    print(f"P95 Latency:            {summary['latency_ms']['p95']} ms")
    print(f"P99 Latency:            {summary['latency_ms']['p99']} ms")
    print("=" * 65)

    with open("load_test_results.json", "w") as f:
        json.dump(summary, f, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
