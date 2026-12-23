"""Print the episode date and the posting time, for a US audience.

Posting time = 07:00 America/New_York. The owner's own job sets it: the video must be handed over 90 minutes before.
Episode date = the date of the next posting time that is still at least 2.5 hours away.
"""
import datetime as dt, json, sys
from zoneinfo import ZoneInfo

US = ZoneInfo("America/New_York")
def episode(now):
    d = now.astimezone(US).date()
    while dt.datetime(d.year, d.month, d.day, 7, tzinfo=US) - now.astimezone(dt.timezone.utc) < dt.timedelta(hours=2.5): d += dt.timedelta(days=1)
    return d

if __name__ == "__main__":
    d = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else episode(dt.datetime.now(dt.timezone.utc))
    due = dt.datetime(d.year, d.month, d.day, 7, tzinfo=US).astimezone(dt.timezone.utc)
    print(json.dumps({"date": d.isoformat(), "pretty": d.strftime("%B ") + str(d.day), "weekday": d.strftime("%A"), "posts_at": due.isoformat(),
                      "hand_over_before": (due - dt.timedelta(minutes=90)).isoformat()}))
