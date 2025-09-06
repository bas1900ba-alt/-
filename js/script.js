document.addEventListener('DOMContentLoaded', function() {
    const teacherForm = document.getElementById('teacherForm');
    const teachersList = document.getElementById('teachersList');

    // Load teachers from localStorage
    let teachers = JSON.parse(localStorage.getItem('teachers')) || [];
    let evaluations = JSON.parse(localStorage.getItem('evaluations')) || [];

    function displayTeachers() {
        teachersList.innerHTML = '';
        teachers.forEach((teacher, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="teacher-info">
                    <div class="field">
                        <i class="fas fa-user"></i>
                        <span>${teacher.name}</span>
                    </div>
                    <div class="field">
                        <i class="fas fa-id-card"></i>
                        <span>${teacher.id}</span>
                    </div>
                    <div class="field">
                        <i class="fas fa-graduation-cap"></i>
                        <span>${teacher.specialty}</span>
                    </div>
                </div>
                <div class="actions">
                    <button class="edit-btn" data-index="${index}"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" data-index="${index}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            teachersList.appendChild(li);
        });

        // Add event listeners for edit and delete buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = this.getAttribute('data-index');
                editTeacher(index);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = this.getAttribute('data-index');
                deleteTeacher(index);
            });
        });
    }

    displayTeachers();
    displayResults();

    teacherForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const id = document.getElementById('id').value;
        const specialty = document.getElementById('specialty').value;

        if (!specialty) {
            alert('يرجى اختيار المهنة المدرسية');
            return;
        }

        const newTeacher = { name, id, specialty };
        teachers.push(newTeacher);
        localStorage.setItem('teachers', JSON.stringify(teachers));

        displayTeachers();
        teacherForm.reset();
    });


    function editTeacher(index) {
        const teacher = teachers[index];
        document.getElementById('name').value = teacher.name;
        document.getElementById('id').value = teacher.id;
        document.getElementById('specialty').value = teacher.specialty;

        // Change button to update
        const submitBtn = teacherForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'تحديث المعلم';
        submitBtn.onclick = function(e) {
            e.preventDefault();
            teacher.name = document.getElementById('name').value;
            teacher.id = document.getElementById('id').value;
            teacher.specialty = document.getElementById('specialty').value;
            localStorage.setItem('teachers', JSON.stringify(teachers));
            displayTeachers();
            teacherForm.reset();
            submitBtn.textContent = 'إضافة المعلم';
            submitBtn.onclick = null;
        };
    }

    function deleteTeacher(index) {
        if (confirm('هل أنت متأكد من حذف هذا المعلم؟')) {
            teachers.splice(index, 1);
            localStorage.setItem('teachers', JSON.stringify(teachers));
            displayTeachers();
        }
    }

    function displayResults() {
        const resultsContainer = document.getElementById('resultsContainer');
        resultsContainer.innerHTML = '';

        teachers.forEach((teacher, index) => {
            const teacherEvaluations = evaluations.filter(e => e.teacherIndex === index);
            if (teacherEvaluations.length > 0) {
                const avg = (teacherEvaluations.reduce((sum, e) => sum + e.rating, 0) / teacherEvaluations.length).toFixed(1);
                const resultDiv = document.createElement('div');
                resultDiv.className = 'result-item';
                resultDiv.innerHTML = `
                    <h3>${teacher.name}</h3>
                    <p>متوسط التقييم: ${avg}/5</p>
                    <p>عدد التقييمات: ${teacherEvaluations.length}</p>
                    <ul>
                        ${teacherEvaluations.map((e, evalIndex) => `
                            <li>
                                تقييم: ${e.rating}/5 - التاريخ: ${new Date(e.date).toLocaleDateString('ar')}
                                <button class="delete-result-btn" data-teacher-index="${index}" data-eval-index="${evalIndex}"><i class="fas fa-trash"></i></button>
                            </li>
                        `).join('')}
                    </ul>
                `;
                resultsContainer.appendChild(resultDiv);
            }
        });

        if (resultsContainer.innerHTML === '') {
            resultsContainer.innerHTML = '<p>لا توجد نتائج مسجلة بعد.</p>';
        }

        // Add event listeners for delete result buttons
        document.querySelectorAll('.delete-result-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const teacherIndex = this.getAttribute('data-teacher-index');
                const evalIndex = this.getAttribute('data-eval-index');
                deleteResult(teacherIndex, evalIndex);
            });
        });
    }

    function deleteResult(teacherIndex, evalIndex) {
        if (confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
            // Find the evaluation to delete
            const teacherEvaluations = evaluations.filter(e => e.teacherIndex == teacherIndex);
            const evalToDelete = teacherEvaluations[evalIndex];
            const globalIndex = evaluations.findIndex(e => e === evalToDelete);
            if (globalIndex !== -1) {
                evaluations.splice(globalIndex, 1);
                localStorage.setItem('evaluations', JSON.stringify(evaluations));
                displayResults();
            }
        }
    }

    // File upload functionality
    const uploadBtn = document.getElementById('uploadBtn');
    const fileInput = document.getElementById('fileInput');
    const fileName = document.getElementById('fileName');

    if (uploadBtn && fileInput) {
        uploadBtn.addEventListener('click', function() {
            fileInput.click();
        });

        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                fileName.textContent = file.name;
                processFile(file);
            }
        });
    }

    function processFile(file) {
        const fileExtension = file.name.split('.').pop().toLowerCase();

        if (fileExtension === 'csv') {
            processCSV(file);
        } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            processExcel(file);
        } else if (fileExtension === 'docx') {
            processWord(file);
        } else if (fileExtension === 'pptx') {
            processPowerPoint(file);
        } else if (fileExtension === 'pdf') {
            processPDF(file);
        } else {
            alert('يرجى اختيار ملف من التنسيقات المدعومة: CSV, Excel, Word, PowerPoint, PDF');
        }
    }

    function processCSV(file) {
        Papa.parse(file, {
            header: true,
            encoding: 'utf-8',
            complete: function(results) {
                processTeacherData(results.data);
            },
            error: function(error) {
                console.error('خطأ في قراءة الملف:', error);
                alert('حدث خطأ في قراءة الملف');
            }
        });
    }

    function processExcel(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            // Convert to object format
            const headers = jsonData[0];
            const rows = jsonData.slice(1);
            const teacherData = rows.map(row => {
                return {
                    [headers[0]]: row[0],
                    [headers[1]]: row[1],
                    [headers[2]]: row[2]
                };
            });

            processTeacherData(teacherData);
        };
        reader.readAsArrayBuffer(file);
    }

    function processWord(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const arrayBuffer = e.target.result;

            mammoth.extractRawText({ arrayBuffer: arrayBuffer })
                .then(function(result) {
                    const text = result.value;
                    const teacherData = parseTextToTeachers(text);
                    processTeacherData(teacherData);
                })
                .catch(function(error) {
                    console.error('خطأ في قراءة ملف Word:', error);
                    alert('حدث خطأ في قراءة ملف Word');
                });
        };
        reader.readAsArrayBuffer(file);
    }

    function processPowerPoint(file) {
        // PowerPoint files are complex, we'll extract text content
        const reader = new FileReader();
        reader.onload = function(e) {
            const arrayBuffer = e.target.result;

            // For PowerPoint, we'll try to extract text using a simple approach
            // In a real application, you might want to use a more robust library
            const text = extractTextFromBinary(arrayBuffer);
            const teacherData = parseTextToTeachers(text);
            processTeacherData(teacherData);
        };
        reader.readAsArrayBuffer(file);
    }

    function processPDF(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const arrayBuffer = e.target.result;

            // Load PDF document
            pdfjsLib.getDocument({ data: arrayBuffer }).promise.then(function(pdf) {
                let textContent = '';

                // Extract text from all pages
                const promises = [];
                for (let i = 1; i <= pdf.numPages; i++) {
                    promises.push(
                        pdf.getPage(i).then(function(page) {
                            return page.getTextContent();
                        })
                    );
                }

                Promise.all(promises).then(function(textContents) {
                    textContents.forEach(function(textContentItem) {
                        textContentItem.items.forEach(function(item) {
                            textContent += item.str + ' ';
                        });
                        textContent += '\n';
                    });

                    const teacherData = parseTextToTeachers(textContent);
                    processTeacherData(teacherData);
                });
            }).catch(function(error) {
                console.error('خطأ في قراءة ملف PDF:', error);
                alert('حدث خطأ في قراءة ملف PDF');
            });
        };
        reader.readAsArrayBuffer(file);
    }

    function extractTextFromBinary(arrayBuffer) {
        // Simple text extraction from binary data
        // This is a basic implementation - in production, use proper libraries
        const uint8Array = new Uint8Array(arrayBuffer);
        let text = '';
        for (let i = 0; i < uint8Array.length; i++) {
            if (uint8Array[i] >= 32 && uint8Array[i] <= 126) {
                text += String.fromCharCode(uint8Array[i]);
            } else if (uint8Array[i] === 10 || uint8Array[i] === 13) {
                text += '\n';
            }
        }
        return text;
    }

    function parseTextToTeachers(text) {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        const teacherData = [];

        lines.forEach((line, index) => {
            // Try to parse different formats
            const parts = line.split(/[,\t|]/).map(part => part.trim());

            if (parts.length >= 3) {
                const teacher = {
                    'الاسم': parts[0],
                    'رقم الوظيفي': parts[1],
                    'المهنة المدرسية': parts[2]
                };
                teacherData.push(teacher);
            }
        });

        return teacherData;
    }

    function processTeacherData(data) {
        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        data.forEach((row, index) => {
            // Handle different column name formats
            const name = row['الاسم'] || row['اسم'] || row['Name'] || row[Object.keys(row)[0]];
            const id = row['رقم الوظيفي'] || row['رقم'] || row['ID'] || row[Object.keys(row)[1]];
            const specialty = row['المهنة المدرسية'] || row['تخصص'] || row['Specialty'] || row[Object.keys(row)[2]];

            if (name && id && specialty) {
                // Check if teacher already exists
                const existingTeacher = teachers.find(t => t.id === id.toString());
                if (!existingTeacher) {
                    const newTeacher = {
                        name: name.toString().trim(),
                        id: id.toString().trim(),
                        specialty: specialty.toString().trim()
                    };
                    teachers.push(newTeacher);
                    successCount++;
                } else {
                    errors.push(`الصف ${index + 1}: المعلم موجود مسبقاً (رقم الوظيفي: ${id})`);
                    errorCount++;
                }
            } else {
                errors.push(`الصف ${index + 1}: بيانات ناقصة`);
                errorCount++;
            }
        });

        // Save to localStorage
        localStorage.setItem('teachers', JSON.stringify(teachers));
        displayTeachers();

        // Show results
        let message = `تم رفع ${successCount} معلم بنجاح.`;
        if (errorCount > 0) {
            message += `\n${errorCount} خطأ:`;
            errors.forEach(error => {
                message += `\n- ${error}`;
            });
        }
        alert(message);

        // Reset file input
        fileInput.value = '';
        fileName.textContent = 'لم يتم اختيار ملف';
    }
});