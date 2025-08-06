// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById('instructionList');
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById('instructionList'), {
    childList: true,
    subtree: true,
});

const instructionList = document.getElementById('instructionList');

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

async function fetchInstructions() {
    try {
        const response = await fetch('/instructions/');
        const instructions = await response.json();

        instructionList.innerHTML = '';
        instructions.forEach(instruction => {
            const li = document.createElement('li');
            li.classList.add('instruction-item');

            const mc = instruction.metrology_characteristics?.map(m =>
                `${m.name}: ${m.name}: ${m.standard_value} [−${m.tol_minus}/+${m.tol_plus} ${m.unit}]`
            ).join('<br>') || 'Brak';

            li.innerHTML = `
                <span>
                    <strong>${instruction.instruction_name}</strong><br>
                    Autor: ${instruction.author}, Edycja: ${instruction.edition_number}<br>
                    Data dodania: ${instruction.date_added}<br>
                    Wymagania: ${instruction.requirements || '-'}<br>
                    Opis: ${instruction.procedure_description || '-'}<br>
                    <em>Charakterystyki metrologiczne:</em><br>${mc}
                </span>
                <div>
                    <button onclick="editInstruction(${instruction.id})">Edytuj</button>
                    <button onclick="deleteInstruction(${instruction.id})">Usuń</button>
                </div>
            `;
            instructionList.appendChild(li);
        });
    } catch (error) {
        console.error('Nie udało się pobrać instrukcji:', error);
        alert('Wystąpił problem podczas ładowania instrukcji.');
    }
}

async function deleteInstruction(instructionId) {
    // Użycie niestandardowego okna potwierdzenia
    const confirmDelete = await showCustomConfirm("Czy na pewno chcesz usunąć tę instrukcję?");
    if (confirmDelete) {
        try {
            const response = await fetch(`/instructions/${instructionId}/`, { method: 'DELETE' });
            if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
            fetchInstructions();
        } catch (error) {
            console.error('Nie udało się usunąć instrukcji:', error);
            alert('Wystąpił błąd podczas usuwania instrukcji.');
        }
    }
}

async function editInstruction(instructionId) {
    // Definicja pól dla niestandardowego promptu
    const fields = [
        { name: 'instruction_name', label: 'Nowa nazwa instrukcji:', type: 'text' },
        { name: 'author', label: 'Autor:', type: 'text' },
        { name: 'edition_number', label: 'Numer edycji:', type: 'text' },
        { name: 'date_added', label: 'Data dodania (YYYY-MM-DD):', type: 'date' },
        { name: 'requirements', label: 'Wymagania:', type: 'text' },
        { name: 'procedure_description', label: 'Opis procedury:', type: 'textarea' },
        { name: 'descriptive_characteristic', label: 'Charakterystyka opisowa:', type: 'text' },
        { name: 'compliance_status', label: 'Status zgodności:', type: 'text' },
        { name: 'mc_raw', label: 'Charakterystyki metrologiczne (oddziel |):\nformat: nazwa,wartość,n-,n+,jednostka\nnp: Długość,10,0.1,0.2,mm|Szerokość,5,0.05,0.05,mm', type: 'textarea' }
    ];

    // Pobierz istniejące dane instrukcji, aby wypełnić pola edycji
    let existingInstruction = {};
    try {
        const response = await fetch(`/instructions/${instructionId}/`);
        if (response.ok) {
            existingInstruction = await response.json();
            // Uzupełnij wartości domyślne dla pól edycji
            fields.forEach(field => {
                if (existingInstruction[field.name]) {
                    field.defaultValue = existingInstruction[field.name];
                } else if (field.name === 'mc_raw') {
                    // Specjalna obsługa dla charakterystyk metrologicznych
                    field.defaultValue = existingInstruction.metrology_characteristics?.map(m =>
                        `${m.name},${m.standard_value},${m.tol_minus},${m.tol_plus},${m.unit}`
                    ).join('|') || '';
                }
            });
        }
    } catch (error) {
        console.error('Błąd pobierania danych instrukcji do edycji:', error);
        alert('Wystąpił problem podczas ładowania danych do edycji.');
        return;
    }

    const result = await showCustomPrompt("Edytuj Instrukcję", fields, (formData) => {
        // Ta funkcja jest wywoływana po kliknięciu "Zapisz" w niestandardowym oknie
        if (formData.instruction_name && formData.author && formData.edition_number && formData.date_added) {
            let metrology_characteristics = [];

            if (formData.mc_raw && formData.mc_raw.trim()) {
                metrology_characteristics = formData.mc_raw.split('|').map(line => {
                    const parts = line.split(',');
                    // Sprawdź czy wszystkie części są obecne przed destrukturyzacją
                    if (parts.length === 5) {
                        const [name, standard_value, tol_minus, tol_plus, unit] = parts;
                        return { name, standard_value, tol_minus, tol_plus, unit };
                    } else {
                        console.warn('Nieprawidłowy format charakterystyki metrologicznej:', line);
                        return null; // Zignoruj nieprawidłowo sformatowany wpis
                    }
                }).filter(Boolean); // Usuń nulls
            }

            updateInstruction(instructionId, {
                instruction_name: formData.instruction_name,
                author: formData.author,
                edition_number: formData.edition_number,
                date_added: formData.date_added,
                requirements: formData.requirements,
                procedure_description: formData.procedure_description,
                descriptive_characteristic: formData.descriptive_characteristic,
                compliance_status: formData.compliance_status,
                metrology_characteristics: metrology_characteristics
            });
        } else {
            alert("Wymagane pola: nazwa, autor, numer edycji, data.");
        }
    });
}

async function updateInstruction(instructionId, data) {
    try {
        const response = await fetch(`/instructions/${instructionId}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Błąd: ${response.statusText}`);
        fetchInstructions();
    } catch (error) {
        console.error('Błąd aktualizacji instrukcji:', error);
        alert('Wystąpił problem podczas aktualizacji.');
    }
}

fetchInstructions();