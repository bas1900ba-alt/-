document.addEventListener('DOMContentLoaded', function() {
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');

            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Load PDFs from localStorage
    const categories = [
        'final-test', 'student-notebook', 'subject-summary', 'electronic-activities',
        'model-lessons', 'professional-development', 'school-initiatives',
        'community-initiatives', 'other'
    ];

    categories.forEach(category => {
        loadPDFs(category);
        setupUpload(category);
    });

    // Load teachers for attached achievements
    loadTeachers();
    setupAttachedUpload();
    loadAttachedPDFs();
    setupManualTeacherInput();

    function loadPDFs(category) {
        const pdfs = JSON.parse(localStorage.getItem(`${category}-pdfs`)) || [];
        const list = document.getElementById(`${category}-list`);
        list.innerHTML = '';

        pdfs.forEach((pdf, index) => {
            const item = document.createElement('div');
            item.className = 'pdf-item';
            item.innerHTML = `
                <a href="#" onclick="openPDF('${pdf.data}', '${pdf.name}')">${pdf.name}</a>
                <div class="pdf-actions">
                    <button class="edit-btn" onclick="editPDF('${category}', ${index})"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" onclick="deletePDF('${category}', ${index})"><i class="fas fa-trash"></i></button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    function setupUpload(category) {
        const uploadBtn = document.getElementById(`upload-${category}`);
        const fileInput = document.getElementById(`${category}-file`);

        uploadBtn.addEventListener('click', function() {
            const file = fileInput.files[0];
            if (!file) {
                alert('يرجى اختيار ملف PDF');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                const pdfData = e.target.result;
                const pdfName = file.name;

                const pdfs = JSON.parse(localStorage.getItem(`${category}-pdfs`)) || [];
                pdfs.push({ name: pdfName, data: pdfData });
                localStorage.setItem(`${category}-pdfs`, JSON.stringify(pdfs));

                loadPDFs(category);
                fileInput.value = '';
            };
            reader.readAsDataURL(file);
        });
    }
});

function openPDF(data, name) {
    const newWindow = window.open();
    newWindow.document.write(`
        <html>
        <head><title>${name}</title></head>
        <body style="margin:0;">
        <embed src="${data}" width="100%" height="100%" type="application/pdf">
        </body>
        </html>
    `);
}

function editPDF(category, index) {
    const pdfs = JSON.parse(localStorage.getItem(`${category}-pdfs`)) || [];
    const newName = prompt('أدخل الاسم الجديد للملف:', pdfs[index].name);
    if (newName) {
        pdfs[index].name = newName;
        localStorage.setItem(`${category}-pdfs`, JSON.stringify(pdfs));
        location.reload();
    }
}

function deletePDF(category, index) {
    if (confirm('هل أنت متأكد من حذف هذا الملف؟')) {
        const pdfs = JSON.parse(localStorage.getItem(`${category}-pdfs`)) || [];
        pdfs.splice(index, 1);
        localStorage.setItem(`${category}-pdfs`, JSON.stringify(pdfs));
        location.reload();
    }
}

function loadTeachers() {
    const teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    const select = document.getElementById('teacher-select');
    select.innerHTML = '<option value="">اختر معلم</option>';
    teachers.forEach((teacher, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${teacher.name} - ${teacher.id}`;
        select.appendChild(option);
    });
}

function setupAttachedUpload() {
    const uploadBtn = document.getElementById('upload-attached');
    const fileInput = document.getElementById('attached-file');
    const teacherSelect = document.getElementById('teacher-select');

    uploadBtn.addEventListener('click', function() {
        const file = fileInput.files[0];
        let teacher = null;

        if (!file) {
            alert('يرجى اختيار ملف PDF');
            return;
        }

        // Check if manual teacher is approved
        if (approvedTeacher) {
            teacher = approvedTeacher;
        } else {
            const teacherIndex = teacherSelect.value;
            if (!teacherIndex) {
                alert('يرجى اختيار معلم من القائمة أو إدخال البيانات يدوياً والموافقة عليها');
                return;
            }
            const teachers = JSON.parse(localStorage.getItem('teachers')) || [];
            teacher = teachers[teacherIndex];
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const pdfData = e.target.result;
            const pdfName = file.name;

            const attachedPDF = {
                name: pdfName,
                data: pdfData,
                teacher: teacher
            };

            const attachedPDFs = JSON.parse(localStorage.getItem('attached-pdfs')) || [];
            attachedPDFs.push(attachedPDF);
            localStorage.setItem('attached-pdfs', JSON.stringify(attachedPDFs));

            loadAttachedPDFs();
            fileInput.value = '';
            teacherSelect.value = '';
            approvedTeacher = null; // Reset after use
            // Clear manual inputs
            document.getElementById('manual-name').value = '';
            document.getElementById('manual-id').value = '';
            document.getElementById('manual-specialty').value = '';
        };
        reader.readAsDataURL(file);
    });
}

function loadAttachedPDFs() {
    const attachedPDFs = JSON.parse(localStorage.getItem('attached-pdfs')) || [];
    const list = document.getElementById('attached-list');
    list.innerHTML = '';

    attachedPDFs.forEach((pdf, index) => {
        const item = document.createElement('div');
        item.className = 'pdf-item';
        item.innerHTML = `
            <div>
                <a href="#" onclick="openPDF('${pdf.data}', '${pdf.name}')">${pdf.name}</a>
                <div style="font-size: 0.9em; color: #555; margin-top: 5px;">
                    المعلم: ${pdf.teacher.name} | رقم الوظيفي: ${pdf.teacher.id} | المهنة المدرسية: ${pdf.teacher.specialty}
                </div>
            </div>
            <div class="pdf-actions">
                <button class="edit-btn" onclick="editAttachedPDF(${index})"><i class="fas fa-edit"></i></button>
                <button class="delete-btn" onclick="deleteAttachedPDF(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        list.appendChild(item);
    });
}

function editAttachedPDF(index) {
    const attachedPDFs = JSON.parse(localStorage.getItem('attached-pdfs')) || [];
    const newName = prompt('أدخل الاسم الجديد للملف:', attachedPDFs[index].name);
    if (newName) {
        attachedPDFs[index].name = newName;
        localStorage.setItem('attached-pdfs', JSON.stringify(attachedPDFs));
        loadAttachedPDFs();
    }
}

function deleteAttachedPDF(index) {
    if (confirm('هل أنت متأكد من حذف هذا الملف؟')) {
        const attachedPDFs = JSON.parse(localStorage.getItem('attached-pdfs')) || [];
        attachedPDFs.splice(index, 1);
        localStorage.setItem('attached-pdfs', JSON.stringify(attachedPDFs));
        loadAttachedPDFs();
    }
}

let approvedTeacher = null;

function setupManualTeacherInput() {
    const approveBtn = document.getElementById('approve-teacher');
    const rejectBtn = document.getElementById('reject-teacher');
    const nameInput = document.getElementById('manual-name');
    const idInput = document.getElementById('manual-id');
    const specialtyInput = document.getElementById('manual-specialty');

    approveBtn.addEventListener('click', function() {
        const name = nameInput.value.trim();
        const id = idInput.value.trim();
        const specialty = specialtyInput.value;

        if (!name || !id || !specialty) {
            alert('يرجى ملء جميع الحقول واختيار المهنة المدرسية');
            return;
        }

        approvedTeacher = { name, id, specialty };
        alert('تمت الموافقة على بيانات المعلم');
        // يمكن إضافة تأثير بصري هنا
    });

    rejectBtn.addEventListener('click', function() {
        nameInput.value = '';
        idInput.value = '';
        specialtyInput.value = '';
        approvedTeacher = null;
        alert('تم رفض البيانات ومسح الحقول');
    });
}