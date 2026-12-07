import socket

from django.conf import settings
from django.contrib.staticfiles.management.commands.runserver import Command as StaticFilesRunserverCommand


def _lan_ip():
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(('192.0.2.1', 80))
        address = probe.getsockname()[0]
        return address if not address.startswith('127.') else ''
    except OSError:
        return ''
    finally:
        probe.close()


class Command(StaticFilesRunserverCommand):
    default_addr = '0.0.0.0' if settings.DEBUG else '127.0.0.1'

    def on_bind(self, server_port):
        if self.addr != '0.0.0.0':
            return super().on_bind(server_port)
        self.addr = '127.0.0.1'
        try:
            super().on_bind(server_port)
        finally:
            self.addr = '0.0.0.0'
        address = _lan_ip()
        if address:
            self.stdout.write(f'Phone on the same Wi-Fi: http://{address}:{server_port}/')
