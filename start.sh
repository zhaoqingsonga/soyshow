#!/bin/bash
cd "$(dirname "$0")"
pip3 install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 3536 --reload
