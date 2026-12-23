#!/usr/bin/env python3
"""本地游戏厅服务：静态文件 + 把游戏存档写入本地文件夹。

启动：python server.py [端口]
存档位置：
  saves/<游戏id>.srm        游戏内电池存档
  save-states/<游戏id>.state 即时存档
"""
import json
import os
import re
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
SAVE_DIR = os.path.join(ROOT, 'saves')
STATE_DIR = os.path.join(ROOT, 'save-states')
ROM_DIR = os.path.join(ROOT, 'roms')
DELETED_FILE = os.path.join(ROOT, 'deleted-games.json')
DELETED_LOCK = threading.Lock()
CERT_DIR = os.path.join(ROOT, 'certs')
CA_CERT = os.path.join(CERT_DIR, 'arcade-ca.crt')
CA_KEY = os.path.join(CERT_DIR, 'arcade-ca.key')
SERVER_CERT = os.path.join(CERT_DIR, 'server.crt')
SERVER_KEY = os.path.join(CERT_DIR, 'server.key')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8099
HTTPS_PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8443
SAFE_ID = re.compile(r'^[A-Za-z0-9_-]{1,64}$')
MAX_BODY = 64 * 1024 * 1024


class GameHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        if self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def parse_api(self):
        parts = [p for p in urlparse(self.path).path.split('/') if p]
        if len(parts) != 3 or parts[0] != 'api':
            return None, None, None
        kind, game_id = parts[1], unquote(parts[2])
        if kind not in ('save', 'state') or not SAFE_ID.match(game_id):
            return None, None, None
        return kind, game_id, (SAVE_DIR if kind == 'save' else STATE_DIR)

    @staticmethod
    def file_path(folder, game_id, kind):
        return os.path.join(folder, game_id + ('.srm' if kind == 'save' else '.state'))

    def do_GET(self):
        if urlparse(self.path).path == '/ca.crt':
            if not os.path.isfile(CA_CERT):
                self.send_error(404)
                return
            with open(CA_CERT, 'rb') as handle:
                data = handle.read()
            self.send_response(200)
            self.send_header('Content-Type', 'application/x-x509-ca-cert')
            self.send_header('Content-Disposition', 'attachment; filename="arcade-ca.crt"')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if urlparse(self.path).path == '/api/deleted':
            with DELETED_LOCK:
                deleted = read_deleted_games()
            body = json.dumps(deleted, ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        kind, game_id, folder = self.parse_api()
        if kind is None:
            return super().do_GET()
        path = self.file_path(folder, game_id, kind)
        if not os.path.isfile(path):
            self.send_error(404)
            return
        with open(path, 'rb') as handle:
            data = handle.read()
        self.send_response(200)
        self.send_header('Content-Type', 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        parts = [p for p in urlparse(self.path).path.split('/') if p]
        if len(parts) == 3 and parts[0] == 'api' and parts[1] == 'deleted':
            game_id = unquote(parts[2])
            if not SAFE_ID.match(game_id):
                self.send_error(400)
                return
            with DELETED_LOCK:
                deleted = read_deleted_games()
                if game_id not in deleted:
                    deleted.append(game_id)
                    write_deleted_games(deleted)
            self.send_response(204)
            self.end_headers()
            return
        kind, game_id, folder = self.parse_api()
        if kind is None:
            self.send_error(404)
            return
        try:
            length = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            self.send_error(400)
            return

        data = self.rfile.read(length)
        os.makedirs(folder, exist_ok=True)
        path = self.file_path(folder, game_id, kind)
        tmp_fd, tmp_path = tempfile.mkstemp(dir=folder)
        try:
            with os.fdopen(tmp_fd, 'wb') as handle:
                handle.write(data)
            os.replace(tmp_path, path)
        except OSError:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass
            self.send_error(500)
            return
        self.send_response(204)
        self.end_headers()

    def do_DELETE(self):
        # 只允许删除 roms/ 目录下的单个文件，拒绝路径穿越
        parts = [p for p in urlparse(self.path).path.split('/') if p]
        if len(parts) != 3 or parts[0] != 'api' or parts[1] != 'rom':
            self.send_error(404)
            return
        name = unquote(parts[2])
        if not name or name != os.path.basename(name) or name in ('.', '..'):
            self.send_error(400)
            return
        path = os.path.join(ROM_DIR, name)
        if not os.path.isfile(path):
            self.send_error(404)
            return
        try:
            os.remove(path)
        except OSError:
            self.send_error(500)
            return
        self.send_response(204)
        self.end_headers()

    def log_message(self, fmt, *args):
        # 静态资源不刷屏，只保留接口请求和错误
        text = ' '.join(str(item) for item in args)
        if '/api/' in text or re.search(r'\s5\d\d|\s4\d\d', text):
            super().log_message(fmt, *args)


def read_deleted_games():
    try:
        with open(DELETED_FILE, 'r', encoding='utf-8') as handle:
            value = json.load(handle)
        if isinstance(value, list):
            return [str(item) for item in value]
    except (OSError, ValueError):
        pass
    return []


def write_deleted_games(ids):
    temp_path = DELETED_FILE + '.tmp'
    with open(temp_path, 'w', encoding='utf-8') as handle:
        json.dump(ids, handle, ensure_ascii=False, indent=2)
    os.replace(temp_path, DELETED_FILE)


def local_addresses():
    """列出本机局域网 IPv4 地址，方便手机访问。"""
    import socket
    result = set()
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith('127.') and ip != '0.0.0.0':
                result.add(ip)
    except OSError:
        pass
    return sorted(result)


def primary_address():
    """默认路由所在网卡的 IPv4 地址（通常是手机能访问的那个）。"""
    import socket
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(('8.8.8.8', 80))
        return sock.getsockname()[0]
    except OSError:
        return None
    finally:
        sock.close()


def certificate_covers(ips):
    """检查现有服务器证书：是否在有效期内，且覆盖当前所有局域网 IP。"""
    try:
        import datetime
        from cryptography import x509
        with open(SERVER_CERT, 'rb') as handle:
            cert = x509.load_pem_x509_certificate(handle.read())
        now = datetime.datetime.now(datetime.timezone.utc)
        if cert.not_valid_after_utc < now + datetime.timedelta(days=7):
            return False
        san = cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        covered = {str(item) for item in san.get_values_for_type(x509.IPAddress)}
        return all(ip in covered for ip in ips)
    except Exception:
        return False


def ensure_certificates(ips):
    """首次生成局域网 CA；服务器证书按当前 IP 自动签发或续期。

    手机安装一次 arcade-ca.crt 后即可长期信任；电脑 IP 变化只会重签服务器证书。
    """
    import datetime
    import ipaddress
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

    os.makedirs(CERT_DIR, exist_ok=True)
    now = datetime.datetime.now(datetime.timezone.utc)

    if not (os.path.isfile(CA_CERT) and os.path.isfile(CA_KEY)):
        ca_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        name = x509.Name([
            x509.NameAttribute(NameOID.COMMON_NAME, 'Arcade Local CA'),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'Arcade Local'),
        ])
        ca_cert = (
            x509.CertificateBuilder()
            .subject_name(name)
            .issuer_name(name)
            .public_key(ca_key.public_key())
            .serial_number(x509.random_serial_number())
            .not_valid_before(now - datetime.timedelta(days=1))
            .not_valid_after(now + datetime.timedelta(days=3650))
            .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
            .add_extension(x509.KeyUsage(
                digital_signature=True, content_commitment=False,
                key_encipherment=False, data_encipherment=False,
                key_agreement=False, key_cert_sign=True,
                crl_sign=True, encipher_only=False, decipher_only=False,
            ), critical=True)
            .add_extension(x509.SubjectKeyIdentifier.from_public_key(ca_key.public_key()), critical=False)
            .sign(ca_key, hashes.SHA256())
        )
        with open(CA_KEY, 'wb') as handle:
            handle.write(ca_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.PKCS8,
                encryption_algorithm=serialization.NoEncryption(),
            ))
        with open(CA_CERT, 'wb') as handle:
            handle.write(ca_cert.public_bytes(serialization.Encoding.PEM))

    if certificate_covers(ips):
        return

    with open(CA_KEY, 'rb') as handle:
        ca_key = serialization.load_pem_private_key(handle.read(), password=None)
    with open(CA_CERT, 'rb') as handle:
        ca_cert = x509.load_pem_x509_certificate(handle.read())

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    san_items = [
        x509.DNSName('localhost'),
        x509.IPAddress(ipaddress.ip_address('127.0.0.1')),
        x509.IPAddress(ipaddress.ip_address('::1')),
    ]
    for ip in ips:
        san_items.append(x509.IPAddress(ipaddress.ip_address(ip)))
    cert = (
        x509.CertificateBuilder()
        .subject_name(x509.Name([
            x509.NameAttribute(NameOID.COMMON_NAME, 'Arcade Local Server'),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'Arcade Local'),
        ]))
        .issuer_name(ca_cert.subject)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - datetime.timedelta(days=1))
        .not_valid_after(now + datetime.timedelta(days=397))
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .add_extension(x509.KeyUsage(
            digital_signature=True, content_commitment=False,
            key_encipherment=True, data_encipherment=False,
            key_agreement=False, key_cert_sign=False,
            crl_sign=False, encipher_only=False, decipher_only=False,
        ), critical=True)
        .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
        .add_extension(x509.SubjectAlternativeName(san_items), critical=False)
        .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(ca_key.public_key()), critical=False)
        .sign(ca_key, hashes.SHA256())
    )
    with open(SERVER_KEY, 'wb') as handle:
        handle.write(key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption(),
        ))
    with open(SERVER_CERT, 'wb') as handle:
        handle.write(cert.public_bytes(serialization.Encoding.PEM))


def main():
    os.makedirs(SAVE_DIR, exist_ok=True)
    os.makedirs(STATE_DIR, exist_ok=True)
    ips = local_addresses()
    primary = primary_address()
    if primary and primary not in ips:
        ips.append(primary)

    # 电脑端 HTTP，保持原地址不变
    server = ThreadingHTTPServer(('0.0.0.0', PORT), GameHandler)
    print('游戏厅已启动：http://127.0.0.1:%d/index.html' % PORT)

    # 手机端 HTTPS：Service Worker / 离线安装需要安全上下文
    https_ready = False
    try:
        import ssl
        ensure_certificates(ips)
        https_server = ThreadingHTTPServer(('0.0.0.0', HTTPS_PORT), GameHandler)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(SERVER_CERT, SERVER_KEY)
        https_server.socket = context.wrap_socket(https_server.socket, server_side=True)
        threading.Thread(target=https_server.serve_forever, daemon=True).start()
        https_ready = True
    except Exception as error:
        print('HTTPS 启动失败：%s' % error)
        print('手机离线版需要 HTTPS，请检查 certs/ 目录或改用电脑访问。')

    if https_ready:
        mobile_ips = [primary] if primary else ips
        for ip in mobile_ips:
            print('手机访问（HTTPS）：https://%s:%d/index.html' % (ip, HTTPS_PORT))
        if mobile_ips:
            print('手机首次安装证书：http://%s:%d/ca.crt' % (mobile_ips[0], PORT))
            print('  iPhone：安装后到“设置 → 通用 → 关于本机 → 证书信任设置”开启完全信任')
            print('  安卓：设置 → 安全 → 加密与凭据 → 安装证书 → CA 证书')
    print('游戏存档目录：%s' % SAVE_DIR)
    print('即时存档目录：%s' % STATE_DIR)
    print('关闭此窗口即可停止服务。')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
