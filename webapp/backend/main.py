# Entrypoint proxy for uvicorn
import os
import sys
import uvicorn
from app.main import app

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    host = os.getenv("HOST", "0.0.0.0")
    print(f"\n🚀 Starting Forensics Backend on http://localhost:{port}\n")
    uvicorn.run("main:app", host=host, port=port, reload=True)

