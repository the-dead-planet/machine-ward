---
name: clear-mobile
description: Free storage on a confirmed Android emulator when app installation fails. Use only on explicit request.
disable-model-invocation: true
---

Only run this workflow when the user explicitly requests `clear-mobile` or asks to clear Android emulator storage.

1. List devices with `adb devices -l`. Use only an online `emulator-*` target; if multiple are online, ask the user to select one. Use `adb -s <serial>` on every subsequent command. Never target a physical device.
2. Check available storage with `adb -s <serial> shell df -h /data/local/tmp`. List installed packages on that emulator to identify candidates. Propose uninstalling Machine Ward (`com.app`) with `-k` to retain its data, then clearing only named apps if needed. Explain that `pm clear` deletes all data for the package, not just cache. Ask the user to confirm the emulator serial and the exact operations and packages before changing anything.
3. If approved, uninstall with `adb -s <serial> shell pm uninstall -k --user 0 com.app`. Recheck available storage before clearing any apps. If more space is needed, run `adb -s <serial> shell pm clear --user 0 <package>` only for each confirmed package. Do not clear unapproved packages or apply changes if the target disconnects.
4. Report what changed, failures, and remaining storage. If still below 1 GB, suggest recreating the emulator with more storage instead of silently clearing more apps.
