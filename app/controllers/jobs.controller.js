const JobsService = require('../framework/core/JobsService');
const path = require('path');
const fs = require('fs').promises;

// Додавання нового завдання в чергу
async function addJob(req, res) {
  if (req.body.userId === undefined) {
    res.json({ error: 'Error. Missing userId arg in the request.' });
    return;
  }

  const jobsService = new JobsService();

  try {
    // Додаємо нове завдання для конкретного userId
    await jobsService.addAutoRiaWhatsappTarasJob(+req.body.userId, req.body.config);
    res.json({ message: 'Job added successfully' });
  } catch (error) {
    console.error('Error adding job:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Отримання списку завдань для конкретного userId
async function jobsList(req, res) {
  if (req.query.userId === undefined) {
    res.json({ error: 'Error. Missing userId arg in the request.' });
    return;
  }

  const jobsService = new JobsService();

  try {
    // Отримуємо список завдань для userId
    const jobs = await jobsService.getJobs(+req.query.userId);
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs list:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Завантаження парсених номерів в форматі CSV або VCF
const downloadParsedNumbers = async (req, res) => {
  const { jobId, format } = req.params; // jobId = "0", "1", etc., format = "csv" або "vcf"
  const parsedNumbersPath = path.join(__dirname, "../../db/parsed_numbers.json");

  try {
    const data = await fs.readFile(parsedNumbersPath, { encoding: "utf8" });
    const parsedNumbers = JSON.parse(data);

    if (!parsedNumbers[jobId]) {
      res.status(404).send("Job not found");
      return;
    }

    const phoneNumbers = parsedNumbers[jobId];

    if (format === "vcf") {
      const vcfContent = phoneNumbers
          .map((entry, index) => {
            // Створення унікального FN, використовуючи частину телефону та індекс
            const uniqueFn = `Autoria_${entry.phoneNumber.replace(/\D/g, '')}_${index + 1}`;

            return `BEGIN:VCARD
VERSION:3.0
FN:${uniqueFn}
TEL:${entry.phoneNumber}
URL:${entry.url}
END:VCARD`;
          })
          .join("\n");

      res.setHeader("Content-Type", "text/vcard");
      res.setHeader("Content-Disposition", `attachment; filename=parsed_numbers_${jobId}.vcf`);
      res.send(vcfContent);
    } else {
      const csvContent = [
        "Index,Phone Number,URL",
        ...phoneNumbers.map((data, index) => `${index + 1},${data.phoneNumber},${data.url}`),
      ].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=parsed_numbers_${jobId}.csv`);
      res.send(csvContent);
    }
  } catch (error) {
    console.error("Error reading parsed_numbers.json:", error);
    res.status(500).send("Internal Server Error");
  }
};


module.exports = { addJob, jobsList, downloadParsedNumbers };
