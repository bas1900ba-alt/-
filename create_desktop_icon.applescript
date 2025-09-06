-- AppleScript to create desktop shortcut for teacher file upload
-- This script creates an application on the desktop that opens the upload page

tell application "Finder"
    set desktopPath to desktop as string
    set scriptPath to (path to me) as string
    set scriptFolder to container of (path to me) as string
    set htmlPath to scriptFolder & "upload_teachers.html"
end tell

-- Create the AppleScript application
set appName to "رفع ملف المعلمين"
set appPath to desktopPath & appName & ".app"

-- Create a simple AppleScript that opens the HTML file
set appleScript to "tell application \"Finder\"
    set htmlPath to \"" & htmlPath & "\"
    open file htmlPath
end tell"

-- Save the script as an application
tell application "Script Editor"
    make new document with properties {contents:appleScript}
    save document 1 in file appPath as "application"
    close document 1
end tell

display dialog "تم إنشاء الأيقونة على سطح المكتب!" & return & return & "الأيقونة: " & appName & ".app" & return & return & "يمكنك الآن النقر المزدوج على الأيقونة لفتح صفحة رفع الملفات."