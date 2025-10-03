; Custom NSIS installer script for App Installer

; Register protocol handler on install
!macro customInstall
  DetailPrint "Registering mult:// protocol handler..."

  ; Register protocol for current user
  WriteRegStr HKCU "Software\Classes\mult" "" "URL:Mult Installer Protocol"
  WriteRegStr HKCU "Software\Classes\mult" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\mult\DefaultIcon" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  WriteRegStr HKCU "Software\Classes\mult\shell" "" ""
  WriteRegStr HKCU "Software\Classes\mult\shell\open" "" ""
  WriteRegStr HKCU "Software\Classes\mult\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'

  DetailPrint "Protocol handler registered successfully!"
!macroend

; Unregister protocol handler on uninstall
!macro customUnInstall
  DetailPrint "Unregistering mult:// protocol handler..."

  ; Remove protocol registration
  DeleteRegKey HKCU "Software\Classes\mult"

  DetailPrint "Protocol handler unregistered successfully!"
!macroend
