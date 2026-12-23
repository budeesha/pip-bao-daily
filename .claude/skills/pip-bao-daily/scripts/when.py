"""Print the episode date and the posting time, for a US audience.

Episode date = today's date in Asia/Colombo (the daily run starts at 6:36 am there, the evening before in the US).
Posting time = 07:00 America/New_York on that date. The owner's own job sets it: the video must be handed over 90 minutes before.
"""
import datetime as dt, json, sys
from zoneinfo import ZoneInfo

now = dt.datetime.now(dt.timezone.utc)
d = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else now.astimezone(ZoneInfo("Asia/Colombo")).date()
due = dt.datetime(d.year, d.month, d.day, 7, 0, tzinfo=ZoneInfo("America/New_York"))
last = due - dt.timedelta(minutes=90)
print(json.dumps({"date": d.isoformat(), "pretty": d.strftime("%B ") + str(d.day), "weekday": d.strftime("%A"), "posts_at": due.isoformat(),
                  "hand_over_before": last.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "too_late": now > last}))
