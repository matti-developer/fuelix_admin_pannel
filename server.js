const { createServer } = require('node:http')
const { parse } = require('node:url')
const next = require('next')

const app = next({ dev: false })
const handle = app.getRequestHandler()
const port = Number(process.env.PORT || 3000)

app.prepare().then(() => {
  createServer((request, response) => {
    handle(request, response, parse(request.url, true))
  }).listen(port, '0.0.0.0')
})
