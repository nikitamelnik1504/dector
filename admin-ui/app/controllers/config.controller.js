async function index(req, res, next) {
  res.render('config');
  // @todo Insert /api/getWhatsappAuthStatus call to template.
}

module.exports = {
  index,
}