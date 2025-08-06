document.addEventListener("DOMContentLoaded", function () {
    const showCaptchaCheckbox = document.getElementById('showCaptcha');
    const captchaModal = document.getElementById('captchaModal');
    const closeModal = document.getElementById('closeModal');
    const submitCaptcha = document.getElementById('submitCaptcha');
    const captchaInput = document.getElementById('captcha');
    const subscribeButton = document.getElementById('subscribeButton');
    let captchaValid = false;

    // Pokaż okno modalne, gdy pole wyboru jest zaznaczone
    showCaptchaCheckbox.addEventListener('change', () => {
        if (showCaptchaCheckbox.checked) {
            captchaModal.style.display = 'flex';
        } else {
            captchaValid = false;
            subscribeButton.disabled = true;
        }
    });

    // Zamknij okno modalne
    closeModal.addEventListener('click', () => {
        captchaModal.style.display = 'none';
        showCaptchaCheckbox.checked = false;
    });

    // Prześlij CAPTCHA
    submitCaptcha.addEventListener('click', () => {
        const correctAnswer = "drzewo"; // Correct answer for CAPTCHA
        if (captchaInput.value.toLowerCase() === correctAnswer) {
            alert('CAPTCHA validated!');
            captchaValid = true;
            subscribeButton.disabled = false;
            captchaModal.style.display = 'none';
        } else {
            alert('Niepoprawny CAPTCHA, spróbuj ponownie.');
        }
    });

    // Obsługa przesyłania formularza
    document.getElementById('mailingForm').addEventListener('submit', async function (event) {
        event.preventDefault();

        if (!captchaValid) {
            alert('Please complete the CAPTCHA first.');
            return;
        }

        const form = event.target;
        const data = {
            name: form.name.value,
            email: form.email.value,
            captcha: captchaInput.value
        };

        try {
            const response = await fetch('/submit/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            if (response.ok) {
                alert(result.message || 'Dziękujemy za zapisanie się do naszego mailingu!');
                form.reset();
                showCaptchaCheckbox.checked = false;
                subscribeButton.disabled = true;
                captchaValid = false;
            } else {
                alert('Error: ' + (result.error || 'Wystąpił nieznany błąd'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Wystąpił błąd podczas przetwarzania Twojego żądania.');
        }
    });
});
