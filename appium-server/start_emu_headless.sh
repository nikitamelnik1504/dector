#!/bin/bash

BL='\033[0;34m'
G='\033[0;32m'
RED='\033[0;31m'
YE='\033[1;33m'
NC='\033[0m' # No Color

emulator_name=${EMULATOR_NAME}

function check_hardware_acceleration() {
  if [[ "$HW_ACCEL_OVERRIDE" != "" ]]; then
    hw_accel_flag="$HW_ACCEL_OVERRIDE"
  else
    hw_accel_support=$(grep -E -c '(vmx|svm)' /proc/cpuinfo)
    if [[ $hw_accel_support == 0 ]]; then
      hw_accel_flag="-accel off"
    else
      hw_accel_flag="-accel on"
    fi
  fi

  echo "$hw_accel_flag"
}

hw_accel_flag=$(check_hardware_acceleration)

function launch_emulator() {
  adb devices | grep emulator | cut -f1 | xargs -I {} adb -s "{}" emu kill
  options="@${emulator_name} -no-window -no-snapshot -noaudio -no-boot-anim -memory 648 ${hw_accel_flag} -gpu swiftshader_indirect -camera-back none -cores 4"
  echo "${OSTYPE}: emulator ${options}"
  nohup emulator $options &
}

function check_emulator_status() {
  hw_accel_support=$(grep -E -c '(vmx|svm)' /proc/cpuinfo)
  if [[ $hw_accel_support == 0 ]]; then
    printf "${YE}==> Acceleration is disabled, android launch could take more than 10 minutes. Please be patient!${NC}\n"
  fi

  printf "${G}==> ${BL}Checking emulator booting up status. Launching emulator...${NC}\n"
  spinner=("⠹" "⠺" "⠼" "⠶" "⠦" "⠧" "⠇" "⠏")
  i=0

  while true; do
    result=$(adb shell getprop sys.boot_completed 2>&1)

    if [ "$result" == "1" ]; then
      printf "\e[K${G}==> \u2713 Emulator is ready : '$result'           ${NC}\n"
      adb devices -l
      adb shell input keyevent 82
      break
    elif [ "$result" == "" ]; then
      printf "${YE}==> Emulator is partially booted, please wait... ${spinner[$i]} ${NC}\n"
    else
      printf "${RED}==> $result, please wait... ${spinner[$i]} ${NC}\n"
      i=$(((i + 1) % 8))
    fi

    if [[ $hw_accel_support == 0 ]]; then
      sleep 120
    else
      sleep 20
    fi
  done
}

function disable_animation() {
  printf "${BL}==> Disabling animations...\n"
  adb shell "settings put global window_animation_scale 0.0"
  adb shell "settings put global transition_animation_scale 0.0"
  adb shell "settings put global animator_duration_scale 0.0"
}

function hidden_policy() {
  printf "${BL}==> Configuring hidden ploicy...\n"
  adb shell "settings put global hidden_api_policy_pre_p_apps 1;settings put global hidden_api_policy_p_apps 1;settings put global hidden_api_policy 1"
}

launch_emulator
sleep 2
check_emulator_status
sleep 1
disable_animation
sleep 1
hidden_policy
sleep 1

while true; do
  printf "\e[K${G}==> \u2713 Emulator is working!${NC}\n"
  sleep 30
done
