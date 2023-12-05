# Autoria Parser/Spammer

## Installation
This project is using Docker technology to launch:
- Android emulator with Appium _(to send messages via WhatsApp)_.
- Pupeeter _(to collect phone numbers from the AutoRia site)_.
- Front-end admin panel _(to display and control the data)_.

To start everything just run this command in root direcotory:
```shell
docker compose up --build
```

## Helper Tool
To manage things in containers we recommend to use `helper.sh` tool. Here list of available commands:
```shell
helper emulator boot:status # Check if emulator has been booted.
helper emulator screenshot # Make screenshot. 
```