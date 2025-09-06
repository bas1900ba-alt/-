document.addEventListener('DOMContentLoaded', function() {
    const evaluations = JSON.parse(localStorage.getItem('evaluations')) || [];
    const teachers = JSON.parse(localStorage.getItem('teachers')) || [];

    // حساب الإحصائيات الأسبوعية والشهرية
    const weeklyStats = calculateWeeklyStats(evaluations);
    const monthlyStats = calculateMonthlyStats(evaluations);

    // عرض الرسوم البيانية
    displayWeeklyChart(weeklyStats);
    displayMonthlyChart(monthlyStats);

    // عرض الملخص
    displaySummary(evaluations, teachers);
});

function calculateWeeklyStats(evaluations) {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weeklyEvaluations = evaluations.filter(e => new Date(e.date) >= oneWeekAgo);

    const stats = {};
    weeklyEvaluations.forEach(e => {
        const teacherName = teachers[e.teacherIndex]?.name || 'غير معروف';
        if (!stats[teacherName]) {
            stats[teacherName] = { total: 0, count: 0 };
        }
        stats[teacherName].total += e.rating;
        stats[teacherName].count += 1;
    });

    return Object.keys(stats).map(name => ({
        name,
        average: stats[name].total / stats[name].count
    }));
}

function calculateMonthlyStats(evaluations) {
    const now = new Date();
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const monthlyEvaluations = evaluations.filter(e => new Date(e.date) >= oneMonthAgo);

    const stats = {};
    monthlyEvaluations.forEach(e => {
        const teacherName = teachers[e.teacherIndex]?.name || 'غير معروف';
        if (!stats[teacherName]) {
            stats[teacherName] = { total: 0, count: 0 };
        }
        stats[teacherName].total += e.rating;
        stats[teacherName].count += 1;
    });

    return Object.keys(stats).map(name => ({
        name,
        average: stats[name].total / stats[name].count
    }));
}

function displayWeeklyChart(stats) {
    const ctx = document.getElementById('weeklyChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: stats.map(s => s.name),
            datasets: [{
                label: 'متوسط التقييم الأسبوعي',
                data: stats.map(s => s.average.toFixed(1)),
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function displayMonthlyChart(stats) {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: stats.map(s => s.name),
            datasets: [{
                label: 'متوسط التقييم الشهري',
                data: stats.map(s => s.average.toFixed(1)),
                backgroundColor: 'rgba(153, 102, 255, 0.6)',
                borderColor: 'rgba(153, 102, 255, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function displaySummary(evaluations, teachers) {
    const summaryDiv = document.getElementById('summary');
    const totalEvaluations = evaluations.length;
    const averageRating = evaluations.length > 0 ? (evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length).toFixed(1) : 0;

    summaryDiv.innerHTML = `
        <p>إجمالي التقييمات: ${totalEvaluations}</p>
        <p>متوسط التقييم العام: ${averageRating}/5</p>
        <h3>تقييمات المعلمين:</h3>
        <ul>
            ${teachers.map((teacher, index) => {
                const teacherEvaluations = evaluations.filter(e => e.teacherIndex === index);
                const avg = teacherEvaluations.length > 0 ? (teacherEvaluations.reduce((sum, e) => sum + e.rating, 0) / teacherEvaluations.length).toFixed(1) : 'لا توجد تقييمات';
                return `<li>${teacher.name}: ${avg}/5 (${teacherEvaluations.length} تقييم)</li>`;
            }).join('')}
        </ul>
    `;

    // إضافة وظائف البحث
    setupSearch();
}

function setupSearch() {
    const searchName = document.getElementById('searchName');
    const searchId = document.getElementById('searchId');
    const searchSpecialty = document.getElementById('searchSpecialty');
    const searchBtn = document.getElementById('searchBtn');
    const resultsList = document.getElementById('resultsList');

    const teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    const evaluations = JSON.parse(localStorage.getItem('evaluations')) || [];

    function searchTeachers() {
        const nameQuery = searchName.value.trim().toLowerCase();
        const idQuery = searchId.value.trim().toLowerCase();
        const specialtyQuery = searchSpecialty.value;

        const filteredTeachers = teachers.filter(teacher => {
            const nameMatch = !nameQuery || teacher.name.toLowerCase().includes(nameQuery);
            const idMatch = !idQuery || teacher.id.toLowerCase().includes(idQuery);
            const specialtyMatch = !specialtyQuery || teacher.specialty === specialtyQuery;

            return nameMatch && idMatch && specialtyMatch;
        });
        displayResults(filteredTeachers);
    }

    function displayResults(results) {
        resultsList.innerHTML = '';
        if (results.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'لا توجد نتائج';
            resultsList.appendChild(li);
        } else {
            results.forEach(teacher => {
                const teacherEvaluations = evaluations.filter(e => e.teacherIndex === teachers.indexOf(teacher));
                const avg = teacherEvaluations.length > 0 ? (teacherEvaluations.reduce((sum, e) => sum + e.rating, 0) / teacherEvaluations.length).toFixed(1) : 'لا توجد تقييمات';
                const li = document.createElement('li');
                li.innerHTML = `${teacher.name} - رقم الوظيفي: ${teacher.id} - المهنة المدرسية: ${teacher.specialty} - متوسط التقييم: ${avg}/5`;
                resultsList.appendChild(li);
            });
        }
    }

    searchBtn.addEventListener('click', function() {
        searchTeachers();
    });

    [searchName, searchId, searchSpecialty].forEach(input => {
        input.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
    });

    // Display all teachers initially
    displayResults(teachers);
}