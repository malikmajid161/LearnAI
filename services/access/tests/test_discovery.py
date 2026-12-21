import socket
from services.access.discovery import advertise


def test_discovery_answers_only_the_service_query_without_school_data():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as client:
        client.bind(("127.0.0.1", 0))
        client.settimeout(.1)
        # Reserve an ephemeral listener port without depending on the real class server.
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as reservation:
            reservation.bind(("127.0.0.1", 0))
            port = reservation.getsockname()[1]
        with advertise(port):
            client.sendto(b"learnai-discover-v1", ("127.0.0.1", port))
            assert client.recvfrom(128)[0] == b"learnai-school-v1:8100"
            client.sendto(b"other-query", ("127.0.0.1", port))
            import pytest
            with pytest.raises(socket.timeout):
                client.recvfrom(128)
