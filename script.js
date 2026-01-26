
// Configuration
const SUPABASE_URL = 'https://cokrhsjbkkhrrimrzmgy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_w5KN2D0Zy1-g3AeoDP6icQ_zfekGSLS';
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyImFNGdjEl9s08PAczr4LFRQVHAUXPn9F8N0AkB1gbCdp9sAg7oyOvSQAh_vwdTgJa/exec'; // Only for photo upload in Mr/Ms Rotasia

// Initialize Supabase
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener('DOMContentLoaded', () => {

    // --- Helper: Success Message ---
    const showSuccessMessage = (form, message) => {
        let successMsg = document.getElementById('success-message');
        if (!successMsg) {
            successMsg = document.createElement('div');
            successMsg.id = 'success-message';
            successMsg.style.cssText = 'background: rgba(76, 36, 193, 0.9); color: white; padding: 1rem; border-radius: 12px; margin-top: 1rem; text-align: center; font-weight: bold; animation: fadeIn 0.5s;';
            form.appendChild(successMsg);
        }
        successMsg.textContent = message;

        // Remove message after 5 seconds
        setTimeout(() => {
            if (successMsg) successMsg.remove();
        }, 5000);
    };

    // --- Helper: Convert File to Base64 ---
    const getBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = error => reject(error);
        });
    };

    // ==========================================
    // 1. Mr. & Ms. Rotasia Form (Original)
    // ==========================================
    const rotasiaForm = document.getElementById('rotasiaForm');
    if (rotasiaForm) {
        const fileInput = document.getElementById('photo');
        const uploadVisual = document.querySelector('.file-upload-visual');
        const uploadText = document.querySelector('.upload-text');
        const submitBtn = rotasiaForm.querySelector('.submit-btn');

        // File Visuals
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

        rotasiaForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Uploading...';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';

            try {
                const formData = new FormData(rotasiaForm);
                const file = fileInput.files[0];
                let photoUrl = '';

                // Upload Photo
                if (file) {
                    const base64File = await getBase64(file);
                    const payload = {
                        file: base64File,
                        filename: `${Date.now()}_${file.name}`,
                        mimeType: file.type
                    };
                    const response = await fetch(GOOGLE_SCRIPT_URL, {
                        method: 'POST',
                        body: JSON.stringify(payload),
                        headers: { "Content-Type": "text/plain;charset=utf-8" },
                    });
                    const result = await response.json();
                    if (result.status === 'success') {
                        photoUrl = result.fileUrl;
                    } else {
                        throw new Error('Google Drive upload failed: ' + result.message);
                    }
                }

                // Insert to Supabase
                submitBtn.textContent = 'Saving...';
                const { error } = await supabaseClient
                    .from('registrations')
                    .insert([{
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
                    }]);

                if (error) throw error;

                showSuccessMessage(rotasiaForm, 'Registration Successful! Thank you for registering for Mr. & Ms. Rotasia.');
                rotasiaForm.reset();
                uploadText.textContent = 'Click to upload or drag & drop';
                uploadVisual.classList.remove('active');

            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred. Please try again.');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
            }
        });
    }

    // ==========================================
    // 2. Speed Networking Form
    // ==========================================
    const speedNetworkingForm = document.getElementById('speedNetworkingForm');
    if (speedNetworkingForm) {
        speedNetworkingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = speedNetworkingForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Registering...';
            submitBtn.disabled = true;

            try {
                const formData = new FormData(speedNetworkingForm);
                const { error } = await supabaseClient
                    .from('speed_networking_registrations')
                    .insert([{
                        club_type: formData.get('clubType'),
                        full_name: formData.get('fullName'),
                        club_name: formData.get('clubName'),
                        district: formData.get('district'),
                        phone: formData.get('phone'),
                        email: formData.get('email'),
                        category: formData.get('category'),
                        domain: formData.get('domain')
                    }]);

                if (error) throw error;

                showSuccessMessage(speedNetworkingForm, 'Registration Successful! Get ready to network.');
                speedNetworkingForm.reset();

            } catch (error) {
                console.error('Error:', error);
                alert('Error submitting registration. Please try again.');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // ==========================================
    // 3. My Idea for Rotaract Form
    // ==========================================
    const ideaRotaractForm = document.getElementById('ideaRotaractForm');
    if (ideaRotaractForm) {
        ideaRotaractForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = ideaRotaractForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;

            try {
                const formData = new FormData(ideaRotaractForm);
                const { error } = await supabaseClient
                    .from('idea_rotaract_submissions')
                    .insert([{
                        full_name: formData.get('fullName'),
                        club_name: formData.get('clubName'),
                        club_type: formData.get('clubType'),
                        district: formData.get('district'),
                        phone: formData.get('phone'),
                        email: formData.get('email'),
                        avenue: formData.get('avenue'),
                        project_name: formData.get('projectName'),
                        project_idea: formData.get('projectIdea')
                    }]);

                if (error) throw error;

                showSuccessMessage(ideaRotaractForm, 'Idea Submitted Successfully! Thank you for sharing.');
                ideaRotaractForm.reset();

            } catch (error) {
                console.error('Error:', error);
                alert('Error submitting idea. Please try again.');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // ==========================================
    // 4. Open Mic Contest Form
    // ==========================================
    const openMicForm = document.getElementById('openMicForm');
    if (openMicForm) {
        openMicForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = openMicForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Registering...';
            submitBtn.disabled = true;

            try {
                const formData = new FormData(openMicForm);
                const { error } = await supabaseClient
                    .from('open_mic_registrations')
                    .insert([{
                        full_name: formData.get('fullName'),
                        club_name: formData.get('clubName'),
                        district: formData.get('district'),
                        phone: formData.get('phone'),
                        performance_type: formData.get('performanceType')
                    }]);

                if (error) throw error;

                showSuccessMessage(openMicForm, 'Registration Successful! Break a leg!');
                openMicForm.reset();

            } catch (error) {
                console.error('Error:', error);
                alert('Error submitting registration. Please try again.');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

});
