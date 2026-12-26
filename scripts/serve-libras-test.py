"""Local static server with MP4 byte-range support (production-equivalent media requests)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re, shutil
class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        path=Path(self.translate_path(self.path))
        header=self.headers.get('Range')
        if not (path.is_file() and path.suffix=='.mp4' and header):
            self._range=None
            return super().send_head()
        n=path.stat().st_size
        m=re.fullmatch(r'bytes=(\d*)-(\d*)',header)
        if not m or not any(m.groups()):
            self.send_error(416);return None
        if not m[1]:
            start=max(0,n-int(m[2]));end=n-1
        else:
            start=int(m[1]);end=min(n-1,int(m[2]) if m[2] else n-1)
        if not 0<=start<=end<n:
            self.send_response(416);self.send_header('Content-Range',f'bytes */{n}');self.end_headers();return None
        f=path.open('rb');f.seek(start)
        self._range=end-start+1
        self.send_response(206);self.send_header('Content-Type','video/mp4')
        self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Length',str(self._range))
        self.send_header('Content-Range',f'bytes {start}-{end}/{n}')
        self.end_headers();return f
    def copyfile(self,source,outputfile):
        if getattr(self,'_range',None) is None:
            return shutil.copyfileobj(source,outputfile)
        left=self._range
        while left:
            b=source.read(min(65536,left))
            if not b:break
            outputfile.write(b);left-=len(b)
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
