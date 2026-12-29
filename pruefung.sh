mkdir -p bilder
adb shell cmd uimode night yes
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -W -n de.marysmindmotion.app/.MainActivity
adb shell am force-stop de.marysmindmotion.app; sleep 3
adb shell screenrecord --time-limit 14 /sdcard/v.mp4 & sleep 1
adb shell am start -n de.marysmindmotion.app/.MainActivity; sleep 15
adb pull /sdcard/v.mp4 bilder/v.mp4
sleep 8; adb exec-out screencap -p > bilder/3.png
W=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | cut -dx -f1)
adb shell input tap $((W*3/4)) 700; sleep 3; adb exec-out screencap -p > bilder/4.png
adb shell input keyevent 4; sleep 2; adb exec-out screencap -p > bilder/5.png
adb shell input tap $((W/4)) 700; sleep 2; adb exec-out screencap -p > bilder/6.png
adb shell dumpsys webviewupdate | head -12 > bilder/log.txt
adb logcat -d | grep -iE "chromium|AndroidRuntime|marysmind" | tail -60 >> bilder/log.txt
