const http = require('http');
const fs = require('fs');
const path = require('path');

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

// Uso local. Na Vercel este arquivo não é necessário.
http.createServer((req, res) => {
  let url = req.url.split('?')[0];
  if (url === '/') url = '/index.html';
  const arquivo = path.join(__dirname, path.normalize(url));

  fs.readFile(arquivo, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Arquivo não encontrado');
    }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' });
    res.end(conteudo);
  });
}).listen(3000, '127.0.0.1', () => console.log('Abra http://localhost:3000'));
