'use strict';
const express = require('express');
const router = express.Router();
const { destinationFor } = require('../middleware/auth');

router.get('/', (req, res) => {
  if (req.user) return res.redirect(destinationFor(req.prefs));
  return res.render('landing', { title: 'Personalised competitive exam preparation' });
});

module.exports = router;
