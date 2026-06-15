const http = require('http');
const fs = require('fs');
const path = require('path');
const port = process.env.PORT || 8000;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};

const baseDir = __dirname;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  const urlPath = req.url.split('?')[0];
  const cleanPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\//, '');
  const filePath = path.join(baseDir, cleanPath);
  const resolvedPath = path.resolve(filePath);

  if (!resolvedPath.startsWith(path.resolve(baseDir))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 - Acceso denegado');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err) {
      console.error(`Error accessing ${resolvedPath}:`, err.message);
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!DOCTYPE html><html><body><h1>404 - Archivo no encontrado</h1><p>Ruta: ' + urlPath + '</p></body></html>');
      return;
    }

    if (stats.isDirectory()) {
      const indexPath = path.join(resolvedPath, 'index.html');
      fs.stat(indexPath, (err, indexStats) => {
        if (err || !indexStats.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('404 - index.html no encontrado en directorio');
          return;
        }
        serveFile(indexPath, res);
      });
    } else if (stats.isFile()) {
      serveFile(resolvedPath, res);
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 - No encontrado');
    }
  });

  function serveFile(filePath, res) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mime[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  }
});

server.listen(port, () => {
  console.log(`✅ Servidor iniciado en http://localhost:${port}`);
  console.log(`📁 Sirviendo archivos desde: ${baseDir}`);
});
