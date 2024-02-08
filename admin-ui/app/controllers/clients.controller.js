async function index(req, res, next) {
    res.render('clients');
    // @todo Insert /api/loadInterestedStatusOfParsedClientsFromAutoria call to template.
}

module.exports = {
    index,
}
