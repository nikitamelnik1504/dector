async function index(req, res) {
  res.render('clients');

  // const interested = fetch(SPAMMER_HOST + '/whatsapp/checkInterestedStatus');

  // if (interested) {
  //     getFileData('./db/clients.json', (json) => {
  //         const data = JSON.parse(json);

  //         for (const interes of interested) {
  //             data.forEach(el => {
  //                 const number = el.clients.find(filter => filter.number === interes.number);
  //                 if (number) {
  //                     number.interested = 'Yes';
  //                     number.message_from = interes.message;
  //                 }
  //             });
  //         }
  //         setFileData('./db/clients.json', data);
  //     });
  // }
}

module.exports = {
  index,
}
