const http=require('http'),fs=require('fs'),path=require('path');const root=__dirname;
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
let g=f;if(!fs.existsSync(g)&&fs.existsSync(f+'.html'))g=f+'.html';if(!g.startsWith(root)||!fs.existsSync(g)){s.writeHead(404);return s.end('404 (subpage not built yet)');}
s.writeHead(200,{'Content-Type':T[path.extname(g)]||'application/octet-stream'});fs.createReadStream(g).pipe(s);}).listen(5173);
