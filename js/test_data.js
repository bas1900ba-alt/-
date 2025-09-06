// بيانات تجريبية للاختبار
function addTestData() {
    // إضافة معلمين تجريبيين
    const testTeachers = [
        { name: "أحمد محمد", id: "12345", specialty: "معلم" },
        { name: "فاطمة علي", id: "12346", specialty: "معلم أول" },
        { name: "محمد حسن", id: "12347", specialty: "مدير مدرسة" },
        { name: "سارة أحمد", id: "12348", specialty: "أخصائي نفسي" },
        { name: "علي سالم", id: "12349", specialty: "أخصائي أنظمة" }
    ];

    // إضافة تقييمات تجريبية
    const testEvaluations = [
        { teacherIndex: 0, rating: 4.5, date: "2025-09-01" },
        { teacherIndex: 0, rating: 4.2, date: "2025-09-02" },
        { teacherIndex: 1, rating: 4.8, date: "2025-09-01" },
        { teacherIndex: 1, rating: 4.6, date: "2025-09-03" },
        { teacherIndex: 2, rating: 4.9, date: "2025-09-01" },
        { teacherIndex: 3, rating: 4.3, date: "2025-09-02" },
        { teacherIndex: 4, rating: 4.7, date: "2025-09-03" }
    ];

    localStorage.setItem('teachers', JSON.stringify(testTeachers));
    localStorage.setItem('evaluations', JSON.stringify(testEvaluations));

    console.log('تم إضافة البيانات التجريبية بنجاح');
}

// تشغيل الدالة عند تحميل الصفحة
if (window.location.pathname.includes('evaluation_results.html')) {
    addTestData();
}