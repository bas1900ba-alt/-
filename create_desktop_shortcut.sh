#!/bin/bash

# Script to create desktop shortcut for teacher file upload
# This script creates a .app bundle on macOS for easy desktop access

APP_NAME="رفع ملف المعلمين"
APP_PATH="$HOME/Desktop/$APP_NAME.app"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HTML_FILE="$SCRIPT_DIR/upload_teachers.html"

# Create the app bundle structure
mkdir -p "$APP_PATH/Contents/MacOS"
mkdir -p "$APP_PATH/Contents/Resources"

# Create the executable script
cat > "$APP_PATH/Contents/MacOS/$APP_NAME" << EOF
#!/bin/bash
open "$HTML_FILE"
EOF

chmod +x "$APP_PATH/Contents/MacOS/$APP_NAME"

# Create Info.plist
cat > "$APP_PATH/Contents/Info.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>$APP_NAME</string>
    <key>CFBundleIconFile</key>
    <string>AppIcon</string>
    <key>CFBundleIdentifier</key>
    <string>com.school.teachers.upload</string>
    <key>CFBundleName</key>
    <string>$APP_NAME</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
</dict>
</plist>
EOF

# Create a simple icon (you can replace this with a proper icon later)
# For now, we'll create a text file that can be opened
cat > "$APP_PATH/Contents/Resources/AppIcon.icns" << EOF
# This is a placeholder for the app icon
# You can replace this with a proper .icns file
EOF

echo "تم إنشاء الأيقونة على سطح المكتب: $APP_NAME.app"
echo "يمكنك الآن النقر المزدوج على الأيقونة لفتح صفحة رفع الملفات"