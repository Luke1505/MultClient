; Custom NSIS additions for Mult Client

!include "LogicLib.nsh"
!include "nsDialogs.nsh"

; Variables for settings
Var Dialog
Var NotificationsEnabled
Var NotifyOnStart
Var NotifyOnComplete
Var NotifyOnError
Var ParallelInstalls
Var RetryOnFailure
Var AutoCleanup
Var RunOnStartup

; Add custom settings page
Page custom SettingsPage SettingsPageLeave

; Settings page function
Function SettingsPage
  nsDialogs::Create 1018
  Pop $Dialog

  ${If} $Dialog == error
    Abort
  ${EndIf}

  ; Page Title
  ${NSD_CreateLabel} 0 0 100% 12u "Configure Mult Client Settings"
  Pop $0
  CreateFont $1 "Segoe UI" 10 700
  SendMessage $0 ${WM_SETFONT} $1 0

  ; Notification Settings Label
  ${NSD_CreateLabel} 0 20u 100% 12u "Notification Settings"
  Pop $0
  CreateFont $1 "Segoe UI" 9 700
  SendMessage $0 ${WM_SETFONT} $1 0

  ; Notifications Enabled
  ${NSD_CreateCheckbox} 10 35u 100% 10u "Enable notifications"
  Pop $NotificationsEnabled
  ${NSD_Check} $NotificationsEnabled

  ; Notify on Start
  ${NSD_CreateCheckbox} 20 50u 100% 10u "Notify when installation starts"
  Pop $NotifyOnStart
  ${NSD_Check} $NotifyOnStart

  ; Notify on Complete
  ${NSD_CreateCheckbox} 20 65u 100% 10u "Notify when installation completes"
  Pop $NotifyOnComplete
  ${NSD_Check} $NotifyOnComplete

  ; Notify on Error
  ${NSD_CreateCheckbox} 20 80u 100% 10u "Notify on installation errors"
  Pop $NotifyOnError
  ${NSD_Check} $NotifyOnError

  ; Installation Settings Label
  ${NSD_CreateLabel} 0 100u 100% 12u "Installation Settings"
  Pop $0
  CreateFont $1 "Segoe UI" 9 700
  SendMessage $0 ${WM_SETFONT} $1 0

  ; Parallel Installs
  ${NSD_CreateCheckbox} 10 115u 100% 10u "Enable parallel installations (faster)"
  Pop $ParallelInstalls
  ${NSD_Check} $ParallelInstalls

  ; Retry on Failure
  ${NSD_CreateCheckbox} 10 130u 100% 10u "Retry on installation failure (up to 2 times)"
  Pop $RetryOnFailure
  ${NSD_Check} $RetryOnFailure

  ; Auto Cleanup
  ${NSD_CreateCheckbox} 10 145u 100% 10u "Auto-cleanup downloaded installers"
  Pop $AutoCleanup
  ${NSD_Check} $AutoCleanup

  ; Startup Settings Label
  ${NSD_CreateLabel} 0 165u 100% 12u "Startup Settings"
  Pop $0
  CreateFont $1 "Segoe UI" 9 700
  SendMessage $0 ${WM_SETFONT} $1 0

  ; Run on Startup
  ${NSD_CreateCheckbox} 10 180u 100% 10u "Start Mult Client with Windows"
  Pop $RunOnStartup

  nsDialogs::Show
FunctionEnd

; Save settings when leaving the page
Function SettingsPageLeave
  ; Get checkbox states
  ${NSD_GetState} $NotificationsEnabled $0
  ${NSD_GetState} $NotifyOnStart $1
  ${NSD_GetState} $NotifyOnComplete $2
  ${NSD_GetState} $NotifyOnError $3
  ${NSD_GetState} $ParallelInstalls $4
  ${NSD_GetState} $RetryOnFailure $5
  ${NSD_GetState} $AutoCleanup $6
  ${NSD_GetState} $RunOnStartup $7

  ; Create config directory if it doesn't exist
  CreateDirectory "$APPDATA\mult-client"

  ; Create config.json with settings
  FileOpen $9 "$APPDATA\mult-client\config.json" w
  FileWrite $9 '{"notifications":{"enabled":'
  ${If} $0 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"showStart":'
  ${If} $1 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"showProgress":false,"showComplete":'
  ${If} $2 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"showErrors":'
  ${If} $3 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"sound":false},"behavior":{"autoClose":true,"autoCloseDelay":3000,"startMinimized":true,"runOnStartup":'
  ${If} $7 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"silentMode":true},"installation":{"parallelInstalls":'
  ${If} $4 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"maxParallel":3,"retryOnFailure":'
  ${If} $5 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"maxRetries":2,"cleanupDownloads":'
  ${If} $6 == ${BST_CHECKED}
    FileWrite $9 'true'
  ${Else}
    FileWrite $9 'false'
  ${EndIf}
  FileWrite $9 ',"installationDirectory":"default"},"ui":{"theme":"dark","trayIconColor":"default","showProgressInTray":true,"showPercentage":true,"animateIcon":true},"logging":{"enabled":true,"level":"info","saveToFile":true,"maxLogSize":5242880}}'
  FileClose $9
FunctionEnd

; Register protocol handler on install
!macro customInstall
  DetailPrint "Registering mult:// protocol handler..."

  ; Create logs directory
  CreateDirectory "$APPDATA\mult-client\logs"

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
