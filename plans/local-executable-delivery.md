# Local executable delivery preference

Owner instruction, 19 December 2026: after every new pull for this checkout, build the updated application and refresh `C:/Users/Admin/Desktop/fyp/LearnAI.exe`. Keep a backup before replacing a working executable, preserve student records, and verify the new executable launches. If the build or replacement fails, report that the executable was not updated.

`run.bat` starts current source through `run-learnai.bat --source`. In a source checkout the default launcher prefers source to an older portable executable. The portable executable remains a separate build artifact and must be refreshed after pulls.
