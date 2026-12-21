"""Local network discovery; no accounts or school records are broadcast."""
import socket
import threading
from contextlib import contextmanager


@contextmanager
def advertise(port=8101):
    connection = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    stopped = threading.Event()
    try:
        connection.bind(("0.0.0.0", port))
        connection.settimeout(.25)
    except OSError:
        connection.close()
        yield
        return

    def answer():
        while not stopped.is_set():
            try:
                message, address = connection.recvfrom(64)
                if message == b"learnai-discover-v1":
                    connection.sendto(b"learnai-school-v1:8100", address)
            except socket.timeout:
                continue
            except OSError:
                break

    thread = threading.Thread(target=answer, daemon=True)
    thread.start()
    try:
        yield
    finally:
        stopped.set()
        connection.close()
        thread.join(timeout=1)
