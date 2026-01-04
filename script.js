
// Configuration
const SUPABASE_URL = 'https://cokrhsjbkkhrrimrzmgy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_w5KN2D0Zy1-g3AeoDP6icQ_zfekGSLS';
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyImFNGdjEl9s08PAczr4LFRQVHAUXPn9F8N0AkB1gbCdp9sAg7oyOvSQAh_vwdTgJa/exec';

// Initialize Supabase
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('rotasiaForm');
    const fileInput = document.getElementById('photo');
    const uploadVisual = document.querySelector('.file-upload-visual');
    const uploadText = document.querySelector('.upload-text');
    const submitBtn = form.querySelector('.submit-btn');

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

    // Helper: Convert File to Base64
    const getBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(',')[1]); // Remove data:image/...;base64,
            reader.onerror = error => reject(error);
        });
    };

    // Handle Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // UI Loading State
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Uploading Photo...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        try {
            const formData = new FormData(form);
            const file = fileInput.files[0];
            let photoUrl = '';

            // 1. Upload to Google Drive via Apps Script
            if (file) {
                const base64File = await getBase64(file);

                // We use fetch with 'no-cors' needed usually for Google Scripts, 
                // but passing data needs standard POST. 
                // Google Apps Script Web Apps often require specifically formatted POST requests.

                const payload = {
                    file: base64File,
                    filename: `${Date.now()}_${file.name}`, // Unique filename
                    mimeType: file.type
                };

                // Note: CORS is often tricky with GAS. 
                // The standard way is using 'text/plain' or URL encoded payload to avoid preflight issues 
                // if the script doesn't handle OPTIONS. 
                // My provided script handles JSON parsing from postData.contents.

                // Note: We use 'text/plain' to avoid CORS Preflight (OPTIONS) check
                // Google Apps Script can parse the POST body regardless of Content-Type header
                const response = await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: {
                        "Content-Type": "text/plain;charset=utf-8",
                    },
                });

                const result = await response.json();

                if (result.status === 'success') {
                    photoUrl = result.fileUrl;
                    console.log('File uploaded to Drive:', photoUrl);
                } else {
                    throw new Error('Google Drive upload failed: ' + result.message);
                }
            }

            // 2. Submit Data to Supabase
            submitBtn.textContent = 'Saving Registration...';

            const { data, error } = await supabaseClient
                .from('registrations')
                .insert([
                    {
                        full_name: formData.get('fullName'),
                        gender: formData.get('gender'),
                        dob: formData.get('dob'),
                        club_name: formData.get('clubName'),
                        district: formData.get('district'),
                        email: formData.get('email'),
                        phone: formData.get('phone'),
                        instagram: formData.get('instagram'),
                        photo_url: photoUrl,
                        bio: formData.get('bio')
                    }
                ]);

            if (error) throw error;

            console.log('Supabase Insert Success:', data);

            // 3. Success UI
            // alert('Registration Successful! Thank you for registering for Mr. & Ms. Rotasia.');

            // Create or update a success message element
            let successMsg = document.getElementById('success-message');
            if (!successMsg) {
                successMsg = document.createElement('div');
                successMsg.id = 'success-message';
                successMsg.style.cssText = 'background: rgba(76, 36, 193, 0.9); color: white; padding: 1rem; border-radius: 12px; margin-top: 1rem; text-align: center; font-weight: bold; animation: fadeIn 0.5s;';
                form.appendChild(successMsg);
            }
            successMsg.textContent = 'Registration Successful! Thank you for registering for Mr. & Ms. Rotasia.';

            form.reset();
            uploadText.textContent = 'Click to upload or drag & drop';
            uploadVisual.classList.remove('active');

            // Remove message after 5 seconds
            setTimeout(() => {
                if (successMsg) successMsg.remove();
            }, 5000);

        } catch (error) {
            console.error('Error submitting form:', error);
            alert('An error occurred during registration. Please try again. \nDebug: ' + error.message);
        } finally {
            // Reset UI
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
        }
    });
});
