document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById('loginForm');
    const messageDiv = document.getElementById('message');

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/admin-login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();
            if (response.ok) {
                window.location.href = '/users.html'; // Przekierowanie po zalogowaniu
            } else {
                messageDiv.textContent = result.error || 'Niepoprawne dane logowania.';
            }
        } catch (error) {
            console.error('Błąd logowania:', error);
            alert('Wystąpił problem. Spróbuj później.');
        }
    });
});
