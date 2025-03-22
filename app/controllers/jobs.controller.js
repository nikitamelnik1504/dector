const JobsService = require('../framework/core/JobsService');
const path = require('path');
const fs = require('fs').promises;

async function addJob(req, res) {
  if (req.body.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const jobsService = new JobsService();
  jobsService.addAutoRiaWhatsappTarasJob(+req.body.userId, req.body.config);
  res.end();
}

async function jobsList(req, res, next) {
  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const jobsService = new JobsService();
  res.json(await jobsService.getJobs(+req.query.userId));
}

const downloadParsedNumbers = async (req, res) => {
  const { jobId } = req.params; // jobId = "0", "1" і так далі
  const parsedNumbersPath = path.join(__dirname, '../../', 'db', 'parsed_numbers.json');

  try {
    // Читаємо файл parsed_numbers.json
    const data = await fs.readFile(parsedNumbersPath, { encoding: 'utf8' });
    const parsedNumbers = JSON.parse(data);

    // Перевіряємо, чи існує jobId в файлі
    if (parsedNumbers[jobId]) {
      // Отримуємо список номерів для цього jobId
      const phoneNumbers = parsedNumbers[jobId];

      // Формуємо CSV: додаємо заголовок і кожному номеру додаємо порядковий номер
      const csvContent = ['Index,Phone Number','URL', ...phoneNumbers.map((data, index) => `${index + 1},${data.phoneNumber},${data.url}`)].join('\n');

      // Налаштовуємо заголовки для відповіді, щоб клієнт міг завантажити CSV файл
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=parsed_numbers_${jobId}.csv`);

      // Відправляємо CSV контент у відповідь
      res.send(csvContent);
    } else {
      // Якщо jobId не знайдено
      res.status(404).send('Job not found');
    }
  } catch (error) {
    console.error('Error reading parsed_numbers.json:', error);
    res.status(500).send('Internal Server Error');
  }
};


module.exports = {addJob, jobsList, downloadParsedNumbers}