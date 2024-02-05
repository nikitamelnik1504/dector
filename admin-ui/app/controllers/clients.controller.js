const CoreService = require("../services/core.service");


async function index(req, res, next) {
    res.render('clients');
    (new CoreService()).loadInterestedStatusOfParsedClientsFromAutoria();
}

module.exports = {
    index,
}
