import json
import time
import urllib.request

URL = "http://127.0.0.1:8000/api/analyze-fast"
payload = json.dumps({
    "project_description": "Create a clinic appointment and prescription management platform for doctors, receptionists, and patients. Include slot booking, automated SMS/email reminders, digital prescriptions, billing history, role-based access control, and a doctor analytics dashboard."
}).encode("utf-8")

req = urllib.request.Request(URL, data=payload, headers={"Content-Type": "application/json"}, method="POST")

start = time.perf_counter()
try:
    with urllib.request.urlopen(req, timeout=120) as resp:
        print("Status:", resp.status, "Time:", round(time.perf_counter() - start, 2), "s")
except Exception as exc:
    print("FAILED in", round(time.perf_counter() - start, 2), "s ->", exc)
