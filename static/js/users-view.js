// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById('userList');
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById('userList'), {
    childList: true,
    subtree: true,
});

const usersList = document.getElementById('userList');

// Funkcja do tworzenia i wyświetlania niestandardowego okna dialogowego (odpowiednik prompt)
function showCustomPrompt(title, fieldsConfig, onSubmit) {
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.classList.add('custom-dialog-overlay');
        document.body.appendChild(overlay);

        const dialog = document.createElement('div');
        dialog.classList.add('calibration-dialog-content');
        dialog.innerHTML = `<h3>${title}</h3>`;

        const formData = {};
        const inputs = {};

        fieldsConfig.forEach(field => {
            const formGroup = document.createElement('div');
            formGroup.classList.add('form-group');

            const label = document.createElement('label');
            label.textContent = field.label;
            label.setAttribute('for', field.name);
            formGroup.appendChild(label);

            let inputElement;
            if (field.type === 'select') {
                inputElement = document.createElement('select');
                field.options.forEach(option => {
                    const optionElement = document.createElement('option');
                    optionElement.value = option.value;
                    optionElement.textContent = option.text;
                    inputElement.appendChild(optionElement);
                });
            } else if (field.type === 'textarea') {
                inputElement = document.createElement('textarea');
                inputElement.rows = 4;
            } else {
                inputElement = document.createElement('input');
                inputElement.type = field.type || 'text';
                if (field.placeholder) {
                    inputElement.placeholder = field.placeholder;
                }
            }
            inputElement.id = field.name;
            inputElement.name = field.name;
            inputElement.value = field.defaultValue || '';
            inputs[field.name] = inputElement;
            formGroup.appendChild(inputElement);
            dialog.appendChild(formGroup);
        });

        const buttonsDiv = document.createElement('div');
        buttonsDiv.classList.add('dialog-buttons');

        const confirmButton = document.createElement('button');
        confirmButton.classList.add('btn', 'btn-primary');
        confirmButton.textContent = 'Zapisz';
        confirmButton.onclick = () => {
            fieldsConfig.forEach(field => {
                formData[field.name] = inputs[field.name].value;
            });
            onSubmit(formData);
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            resolve(formData);
        };

        const cancelButton = document.createElement('button');
        cancelButton.classList.add('btn', 'btn-secondary');
        cancelButton.textContent = 'Anuluj';
        cancelButton.onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            resolve(null); // Zwróć null, jeśli anulowano
        };

        buttonsDiv.appendChild(cancelButton);
        buttonsDiv.appendChild(confirmButton);
        dialog.appendChild(buttonsDiv);

        document.body.appendChild(dialog);
    });
}

// Funkcja do tworzenia i wyświetlania niestandardowego okna potwierdzenia (odpowiednik confirm)
function showCustomConfirm(message) {
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.classList.add('custom-dialog-overlay');
        document.body.appendChild(overlay);

        const dialog = document.createElement('div');
        dialog.classList.add('calibration-dialog-content'); // Użyj tej samej klasy CSS
        dialog.innerHTML = `<h3>Potwierdzenie</h3><p>${message}</p>`;

        const buttonsDiv = document.createElement('div');
        buttonsDiv.classList.add('dialog-buttons');

        const confirmButton = document.createElement('button');
        confirmButton.classList.add('btn', 'btn-primary');
        confirmButton.textContent = 'Tak';
        confirmButton.onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            resolve(true);
        };

        const cancelButton = document.createElement('button');
        cancelButton.classList.add('btn', 'btn-secondary');
        cancelButton.textContent = 'Nie';
        cancelButton.onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            resolve(false);
        };

        buttonsDiv.appendChild(cancelButton);
        buttonsDiv.appendChild(confirmButton);
        dialog.appendChild(buttonsDiv);

        document.body.appendChild(dialog);
    });
}


async function fetchUsers() {
    try {
        const response = await fetch('/users/');
        const users = await response.json();

        usersList.innerHTML = '';
        users.forEach(user => {
            const li = document.createElement('li');
            li.classList.add('user-item');
            li.innerHTML = `
                <span>${user.name}, ${user.surname}, ${user.nickname}, ${user.email}, ${user.users_position}, ${user.location}</span>
                <div>
                    <button onclick="editUser(${user.user_id})">Edytuj</button>
                    <button onclick="deleteUser(${user.user_id})">Usuń</button>
                </div>
            `;
            usersList.appendChild(li);
        });
    } catch (error) {
        console.error('Nie udało się pobrać użytkowników:', error);
        alert('Wystąpił problem. Spróbuj później.');
    }
}

async function deleteUser(userId) {
    const confirmDelete = await showCustomConfirm("Czy na pewno chcesz usunąć tego użytkownika?");
    if (confirmDelete) {
        try {
            const response = await fetch(`/users/${userId}/`, { method: 'DELETE' });
            if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
            fetchUsers();  // Odśwież listę użytkowników
        } catch (error) {
            console.error('Nie udało się usunąć użytkownika:', error);
            alert('Wystąpił błąd podczas usuwania użytkownika.');
        }
    }
}

async function editUser(userId) {
    // Pobierz istniejące dane użytkownika, aby wypełnić pola edycji
    let existingUser = {};
    try {
        // Zakładam, że istnieje endpoint do pobierania pojedynczego użytkownika po ID
        const response = await fetch(`/users/${userId}/`);
        if (response.ok) {
            existingUser = await response.json();
        }
    } catch (error) {
        console.error('Błąd pobierania danych użytkownika do edycji:', error);
        alert('Wystąpił problem podczas ładowania danych do edycji.');
        return;
    }

    const fields = [
        { name: 'name', label: 'Podaj nowe imię:', type: 'text', defaultValue: existingUser.name || '' },
        { name: 'surname', label: 'Podaj nowe nazwisko:', type: 'text', defaultValue: existingUser.surname || '' },
        { name: 'nickname', label: 'Podaj nową nazwę użytkownika:', type: 'text', defaultValue: existingUser.nickname || '' },
        { name: 'email', label: 'Podaj nowy email:', type: 'email', defaultValue: existingUser.email || '' },
        { name: 'users_position', label: 'Podaj nowe stanowisko:', type: 'text', defaultValue: existingUser.users_position || '' },
        { name: 'location', label: 'Podaj nową lokalizację:', type: 'text', defaultValue: existingUser.location || '' }
    ];

    const result = await showCustomPrompt("Edytuj Użytkownika", fields, (formData) => {
        if (formData.name && formData.surname && formData.nickname && formData.email && formData.users_position && formData.location) {
            updateUser(userId, {
                name: formData.name,
                surname: formData.surname,
                nickname: formData.nickname,
                email: formData.email,
                users_position: formData.users_position, // Nazwa pola w obiekcie DTO/JSON może być inna niż w formularzu
                location: formData.location
            });
        } else {
            alert("Wszystkie pola są wymagane!");
        }
    });
}

async function updateUser(userId, data) {
    try {
        const response = await fetch(`/users/${userId}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
        fetchUsers();  // Odśwież listę użytkowników
    } catch (error) {
        console.error('Nie udało się zaktualizować użytkownika:', error);
        alert('Wystąpił błąd podczas aktualizacji użytkownika.');
    }
}

fetchUsers();