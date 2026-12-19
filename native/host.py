"""Firefox native messaging host for interactive Windows DeepL automation."""
import json, struct, sys, subprocess
from pathlib import Path

def read_message(stream):
    header = stream.read(4)
    if len(header) != 4: raise ValueError('Missing message header')
    size = struct.unpack('<I', header)[0]
    if size > 65536: raise ValueError('Message too large')
    data = stream.read(size)
    if len(data) != size: raise ValueError('Incomplete message')
    return json.loads(data.decode('utf-8'))

def write_message(stream, message):
    data = json.dumps(message, ensure_ascii=False).encode('utf-8')
    stream.write(struct.pack('<I', len(data)) + data); stream.flush()

def translate(title):
    import msvcrt
    import os
    lockpath = Path(os.environ['LOCALAPPDATA']) / 'PageTextExtractor-deepl.lock'
    with lockpath.open('a+b') as lock:
        lock.seek(0)
        try: msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError: return {'error': 'DeepL is busy. Retry after the current translation.'}
        try:
            exe = Path(os.environ['SystemRoot']) / 'System32/WindowsPowerShell/v1.0/powershell.exe'
            result = subprocess.run([str(exe), '-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', str(Path(__file__).with_name('translate.ps1'))], input=title.encode('utf-8'), capture_output=True, timeout=65, creationflags=subprocess.CREATE_NO_WINDOW)
            if result.returncode: return {'error': 'DeepL PowerShell helper failed.'}
            response = json.loads(result.stdout.decode('utf-8-sig'))
            if not isinstance(response, dict): raise ValueError('Invalid helper response')
            return response
        finally:
            lock.seek(0); msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)

if __name__ == '__main__':
    try:
        request = read_message(sys.stdin.buffer)
        title = request.get('title')
        if not isinstance(title,str) or not title.strip() or len(title)>4000: raise ValueError('Invalid title')
        response = translate(title)
    except subprocess.TimeoutExpired: response = {'error':'DeepL helper timed out; clipboard restoration may not have completed.'}
    except Exception as exc: response = {'error':str(exc)}
    write_message(sys.stdout.buffer,response)
