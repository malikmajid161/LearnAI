; Ensures the installed app is opened through branded Windows shortcuts. Owner: Majid.
!macro NSIS_HOOK_POSTINSTALL
  CreateShortCut "$DESKTOP\LearnAI.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\${MAINBINARYNAME}.exe" 0
  CreateShortCut "$SMPROGRAMS\LearnAI.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\${MAINBINARYNAME}.exe" 0
!macroend
