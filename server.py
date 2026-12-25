"""Offline/LAN game host, uses Python standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, secrets, threading, socket, webbrowser, argparse
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parent/'web'
KEY=secrets.token_urlsafe(24)
LOCK=threading.Lock()
UPLOAD_KEY=secrets.token_urlsafe(18)
UPLOADS=[]
STATE={'id':'','turn':-1,'phase':'idle','teams':['Снеговики','Морозко'],'scores':[0,0],'locked':None,'blocked':[]}
def address():
    try:
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
            s.connect(('192.0.2.1',9)); return s.getsockname()[0]
    except OSError: return '127.0.0.1'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args): pass
    def json(self,obj,status=200):
        raw=json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw)
    def do_GET(self):
        path=urlparse(self.path).path
        if path=='/api/info':return self.json({'server':True,'address':f'{address()}:{self.server.server_port}'})
        if path=='/api/state':
            with LOCK: return self.json(STATE)
        if path=='/api/import-info':
            if self.headers.get('X-Host-Key')!=KEY:return self.json({'error':'forbidden'},403)
            return self.json({'token':UPLOAD_KEY})
        if path=='/api/take':
            if self.headers.get('X-Host-Key')!=KEY:return self.json({'error':'forbidden'},403)
            with LOCK:
                if not UPLOADS:return self.json({'empty':True})
                name,body=UPLOADS.pop(0)
            self.send_response(200);self.send_header('Content-Type','application/octet-stream');self.send_header('Content-Length',str(len(body)));self.send_header('X-File-Name',name);self.end_headers();self.wfile.write(body);return
        return super().do_GET()
    def do_POST(self):
        global STATE
        try:
            size=int(self.headers.get('Content-Length','0'))
            if urlparse(self.path).path=='/api/upload':
                if self.headers.get('X-Upload-Key')!=UPLOAD_KEY:return self.json({'error':'forbidden'},403)
                name=self.headers.get('X-File-Name','')
                if not 0<size<=20*1024*1024 or not 0<len(name)<=800 or not name.isascii():return self.json({'error':'size/name'},400)
                body=self.rfile.read(size)
                with LOCK:
                    if len(UPLOADS)>=5 or sum(len(x[1]) for x in UPLOADS)+size>50*1024*1024:return self.json({'error':'queue full'},429)
                    UPLOADS.append((name,body))
                return self.json({'ok':True})
            if not 0<size<=65536:return self.json({'error':'size'},400)
            data=json.loads(self.rfile.read(size))
            path=urlparse(self.path).path
            with LOCK:
                if path=='/api/state':
                    if not secrets.compare_digest(self.headers.get('X-Host-Key',''),KEY):return self.json({'error':'forbidden'},403)
                    if not isinstance(data,dict) or not isinstance(data.get('teams'),list) or len(data['teams'])!=2:return self.json({'error':'invalid'},400)
                    if data.get('id')==STATE['id'] and data.get('turn')==STATE['turn'] and data.get('phase')=='live' and STATE.get('phase')=='live' and STATE.get('locked') is not None and STATE['locked'] not in data.get('blocked',[]):data['locked']=STATE['locked']
                    STATE=data;return self.json({'ok':True})
                if path=='/api/buzz':
                    team=data.get('team')
                    if type(team) is not int or team not in (0,1) or data.get('id')!=STATE['id'] or data.get('turn')!=STATE['turn'] or STATE['phase']!='live' or STATE['locked'] is not None or team in STATE.get('blocked',[]):return self.json({'ok':False})
                    STATE['locked']=team; return self.json({'ok':True})
            return self.json({'error':'not found'},404)
        except (ValueError,TypeError,KeyError,AttributeError):return self.json({'error':'invalid'},400)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8765);p.add_argument('--no-browser',action='store_true');a=p.parse_args()
    server=ThreadingHTTPServer(('0.0.0.0',a.port),Handler)
    url=f'http://127.0.0.1:{server.server_port}/index.html#host={KEY}'
    print('Экран ведущего:',url,flush=True);print('Пульты:',f'http://{address()}:{server.server_port}/index.html?remote=1',flush=True)
    if not a.no_browser:webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
