'use strict';
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');

const env = require('./config/env');
const brand = require('./config/brand');
const db = require('./db');
const createSessionStore = require('./db/session-store');
const csrfProtection = require('./middleware/csrf');
const attachLocals = require('./middleware/locals');
const { loadUser } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

// CSP is disabled for Phase 1 because Bootstrap and the Chart.js bootstrap block
// rely on inline styles. A nonce-based CSP is tracked as Phase 2 work.
app.use(helmet({ contentSecurityPolicy: false }));

app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

// Frontend libraries come from node_modules so the app works offline and versions
// are pinned by package.json rather than a CDN.
app.use('/vendor/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
app.use('/vendor/bootstrap-icons', express.static(path.join(__dirname, 'node_modules/bootstrap-icons/font')));
app.use('/vendor/chartjs', express.static(path.join(__dirname, 'node_modules/chart.js/dist')));
app.use('/vendor/katex', express.static(path.join(__dirname, 'node_modules/katex/dist')));

app.use(express.urlencoded({ extended: true, limit: '64kb' }));
app.use(express.json({ limit: '64kb' }));

app.use(
  session({
    name: 'exampath.sid',
    store: createSessionStore(db),
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  })
);

// Locals are attached before CSRF so a rejected request can still render a styled
// error page instead of falling through to a stack trace.
app.use(loadUser);
app.use(attachLocals);
app.use(csrfProtection);

app.use('/', require('./routes/index'));
app.use('/', require('./routes/auth'));
app.use('/onboarding', require('./routes/onboarding'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/learning', require('./routes/learning'));
app.use('/mentor', require('./routes/mentor'));
app.use('/profile', require('./routes/profile'));
app.use('/roadmap', require('./routes/roadmap'));
app.use('/exams', require('./routes/exams'));
app.use('/api', require('./routes/api'));

app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(`${brand.name} running at http://localhost:${env.port}  [${env.nodeEnv}]`);
});

module.exports = { app, server };
