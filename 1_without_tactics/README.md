# Exam Results API

Node.js 18 or newer, no dependencies.

```
node src/app.mjs        start the API on port 3000
node --test             run the scenario tests
node measure.mjs        200 requests at once: average, 95% under, failed
```

`GET /admin/health` shows which build is running (`without-tactics` or `with-tactics`) and the memory used in MB (`rssMB`).
