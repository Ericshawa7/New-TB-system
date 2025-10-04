// Wait for the DOM to be fully loaded before running scripts
document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('referral-form');
    
    // Attach event listeners to buttons
    document.getElementById('saveBtn').addEventListener('click', saveForm);
    document.getElementById('loadBtn').addEventListener('click', loadForm);
    document.getElementById('shareBtn').addEventListener('click', shareForm);
    document.getElementById('downloadBtn').addEventListener('click', downloadPDF);
    document.getElementById('printBtn').addEventListener('click', printForm);

    // Format dates as DD/MM/YYYY while preserving calendar functionality
    const dateInputs = form.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.addEventListener('change', function(e) {
            if (this.value) {
                const date = new Date(this.value);
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const year = date.getFullYear();
                const displayFormat = `${day}/${month}/${year}`;
                this.setAttribute('data-date', displayFormat);
            }
        });
    });

    /**
     * Convert YYYY-MM-DD to DD/MM/YYYY
     */
    function formatDateToDMY(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    }

    /**
     * Convert DD/MM/YYYY to YYYY-MM-DD
     */
    function formatDateToYMD(dateStr) {
        if (!dateStr) return '';
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`;
    }

    /**
     * Initialize all date inputs with custom formatting
     */
    function initializeDateInputs() {
        const dateInputs = form.querySelectorAll('input[type="date"]');
        dateInputs.forEach(input => {
            // Set the locale to force DD/MM/YYYY format
            input.setAttribute('lang', 'en-GB');
            
            // Create a wrapper div to hold the input
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';
            wrapper.style.display = 'inline-block';
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);

            // Add event listener for date changes
            input.addEventListener('change', function(e) {
                if (this.value) {
                    // Convert to local date string in British format (DD/MM/YYYY)
                    const date = new Date(this.value);
                    const formattedDate = date.toLocaleDateString('en-GB');
                    this.setAttribute('data-date', formattedDate);
                } else {
                    this.removeAttribute('data-date');
                }
            });

            // Format any initial value
            if (input.value) {
                const date = new Date(input.value);
                const formattedDate = date.toLocaleDateString('en-GB');
                input.setAttribute('data-date', formattedDate);
            }
        });
    }
    
    /**
     * Validates the entire form and displays error messages
     * @returns {boolean} True if form is valid, false otherwise
     */
    function validateForm() {
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        // Clear previous error messages
        document.querySelectorAll('.error-message').forEach(msg => msg.remove());
        document.querySelectorAll('.error').forEach(field => field.classList.remove('error'));
        document.querySelectorAll('.valid').forEach(field => field.classList.remove('valid'));

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                showFieldError(field, 'This field is required');
                isValid = false;
            } else {
                field.classList.add('valid');
                if (field.type === 'number') {
                    const value = parseInt(field.value, 10);
                    const min = parseInt(field.min, 10);
                    const max = parseInt(field.max, 10);
                    if (isNaN(value) || value < min || value > max) {
                        showFieldError(field, `Value must be between ${min} and ${max}`);
                        isValid = false;
                    }
                }
            }
        });
        return isValid;
    }

    /**
     * Shows error message for a specific field
     * @param {HTMLElement} field - The form field element
     * @param {string} message - Error message to display
     */
    function showFieldError(field, message) {
        field.classList.remove('valid');
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
    }

    /** Downloads the form as PDF with validation */
    function downloadPDF() {
        if (!validateForm()) {
            alert('Please fill in all required fields before downloading.');
            return;
        }
        const element = document.getElementById('referral-form');
        const options = {
            margin: 10,
            filename: 'tb_referral_form.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(options).from(element).save();
    }

    /** Prints the form with validation */
    function printForm() {
        if (!validateForm()) {
            alert('Please fill in all required fields before printing.');
            return;
        }
        window.print();
    }

    /** Saves form data to local storage with validation */
    function saveForm() {
        if (!validateForm()) {
            alert('Please fill in all required fields before saving.');
            return;
        }
        try {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Format dates before saving
            const dateInputs = form.querySelectorAll('input[type="date"]');
            dateInputs.forEach(input => {
                if (data[input.name]) {
                    // Convert to DD/MM/YYYY format
                    const date = new Date(data[input.name]);
                    const day = date.getDate().toString().padStart(2, '0');
                    const month = (date.getMonth() + 1).toString().padStart(2, '0');
                    const year = date.getFullYear();
                    data[input.name] = `${day}/${month}/${year}`;
                }
            });
            
            localStorage.setItem('tb_referral_form', JSON.stringify(data));
            alert('Form data saved successfully!');
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save form data. Local storage might be full or disabled.');
        }
    }

    /** Loads form data from local storage */
    function loadForm() {
        try {
            const savedData = localStorage.getItem('tb_referral_form');
            if (savedData) {
                const data = JSON.parse(savedData);
                Object.keys(data).forEach(key => {
                    const field = form.querySelector(`[name="${key}"]`);
                    const fields = form.querySelectorAll(`[name="${key}"]`);
                    if (fields.length > 1) { // Handle radio buttons
                         fields.forEach(f => {
                            if (f.value === data[key]) {
                                f.checked = true;
                            }
                        });
                    } else if (field) { // Handle other fields
                        if (field.type === 'checkbox') {
                            field.checked = !!data[key];
                        } else if (field.type === 'date') {
                            // Convert DD/MM/YYYY to YYYY-MM-DD for the input
                            if (data[key]) {
                                const [day, month, year] = data[key].split('/');
                                field.value = `${year}-${month}-${day}`;
                                // Set the display format
                                field.setAttribute('data-date', data[key]);
                            }
                        } else {
                            field.value = data[key];
                        }
                    }
                });
                alert('Form data loaded successfully.');
            } else {
                alert('No saved form data found.');
            }
        } catch (error) {
            console.error('Load failed:', error);
            alert('Failed to load form data.');
        }
    }

    /**
     * Gathers form data and formats it into a readable text string for sharing.
     * @returns {string} A string containing the key details from the form.
     */
    // Helper to format date as DD/MM/YYYY
    function formatDateDMY(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        if (!year || !month || !day) return dateStr;
        return `${day}/${month}/${year}`;
    }

    function getFormDataAsText() {
        const formData = new FormData(form);
        let text = "TB Referral Form Summary:\n\n";
        const append = (label, key, isDate = false) => {
            let value = formData.get(key);
            if (isDate && value) value = formatDateDMY(value);
            if (value) text += `${label}: ${value}\n`;
        };

        text += "--- Patient Details ---\n";
        append("Surname", "surname");
        append("First Name(s)", "firstnames");
        append("Age", "age");
        append("Referring Facility", "facility");
        append("Referral Date", "referral_date", true);
        append("Registration Date", "reg_date", true);

        text += "\n--- Clinical Information ---\n";
        append("Patient Category", "category");
        append("HIV Status", "hiv");
        append("ART Start Date", "art_start_date", true);

        // Example for lab dates (if you want to include them)
        for (let i = 1; i <= 3; i++) {
            append(`Lab Date ${i}`, `lab_date_${i}`, true);
        }

        text += "\n\n(This is a summary. See the full PDF for all details.)";
        return text;
    }

    /** Handles the main share functionality. */
    function shareForm() {
        if (!validateForm()) {
            alert('Please fill in all required fields before sharing.');
            return;
        }

        const shareText = getFormDataAsText();
        const subject = `TB Referral for Patient: ${form.querySelector('#surname').value}`;

        // Using a more modern approach if navigator.share is available
        if (navigator.share) {
            navigator.share({
                title: 'TB Referral Form',
                text: shareText,
            }).catch(console.error);
        } else {
            // Fallback to the prompt method
            const choice = prompt("How would you like to share?\n1. Email\n2. WhatsApp\n3. Copy to Clipboard", "1");
            switch (choice) {
                case '1':
                    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareText)}`;
                    break;
                case '2':
                    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
                    break;
                case '3':
                    navigator.clipboard.writeText(shareText).then(() => {
                        alert('Form summary copied to clipboard!');
                    }).catch(err => {
                        console.error('Failed to copy text: ', err);
                        alert('Could not copy text.');
                    });
                    break;
                default:
                    break;
            }
        }
    }
});