const http = require('node:http');

const PORT = process.env.PORT || 3000;

const requestListener = (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>MCP Power BI</title>
      </head>
      <body>
        <h1>MCP Power BI Development Server</h1>
        <p>Your Node app is running on port ${PORT}.</p>
      </body>
    </html>
  `);
};

const server = http.createServer(requestListener);

server.listen(PORT, () => {
  console.log(`Development server running at http://localhost:${PORT}`);
});
