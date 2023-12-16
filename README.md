# Autoria Parser/Spammer
This project collect people phone numbers from AutoRia and send messages to them via WhatsApp.

## Structure
- `appium-android-server` - Android emulator with Appium (_to install WhatsApp_).
- `spammer` - Spammer _(to send messages via WhatsApp from emulator using REST API)_.
- `parser` - Puppeteer _(to collect phone numbers from the AutoRia site)_.
- `admin-ui` - Front-end admin panel _(to display and control the data)_.
- `db` - Data files. _(clients, messages, auth etc)_

## Installation
**Requirements:**
- Docker 24.0.0 with Compose and above.

#### (Recommended) To start project run commands listed in order below in root directory:
1. Start Android emulator. 
   ```shell
   docker compose up --build appium-android
   ```
   **Important!** Before running next command you need to see "Appium is connected to emulator!" message.
2. Start Spammer.
   ```shell
   docker compose up --build spammer
   ```
3. Start Parser.
   ```shell
   docker compose up --build parser
   ```
4. Start Admin UI.
   ```shell
   docker compose up --build admin-ui
   ```

#### (Deprecated) To start project just run this command in root directory:
```shell
docker compose up --build
```

## Helper Tool
To manage things in containers we recommend to use `helper.sh` tool. Here list of available commands:
```shell
helper emulator boot:status # Check if emulator has been booted.
helper emulator screenshot  # Make screenshot. 
```