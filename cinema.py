import time, urllib.request
from urllib.parse import urlsplit, parse_qs
import json, os, re, secrets, hashlib, socket, threading, datetime as dt
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
BASE=os.path.dirname(os.path.abspath(__file__)); DB=os.path.join(BASE,'data.json'); LOCK=threading.RLock()
ROWS='ABCDEFGHIJKLMNOPQRST'; SEATS={r+str(n) for r in ROWS for n in range(1,29)}; VIP='JKLM'; EXTRA=300
def hp(p,salt=None):
    salt=salt or secrets.token_hex(8)
    return salt+':'+hashlib.pbkdf2_hmac('sha256',p.encode(),salt.encode(),100000).hex()
URL=os.environ.get('KV_REST_API_URL') or os.environ.get('UPSTASH_REDIS_REST_URL')
TOKEN=os.environ.get('KV_REST_API_TOKEN') or os.environ.get('UPSTASH_REDIS_REST_TOKEN')
VERCEL=bool(os.environ.get('VERCEL'))
KEY='cinema:data'; LOCKKEY='cinema:lock'; D={}
def now(): return dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=5)  # Pakistan time
def today_(): return now().date()
def redis(*cmd):
    req=urllib.request.Request(URL,data=json.dumps(cmd).encode(),headers={'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=8) as r: return json.load(r)['result']
def fresh():
    a,e=os.environ.get('ADMIN_PASSWORD'),os.environ.get('STAFF_PASSWORD')
    if VERCEL and not (a and e): raise Err('Set ADMIN_PASSWORD and STAFF_PASSWORD in Vercel, then redeploy')
    return {'users':{'muzammil':{'role':'admin','pw':hp(a or 'muzammil182921')},'kaleem':{'role':'employee','pw':hp(e or 'kaleem123')}},
            'kv':{k:{'v':0,'data':None} for k in ('tickets','movies','shows')}}
def load():
    """Reads the latest data: Redis on Vercel, data.json on your computer."""
    if VERCEL and not (URL and TOKEN): raise Err('Database not connected. Add Upstash Redis in Vercel Storage, then redeploy')
    raw=None
    if URL: raw=redis('GET',KEY)
    elif os.path.exists(DB):
        with open(DB,encoding='utf-8') as f: raw=f.read()
    d=json.loads(raw) if raw else fresh()
    d.setdefault('auto',True); d.setdefault('sess',{}); d.setdefault('live',None)
    d['sess']={k:x for k,x in d['sess'].items() if x[1]>time.time()}
    if not d['kv']['movies']['data']: d['kv']['movies']={'v':1,'data':[{'name':'Demo Movie 1','price':600},{'name':'Demo Movie 2','price':800}]}
    if not d['kv']['shows']['data']: d['kv']['shows']={'v':1,'data':['15:00','18:00','21:00']}
    D.clear(); D.update(d)
    if not raw:
        if URL: redis('SET',KEY,json.dumps(D),'NX'); D.update(json.loads(redis('GET',KEY)))
        else: save()
def save():
    if URL: redis('SET',KEY,json.dumps(D)); return
    with open(DB+'.tmp','w',encoding='utf-8') as f: json.dump(D,f)
    os.replace(DB+'.tmp',DB)
def acquire():
    """Stops two servers from selling the same seat at the same moment."""
    if not URL: return None
    me=secrets.token_hex(8)
    for _ in range(100):
        if redis('SET',LOCKKEY,me,'NX','PX',15000): return me
        time.sleep(0.05)
    raise Err('Server is busy, please try again')
def release(me):
    if me: redis('EVAL',"if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0",1,LOCKKEY,me)
def link(x):
    x=str(x or '').strip()
    if x and not re.match(r'https?://\S+$',x): raise Err('The link must start with https://')
    return x
def rows(k): return D['kv'][k]['data'] or []
def put(k,data): D['kv'][k]={'v':D['kv'][k]['v']+1,'data':data}; save()
def nice(v):
    h,m=map(int,v.split(':')); return f"{h%12 or 12}:{m:02d} {'AM' if h<12 else 'PM'}"
def clean(s,n): return re.sub(r'[<>"\'&]','',str(s)).strip()[:n]
def public(t): return {k:t.get(k) for k in ('id','code','name','movie','date','show','seats','total','status','approval','entered','paid')}
class Err(Exception): pass
def watch(b):
    key=str(b.get('key','')).strip(); dev=str(b.get('device',''))[:40]
    r=next((r for r in rows('tickets') if key and key in (r.get('token'),r.get('code'))),None)
    if not r: raise Err('Ticket not found')
    if r['status']!='booked' or r.get('approval')=='pending': raise Err('This ticket is not confirmed')
    if not r.get('paid'): raise Err('Payment not received yet. Please pay at the counter.')
    out={k:r[k] for k in ('movie','date','show','seats')}
    seen=r.setdefault('viewers',[])
    if dev not in seen:
        if len(seen)>=len(r['seats']): raise Err('This ticket is already in use on '+str(len(seen))+' device(s)')
        seen.append(dev); save()
    out['seat']=r['seats'][seen.index(dev)]
    LIVE=D['live']
    if LIVE and all(LIVE[k]==r[k] for k in ('movie','date','show')): out.update(link=LIVE['link'],elapsed=time.time()-LIVE['t'])
    return out

def book(b):
    movie=next((m for m in rows('movies') if m['name']==b.get('movie')),None)
    if not movie or b.get('show') not in [nice(v) for v in rows('shows')]: raise Err('This movie or show time is not available')
    today=today_()
    if b.get('date') not in [str(today+dt.timedelta(i)) for i in range(7)]: raise Err('Invalid date')
    seats=b.get('seats') or []
    if not 0<len(seats)<=8 or len(set(seats))!=len(seats) or not set(seats)<=SEATS: raise Err('Select 1 to 8 seats')
    name,phone=clean(b.get('name',''),40),clean(b.get('phone',''),20)
    if not name or len(re.sub(r'\D','',phone))<10: raise Err('Enter your name and a valid phone number')
    t=rows('tickets')
    if any(r['status']=='booked' and (r['movie'],r['date'],r['show'])==(movie['name'],b['date'],b['show']) and set(r['seats'])&set(seats) for r in t): raise Err('A seat was just taken. Please choose another')
    if sum(r.get('phone')==phone and r.get('approval')=='pending' and r['status']=='booked' for r in t)>=3: raise Err('This number already has 3 pending bookings')
    price=int(float(movie['price'])); vip=sum(s[0] in VIP for s in seats); total=price*len(seats)+EXTRA*vip
    r=dict(id=f'MC-{len(t)+1:05d}',code='OL'+secrets.token_hex(4).upper(),token=secrets.token_urlsafe(16),name=name,phone=phone,movie=movie['name'],date=b['date'],show=b['show'],
           seats=seats,price=price,vip=vip,total=total,cash=total,created=now().strftime('%d/%m/%Y %I:%M %p'),status='booked',source='online',approval='approved' if D['auto'] else 'pending')
    put('tickets',t+[r]); return r

def scan(code,who):
    code=str(code).strip().upper()
    for r in rows('tickets'):
        if code==r.get('code') or (r.get('source')!='online' and code==r['id']):
            if r['status']!='booked': raise Err('Ticket was cancelled or rejected')
            if r.get('approval')=='pending': raise Err('Not yet approved by admin')
            if r.get('entered'): raise Err('Ticket already used: '+r['entered'])
            if r['date']!=str(today_()): raise Err('Ticket is for '+r['date']+', not today')
            r['entered']=now().strftime('%I:%M %p')+' by '+who; put('tickets',rows('tickets'))
            return public(r)
    raise Err('Ticket not found')

def stats():
    today=str(today_()); t=rows('tickets')
    day=[r for r in t if r['date']==today and r['status']=='booked']; ok=[r for r in day if r.get('approval')!='pending']
    n=lambda x:sum(len(r['seats']) for r in x)
    live=[r for r in t if r['status']=='booked' and r.get('approval')!='pending']
    return {'auto':D['auto'],'revenue':sum(r['total'] for r in live),'movies':rows('movies'),'shows':sorted(rows('shows')),'recent':[{**public(r),'phone':r.get('phone')} for r in t[::-1][:200]],'sold':n(ok),'capacity':560*max(1,len(rows('shows'))),'online':n([r for r in ok if r.get('source')=='online']),'entered':n([r for r in ok if r.get('entered')]),
            'cash':sum(r['total'] for r in ok if r.get('source')!='online' or r.get('entered')),
            'pending':[r for r in t if r.get('approval')=='pending' and r['status']=='booked'],
            'staff':[{'name':u,'seats':n([r for r in ok if r.get('by')==u])} for u,x in D['users'].items() if x['role']=='employee']}

class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def user(self):
        m=re.search(r'sid=([\w-]+)',self.headers.get('Cookie','')); x=D['sess'].get(m.group(1)) if m else None; u=x[0] if x else None
        return (u,D['users'][u]['role']) if u in D['users'] else (None,None)
    def send(self,code,body,ctype='application/json',extra=()):
        if ctype=='application/json': body=json.dumps(body).encode()
        self.send_response(code); self.send_header('Content-Type',ctype); self.send_header('Content-Length',str(len(body)))
        for k,v in extra: self.send_header(k,v)
        self.end_headers(); self.wfile.write(body)
    def go(self,to): self.send(302,b'','text/plain',[('Location',to)])
    def route(self):
        q=parse_qs(urlsplit(self.path).query)
        if '__path' in q: self.path=q['__path'][0]  # set by vercel.json
    def do_GET(self):
        self.route()
        try:
            with LOCK: load(); self.get()
        except Err as e: self.send(503,{'error':str(e)})
        except Exception as e: print(repr(e)); self.send(500,{'error':'server error'})
    def get(self):
        p=self.path.split('?')[0]; u,role=self.user()
        with LOCK:
            if p.startswith('/api/kv/') and role and p[8:] in D['kv']: return self.send(200,D['kv'][p[8:]])
            if p=='/api/me': return self.send(200,{'user':u,'role':role})
            if p=='/api/stats' and role=='admin': return self.send(200,{**stats(),'users':[k for k,x in D['users'].items() if x['role']=='employee']})
            if p=='/api/public':
                taken={}
                for r in rows('tickets'):
                    if r['status']=='booked': taken.setdefault('|'.join((r['movie'],r['date'],r['show'])),[]).extend(r['seats'])
                return self.send(200,{'movies':[{'name':m['name'],'price':m['price']} for m in rows('movies')],'shows':[nice(v) for v in sorted(rows('shows'))],'taken':taken,'today':str(today_())})
            if p=='/api/tickets' and role: return self.send(200,[{**public(r),'phone':r.get('phone')} for r in rows('tickets') if r['status']=='booked' and r['date']>=str(today_())])
            if p.startswith('/api/ticket/'):
                r=next((r for r in rows('tickets') if r.get('token')==p[12:]),None)
                return self.send(200,public(r)) if r else self.send(404,{'error':'not found'})
        if re.fullmatch(r'/tex/[a-z_]+\.jpg',p) and os.path.isfile(os.path.join(BASE,'web',p[1:])):
            body=open(os.path.join(BASE,'web',p[1:]),'rb').read(); self.send_response(200); self.send_header('Content-Type','image/jpeg'); self.send_header('Content-Length',str(len(body))); self.send_header('Cache-Control','max-age=86400'); self.end_headers(); return self.wfile.write(body)
        if p=='/pos' and not role: return self.go('/login')
        if p=='/admin' and role!='admin': return self.go('/login')
        f={'/':'customer.html','/login':'login.html','/pos':'pos.html','/admin':'admin.html','/three.min.js':'three.min.js','/zxing.js':'zxing.js','/scan.js':'scan.js','/qr.js':'qr.js','/fx.js':'fx.js','/csm.js':'csm.js','/crowd.js':'crowd.js','/hall3d.js':'hall3d.js','/lux.css':'lux.css'}.get(p)
        if not f: return self.send(404,{'error':'not found'})
        with open(os.path.join(BASE,'web',f),'rb') as fh: body=fh.read()
        self.send(200,body,{'js':'text/javascript','css':'text/css'}.get(f.rsplit('.')[-1],'text/html; charset=utf-8'))
    def do_POST(self):
        self.route(); p=self.path; me=None
        try:
            if not self.headers.get('Content-Type','').startswith('application/json'): raise Err('bad request')
            size=int(self.headers.get('Content-Length',0))
            if size>5_000_000: raise Err('too large')
            b=json.loads(self.rfile.read(size) or b'{}')
            with LOCK:
                me=acquire(); load(); u,role=self.user()
                if p=='/api/login':
                    x=D['users'].get(str(b.get('user','')).lower())
                    if not x or hp(str(b.get('pw','')),x['pw'].split(':')[0])!=x['pw']: raise Err('Wrong username or password')
                    sid=secrets.token_urlsafe(24); D['sess'][sid]=[b['user'].lower(),time.time()+43200]; save()
                    return self.send(200,{'role':x['role']},extra=[('Set-Cookie',f'sid={sid}; HttpOnly; SameSite=Strict; Path=/'+('; Secure' if VERCEL else ''))])
                if p=='/api/logout':
                    if u: D['sess']={k:x for k,x in D['sess'].items() if x[0]!=u}; save()
                    return self.send(200,{})
                if p=='/api/book': r=book(b); return self.send(200,{'token':r['token']})
                if p=='/api/watch': return self.send(200,watch(b))
                if not role: return self.send(401,{'error':'Please log in'})
                if p=='/api/live':
                    if b.get('off'): D['live']=None; save(); return self.send(200,{})
                    m=next((m for m in rows('movies') if m['name']==b.get('movie')),None)
                    if not m or not m.get('link'): raise Err('Add a YouTube, Google Drive or .mp4 link to this movie first')
                    D['live']={'movie':m['name'],'date':b.get('date'),'show':b.get('show'),'link':m['link'],'t':time.time()}; save(); return self.send(200,{})
                if p=='/api/paid':
                    for r in rows('tickets'):
                        if r['id']==b.get('id'): r['paid']=True
                    put('tickets',rows('tickets')); return self.send(200,{})
                if p=='/api/scan': return self.send(200,scan(b.get('code',''),u))
                if p.startswith('/api/kv/') and p[8:] in D['kv']:
                    k=p[8:]
                    if k=='shows' and role!='admin': raise Err('Admin only')
                    if b.get('v')!=D['kv'][k]['v']: return self.send(409,{'error':'stale'})
                    data=b.get('data') or []
                    if k=='tickets':
                        old={r['id']:r for r in rows(k)}
                        if role!='admin' and not set(old)<={r['id'] for r in data}: raise Err('Admin only')
                        for r in data:
                            o=old.get(r['id'])
                            if not o: r['by']=u
                            for f in ('code','token','source','approval','entered','by','paid','viewers'):
                                if o and f in o: r[f]=o[f]
                                elif o or f!='by': r.pop(f,None)
                    if k=='movies' and role!='admin' and data[:len(rows(k))]!=rows(k): raise Err('Employees can add movies but not change them')
                    put(k,data); return self.send(200,D['kv'][k])
                if role!='admin': return self.send(403,{'error':'Admin only'})
                if p=='/api/settings':
                    a,v=b.get('action'),b.get('value')
                    if a=='auto': D['auto']=bool(v); save()
                    elif a=='addMovie':
                        n=clean(v.get('name',''),40); price=int(v.get('price') or 0)
                        if not n or price<1 or any(m['name']==n for m in rows('movies')): raise Err('Enter a new movie name and a price')
                        put('movies',rows('movies')+[{'name':n,'price':price,'link':link(v.get('link'))}])
                    elif a=='setLink': put('movies',[{**m,'link':link(v.get('link'))} if m['name']==v.get('name') else m for m in rows('movies')])
                    elif a=='delMovie': put('movies',[m for m in rows('movies') if m['name']!=v])
                    elif a=='addShow' and re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d',str(v)): put('shows',sorted(set(rows('shows')+[v])))
                    elif a=='delShow': put('shows',[x for x in rows('shows') if x!=v])
                    elif a=='cancel':
                        for r in rows('tickets'):
                            if r['id']==v: r['status']='cancelled'
                        put('tickets',rows('tickets'))
                    else: raise Err('Invalid value')
                elif p=='/api/approve':
                    for r in rows('tickets'):
                        if r['id']==b.get('id') and r.get('approval')=='pending':
                            r['approval']='approved' if b.get('ok') else 'rejected'
                            if not b.get('ok'): r['status']='cancelled'
                    put('tickets',rows('tickets'))
                elif p=='/api/employee':
                    n=str(b.get('user','')).lower().strip(); x=D['users'].get(n)
                    if b.get('delete'):
                        if x and x['role']=='employee': del D['users'][n]
                    else:
                        if x or not re.fullmatch(r'[a-z0-9_]{3,20}',n) or len(b.get('pw',''))<6: raise Err('Use a new username and a 6+ character password')
                        D['users'][n]={'role':'employee','pw':hp(b['pw'])}
                    save()
                else: return self.send(404,{'error':'not found'})
                return self.send(200,{})
        except Err as e: self.send(400,{'error':str(e)})
        except Exception as e: print(repr(e)); self.send(400,{'error':'bad request'})
        finally: release(me)

if __name__=='__main__':
    s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
    try: s.connect(('10.255.255.255',1)); ip=s.getsockname()[0]
    except OSError: ip='127.0.0.1'
    print(f'Muzammil Cinema is running\n  This computer:  http://localhost:8000\n  Phone (same Wi-Fi): http://{ip}:8000\n  Staff login: /login')
    ThreadingHTTPServer(('0.0.0.0',8000),H).serve_forever()
