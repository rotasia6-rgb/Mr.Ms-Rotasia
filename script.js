document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('rotasiaForm');
    const fileInput = document.getElementById('photo');
    const uploadVisual = document.querySelector('.file-upload-visual');
    const uploadText = document.querySelector('.upload-text');

    // Handle File Upload Visuals
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            const fileName = e.target.files[0].name;
            uploadText.textContent = `Selected: ${fileName}`;
            uploadVisual.classList.add('active');
        } else {
            uploadText.textContent = 'Click to upload or drag & drop';
            uploadVisual.classList.remove('active');
        }
    });

    // Handle Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Simple validation check (HTML5 does most of it, but we can do custom logic here)
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        console.log('Form Submitted with data:', data);

        // Simulate API call / Success state
        const submitBtn = form.querySelector('.submit-btn');
        const originalBtnText = submitBtn.textContent;
        
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        setTimeout(() => {
            alert('Registration Successful! Thank you for registering for Mr. & Ms. Rotasia.');
            form.reset();
            uploadText.textContent = 'Click to upload or drag & drop';
            uploadVisual.classList.remove('active');
            
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
        }, 1500);
    });
});
