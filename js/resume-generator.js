// Resume Generator JavaScript
let currentUser = null;
let currentTemplate = 'modern';
let customObjective = '';

// Initialize resume generator
$(document).ready(function () {
    // Check authentication
    if (!checkAuth()) {
        window.location.href = 'index.html';
        return;
    }

    currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
        window.location.href = 'index.html';
        return;
    }

    // Load custom objective if exists
    const savedObjective = localStorage.getItem(`objective_${currentUser.id}`);
    if (savedObjective) {
        customObjective = savedObjective;
        $('#customObjective').val(savedObjective);
    }

    // Generate initial resume
    updateResume();
});

// Select template
function selectTemplate(template) {
    currentTemplate = template;
    $('.template-option').removeClass('selected');
    $(`.template-option[data-template="${template}"]`).addClass('selected');
    updateResume();
}

// Update resume preview
function updateResume() {
    const includeObjective = $('#includeObjective').is(':checked');
    const includeEducation = $('#includeEducation').is(':checked');
    const includeSkills = $('#includeSkills').is(':checked');
    const includeAchievements = $('#includeAchievements').is(':checked');
    const includeCertificates = $('#includeCertificates').is(':checked');
    const includeInternships = $('#includeInternships').is(':checked');
    const includeProjects = $('#includeProjects').is(':checked');

    let resumeHtml = '';

    switch (currentTemplate) {
        case 'modern':
            resumeHtml = generateModernTemplate();
            break;
        case 'classic':
            resumeHtml = generateClassicTemplate();
            break;
        case 'creative':
            resumeHtml = generateCreativeTemplate();
            break;
        default:
            resumeHtml = generateModernTemplate();
    }

    $('#resumePreview').html(resumeHtml);
}

// Generate Modern Template
function generateModernTemplate() {
    // Get profile image or use default (fallback if dataManager not available)
    let profileImage = currentUser.profileImage;
    if (!profileImage || profileImage.includes('via.placeholder.com')) {
        if (typeof dataManager !== 'undefined') {
            profileImage = dataManager.getDefaultProfileImage('student', currentUser.name);
        } else {
            // Fallback if dataManager not loaded
            profileImage = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=1f4e79&color=fff&size=150&bold=true`;
        }
    }

    let html = `
        <div class="resume-header" style="background: #1f4e79; color: white; padding: 30px; text-align: center;">
            <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                <img src="${profileImage}" alt="${currentUser.name}" style="width: 80px; height: 80px; border-radius: 50%; margin-right: 20px; border: 3px solid white; object-fit: cover;">
                <div style="text-align: left;">
                    <h1 style="margin: 0; font-size: 28px; color: white;">${currentUser.name}</h1>
                    <p style="margin: 5px 0; font-size: 16px; color: #e2e8f0;">${currentUser.headline || (currentUser.course + ' Student')}</p>
                </div>
            </div>
            <p style="color: #e2e8f0;">${currentUser.course} • ${currentUser.college}</p>
            <p style="color: #e2e8f0;"><i class="fas fa-envelope me-2"></i>${currentUser.email}</p>
            <p style="color: #e2e8f0;"><i class="fas fa-phone me-2"></i>${currentUser.phone || '+91 9876543210'}</p>
            ${currentUser.socialMedia?.linkedin ? `<p style="color: #e2e8f0;"><i class="fab fa-linkedin me-2"></i>${currentUser.socialMedia.linkedin}</p>` : ''}
        </div>
    `;

    // Objective Section
    if ($('#includeObjective').is(':checked')) {
        const objective = customObjective || generateObjective();
        html += `
            <div class="resume-section">
                <h3>Professional Objective</h3>
                <p>${objective}</p>
            </div>
        `;
    }

    // Education Section
    if ($('#includeEducation').is(':checked')) {
        html += `
            <div class="resume-section">
                <h3>Education</h3>
                <div class="resume-item">
                    <h5>${currentUser.course}</h5>
                    <div class="meta">${currentUser.college} • ${currentUser.year} • CGPA: ${currentUser.cgpa || '8.5'}</div>
                    <p>Relevant coursework: Data Structures, Algorithms, Database Management, Software Engineering</p>
                </div>
            </div>
        `;
    }

    // Skills Section
    if ($('#includeSkills').is(':checked') && currentUser.skills) {
        html += `
            <div class="resume-section">
                <h3>Technical Skills</h3>
                <div class="skills-grid">
                    ${currentUser.skills.map(skill => `<div class="skill-item">${skill}</div>`).join('')}
                </div>
            </div>
        `;
    }

    // Achievements Section
    if ($('#includeAchievements').is(':checked') && currentUser.achievements) {
        html += `
            <div class="resume-section">
                <h3>Achievements</h3>
                ${currentUser.achievements.map(achievement => `
                    <div class="resume-item">
                        <h5>${achievement.title}</h5>
                        <div class="meta">${formatDate(achievement.date)}</div>
                        <p>${achievement.description}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Projects Section (if available)
    if ($('#includeProjects').is(':checked')) {
        const projects = getStudentProjects();
        if (projects.length > 0) {
            html += `
                <div class="resume-section">
                    <h3>Projects</h3>
                    ${projects.map(project => `
                        <div class="resume-item">
                            <h5>${project.title}</h5>
                            <div class="meta">${project.technology} • ${project.duration}</div>
                            <p>${project.description}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    }

    // Internships Section
    if ($('#includeInternships').is(':checked') && currentUser.internships) {
        html += `
            <div class="resume-section">
                <h3>Internships & Experience</h3>
                ${currentUser.internships.map(internship => `
                    <div class="resume-item">
                        <h5>${internship.role}</h5>
                        <div class="meta">${internship.company} • ${internship.duration}</div>
                        <p>${internship.description}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Certificates Section
    if ($('#includeCertificates').is(':checked') && currentUser.certificates) {
        html += `
            <div class="resume-section">
                <h3>Certifications</h3>
                ${currentUser.certificates.map(cert => `
                    <div class="resume-item">
                        <h5>${cert.title}</h5>
                        <div class="meta">${cert.organization} • ${formatDate(cert.date)} • ID: ${cert.id}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    return html;
}

// Generate Classic Template
function generateClassicTemplate() {
    let html = `
        <div style="text-align: center; padding: 30px; border-bottom: 3px solid #333;">
            <h1 style="font-size: 32px; margin-bottom: 10px; color: #333;">${currentUser.name}</h1>
            <p style="font-size: 16px; margin: 5px 0;">${currentUser.course} • ${currentUser.college}</p>
            <p style="margin: 5px 0;">${currentUser.email} • ${currentUser.phone || '+91 9876543210'}</p>
        </div>
    `;

    // Add sections similar to modern template but with classic styling
    if ($('#includeObjective').is(':checked')) {
        const objective = customObjective || generateObjective();
        html += `
            <div style="padding: 20px 30px; border-bottom: 1px solid #ddd;">
                <h3 style="color: #333; font-size: 18px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px;">Objective</h3>
                <p style="text-align: justify;">${objective}</p>
            </div>
        `;
    }

    // Continue with other sections...
    return html + generateModernTemplate().replace(/<div class="resume-header">.*?<\/div>/s, '');
}

// Generate Creative Template
function generateCreativeTemplate() {
    let html = `
        <div style="background: linear-gradient(45deg, #ff6b6b, #4ecdc4); color: white; padding: 40px; text-align: center;">
            <h1 style="font-size: 36px; margin-bottom: 10px; font-weight: 700;">${currentUser.name}</h1>
            <p style="font-size: 18px; margin: 5px 0; opacity: 0.9;">${currentUser.course}</p>
            <p style="font-size: 16px; margin: 5px 0; opacity: 0.8;">${currentUser.college}</p>
            <div style="margin-top: 20px;">
                <span style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 20px; margin: 0 5px;">${currentUser.email}</span>
                <span style="background: rgba(255,255,255,0.2); padding: 8px 12px; border-radius: 20px; margin: 0 5px;">${currentUser.phone || '+91 9876543210'}</span>
            </div>
        </div>
    `;

    // Add creative styling to other sections
    return html + generateModernTemplate().replace(/<div class="resume-header">.*?<\/div>/s, '');
}

// Generate automatic objective
function generateObjective() {
    const objectives = [
        `Motivated ${currentUser.course} student seeking to leverage strong technical skills in ${currentUser.skills?.[0] || 'software development'} and passion for innovation to contribute to a dynamic team while gaining hands-on experience in the industry.`,
        `Dedicated and detail-oriented ${currentUser.course} student with a solid foundation in ${currentUser.skills?.slice(0, 2).join(' and ') || 'programming and problem-solving'}, seeking an opportunity to apply academic knowledge in a professional environment.`,
        `Aspiring ${currentUser.course.includes('Tech') ? 'software engineer' : 'professional'} with strong analytical skills and experience in ${currentUser.skills?.[0] || 'technology'}, looking to contribute to innovative projects while developing expertise in industry best practices.`
    ];

    return objectives[Math.floor(Math.random() * objectives.length)];
}

// Get student projects (mock data)
function getStudentProjects() {
    return [
        {
            title: "E-commerce Website",
            technology: "React.js, Node.js, MongoDB",
            duration: "3 months",
            description: "Developed a full-stack e-commerce platform with user authentication, product catalog, shopping cart, and payment integration."
        },
        {
            title: "Machine Learning Model",
            technology: "Python, TensorFlow, Pandas",
            duration: "2 months",
            description: "Built a predictive model for stock price analysis using machine learning algorithms with 85% accuracy."
        },
        {
            title: "Mobile App Development",
            technology: "React Native, Firebase",
            duration: "4 months",
            description: "Created a cross-platform mobile application for task management with real-time synchronization and offline capabilities."
        }
    ].slice(0, 2); // Show only top 2 projects
}

// Download resume as PDF
function downloadResume() {
    showToast('Preparing PDF download...', 'info');

    const element = document.getElementById('resumePreview');

    // Use html2canvas and jsPDF for proper PDF generation
    html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');

        // Create PDF using jsPDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const imgWidth = 210; // A4 width in mm
        const pageHeight = 295; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;

        let position = 0;

        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add additional pages if needed
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        // Save the PDF
        const filename = `${currentUser.name.replace(/\s+/g, '_')}_Resume.pdf`;
        pdf.save(filename);

        showToast('Resume downloaded successfully!', 'success');
    }).catch(error => {
        console.error('Error generating PDF:', error);

        // Fallback: generate HTML file
        const resumeHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${currentUser.name} - Resume</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .resume-preview { ${$('#resumePreview').attr('style') || ''} }
                </style>
            </head>
            <body>
                ${$('#resumePreview').html()}
            </body>
            </html>
        `;

        const blob = new Blob([resumeHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentUser.name.replace(/\s+/g, '_')}_Resume.html`;
        a.click();
        URL.revokeObjectURL(url);

        showToast('Resume downloaded as HTML file!', 'warning');
    });
}

// Generate resume text version
function generateResumeText() {
    let text = `${currentUser.name}\n`;
    text += `${currentUser.course} • ${currentUser.college}\n`;
    text += `Email: ${currentUser.email}\n`;
    text += `Phone: ${currentUser.phone || '+91 9876543210'}\n\n`;

    if ($('#includeObjective').is(':checked')) {
        text += `OBJECTIVE\n`;
        text += `${customObjective || generateObjective()}\n\n`;
    }

    if ($('#includeEducation').is(':checked')) {
        text += `EDUCATION\n`;
        text += `${currentUser.course}\n`;
        text += `${currentUser.college} • ${currentUser.year} • CGPA: ${currentUser.cgpa || '8.5'}\n\n`;
    }

    if ($('#includeSkills').is(':checked') && currentUser.skills) {
        text += `TECHNICAL SKILLS\n`;
        text += `${currentUser.skills.join(', ')}\n\n`;
    }

    if ($('#includeAchievements').is(':checked') && currentUser.achievements) {
        text += `ACHIEVEMENTS\n`;
        currentUser.achievements.forEach(achievement => {
            text += `• ${achievement.title} (${formatDate(achievement.date)})\n`;
            text += `  ${achievement.description}\n`;
        });
        text += '\n';
    }

    return text;
}

// Print resume
function printResume() {
    window.print();
}

// Save resume template preferences
function saveResume() {
    const preferences = {
        template: currentTemplate,
        sections: {
            objective: $('#includeObjective').is(':checked'),
            education: $('#includeEducation').is(':checked'),
            skills: $('#includeSkills').is(':checked'),
            achievements: $('#includeAchievements').is(':checked'),
            certificates: $('#includeCertificates').is(':checked'),
            internships: $('#includeInternships').is(':checked'),
            projects: $('#includeProjects').is(':checked')
        },
        customObjective: customObjective
    };

    localStorage.setItem(`resume_preferences_${currentUser.id}`, JSON.stringify(preferences));
    showToast('Resume template saved!', 'success');
}

// Load saved preferences
function loadSavedPreferences() {
    const saved = localStorage.getItem(`resume_preferences_${currentUser.id}`);
    if (saved) {
        const preferences = JSON.parse(saved);

        // Apply template
        selectTemplate(preferences.template);

        // Apply section preferences
        Object.keys(preferences.sections).forEach(section => {
            $(`#include${section.charAt(0).toUpperCase() + section.slice(1)}`).prop('checked', preferences.sections[section]);
        });

        // Apply custom objective
        if (preferences.customObjective) {
            customObjective = preferences.customObjective;
            $('#customObjective').val(customObjective);
        }

        updateResume();
    }
}

// Save custom objective
function saveObjective() {
    customObjective = $('#customObjective').val();
    localStorage.setItem(`objective_${currentUser.id}`, customObjective);
    $('#objectiveModal').modal('hide');
    updateResume();
    showToast('Objective saved!', 'success');
}

// Format date helper
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long'
    });
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast if it doesn't exist
    if (!$('#toast').length) {
        $('body').append(`
            <div class="toast-container position-fixed top-0 end-0 p-3">
                <div id="toast" class="toast" role="alert">
                    <div class="toast-header">
                        <i id="toastIcon" class="fas fa-info-circle text-primary me-2"></i>
                        <strong class="me-auto">Resume Generator</strong>
                        <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
                    </div>
                    <div class="toast-body" id="toastMessage"></div>
                </div>
            </div>
        `);
    }

    // Update toast content
    const iconClasses = {
        'success': 'fas fa-check-circle text-success',
        'error': 'fas fa-exclamation-circle text-danger',
        'warning': 'fas fa-exclamation-triangle text-warning',
        'info': 'fas fa-info-circle text-primary'
    };

    $('#toastIcon').attr('class', iconClasses[type] + ' me-2');
    $('#toastMessage').text(message);

    // Show toast
    const toast = new bootstrap.Toast($('#toast')[0]);
    toast.show();
}

// Load preferences when page loads
$(document).ready(function () {
    setTimeout(loadSavedPreferences, 100);
});