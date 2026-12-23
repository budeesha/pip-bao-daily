#!/usr/bin/env bash
# Waits (up to 9 minutes per call) for GitHub's result of the last commit, then downloads it to results/.
SHA="${1:-$(git rev-parse HEAD)}"; URL="https://github.com/budeesha/pip-bao-daily/releases/download/run-$SHA"
get() { curl -fsSL -o "results/$1" "$URL/$1" 2>/dev/null; }
if [ -z "$1" ] && ! git diff --name-only HEAD~1 HEAD | grep -qx episode.json; then
  echo "The last commit did not change episode.json, so GitHub is not rendering it."; exit 1
fi
rm -rf results/{status.json,log.txt,sheet.jpg,photos.jpg,post.json,final.mp4}; mkdir -p results
for _ in $(seq 36); do
  if get status.json; then
    cat results/status.json; echo; get log.txt; tail -40 results/log.txt; get sheet.jpg; get photos.jpg; get post.json; get final.mp4 && echo "VIDEO $URL/final.mp4"
    grep -q '"result":"success"' results/status.json && exit 0
    echo "The run FAILED. See results/log.txt"; exit 1
  fi
  sleep 15
done
echo "Still waiting for run-$SHA. Run this again."; exit 2
