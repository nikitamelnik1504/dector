async function index(req, res, next) {
    res.render('clients');
    // @todo Insert /api/loadInterestedStatusOfParsedClientsFromAutoria call ti template.
}

module.exports = {
    index,
}
