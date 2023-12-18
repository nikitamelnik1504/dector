#!/bin/bash

function emulator_make_screenshot() {
  current_date_time=$(date +"%d-%m-%Y-%H:%M")

  printf "Please wait until screenshot will be made...\n"
  docker exec appium-android-server adb exec-out screencap -p > screenshot_android_"$current_date_time".png

  if [ $? -ne 0 ]; then
      exit 1
  fi

  printf "Screenshot saved!\n"
}

function emulator_boot_status() {
  printf "Please wait until emulator will response...\n"
  result=$(docker exec appium-android-server adb shell getprop sys.boot_completed)

  if [ $? -ne 0 ]; then
      exit 1
  fi

  if [ "$result" == "1" ]; then
    printf "Emulator is alive!\n"
  elif [ "$result" == "" ]; then
    printf "Emulator still launching...\n"
  else
    printf "Emulator is offline.\n"
  fi
}

if [ "$1" == "emulator" ]; then
  if [ "$2" == "screenshot" ]; then
    emulator_make_screenshot
  fi
  if [ "$2" == "boot:status" ]; then
    emulator_boot_status
  fi
fi
