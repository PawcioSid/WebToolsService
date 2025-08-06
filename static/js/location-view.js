// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById('locationList');
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById('locationList'), {
    childList: true,
    subtree: true,
});

const locationList = document.getElementById('locationList'); // Możesz zmienić ID na coś bardziej semantycznego np. locationList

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

// Pobieranie lokalizacji z API
async function fetchLocations() {
    try {
        const response = await fetch('/location/');
        const locations = await response.json();

        locationList.innerHTML = '';
        locations.forEach(location => {
            const li = document.createElement('li');
            li.classList.add('location-item');
            li.innerHTML = `
                <span>${location.city}, ${location.country}, ${location.postal_code}, ${location.department}, ${location.location_name}</span>
                <div>
                    <button onclick="editLocation(${location.location_id})">Edytuj</button>
                    <button onclick="deleteLocation(${location.location_id})">Usuń</button>
                </div>
            `;
            locationList.appendChild(li);
        });
    } catch (error) {
        console.error('Nie udało się pobrać lokalizacji:', error);
        alert('Wystąpił problem podczas ładowania lokalizacji.');
    }
}

// Usuwanie lokalizacji
async function deleteLocation(locationId) {
    // Użycie niestandardowego okna potwierdzenia
    const confirmDelete = await showCustomConfirm("Czy na pewno chcesz usunąć tę lokalizację?");
    if (confirmDelete) {
        try {
            const response = await fetch(`/location/${locationId}/`, { method: 'DELETE' });
            if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
            fetchLocations(); // Odświeżenie listy lokalizacji
        } catch (error) {
            console.error('Nie udało się usunąć lokalizacji:', error);
            alert('Wystąpił błąd podczas usuwania lokalizacji.');
        }
    }
}

// Edycja lokalizacji
async function editLocation(locationId) {
    // Pobierz istniejące dane lokalizacji, aby wypełnić pola edycji
    let existingLocation = {};
    try {
        const response = await fetch(`/location/${locationId}/`); // Zakładam, że istnieje endpoint do pobierania pojedynczej lokalizacji po ID
        if (response.ok) {
            existingLocation = await response.json();
        }
    } catch (error) {
        console.error('Błąd pobierania danych lokalizacji do edycji:', error);
        alert('Wystąpił problem podczas ładowania danych do edycji.');
        return;
    }

    // Definicja pól dla niestandardowego promptu
    const fields = [
        { name: 'city', label: 'Podaj nową miejscowość:', type: 'text', defaultValue: existingLocation.city || '' },
        { name: 'country', label: 'Podaj nowy kraj:', type: 'text', defaultValue: existingLocation.country || '' },
        { name: 'postal_code', label: 'Podaj nowy kod pocztowy:', type: 'text', defaultValue: existingLocation.postal_code || '' },
        { name: 'department', label: 'Podaj nowy wydział:', type: 'text', defaultValue: existingLocation.department || '' },
        { name: 'location_name', label: 'Podaj nową nazwę lokalizacji:', type: 'text', defaultValue: existingLocation.location_name || '' }
    ];

    const result = await showCustomPrompt("Edytuj Lokalizację", fields, (formData) => {
        // Ta funkcja jest wywoływana po kliknięciu "Zapisz" w niestandardowym oknie
        if (formData.city && formData.country && formData.postal_code && formData.department && formData.location_name) {
            updateLocation(locationId, {
                city: formData.city,
                country: formData.country,
                postal_code: formData.postal_code,
                department: formData.department,
                location_name: formData.location_name
            });
        } else {
            alert("Wszystkie pola są wymagane!");
        }
    });
}

async function updateLocation(locationId, data) {
    try {
        const response = await fetch(`/location/${locationId}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
        fetchLocations(); // Odświeżenie listy lokalizacji
    } catch (error) {
        console.error('Nie udało się zaktualizować lokalizacji:', error);
        alert('Wystąpił błąd podczas aktualizacji lokalizacji.');
    }
}

fetchLocations();

