#!/bin/bash

# Script to copy desktop shortcut to user's desktop
# This makes the upload tool easily accessible from desktop

DESKTOP_DIR="$HOME/Desktop"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "نسخ أيقونة رفع الملفات إلى سطح المكتب..."

# Copy the HTML shortcut to desktop
cp "$SCRIPT_DIR/desktop_shortcut.html" "$DESKTOP_DIR/"

# Make it executable (for systems that support it)
chmod +x "$DESKTOP_DIR/desktop_shortcut.html"

echo "✅ تم نسخ الملف بنجاح!"
echo "📍 الموقع: $DESKTOP_DIR/desktop_shortcut.html"
echo ""
echo "💡 الآن يمكنك:"
echo "   1. العثور على الملف على سطح المكتب"
echo "   2. النقر مرتين لفتحه في المتصفح"
echo "   3. الضغط على 'فتح أداة الرفع' للبدء"
echo ""
echo "🎯 استمتع بالوصول السريع لرفع ملفات المعلمين!"