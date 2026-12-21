"""Start the packaged CPU training service on the desktop loopback interface."""

import multiprocessing
import os

import uvicorn


if __name__ == "__main__":
    multiprocessing.freeze_support()
    os.environ.setdefault("OMP_NUM_THREADS", "2")
    os.environ.setdefault("MKL_NUM_THREADS", "2")
    from app.main import app

    uvicorn.run(app, host="127.0.0.1", port=8000, loop="asyncio", http="h11", ws="none")
