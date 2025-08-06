// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById('toolsList');
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById('toolsList'), {
    childList: true,
    subtree: true,
});

const toolList = document.getElementById('toolsList');

// Funkcja pomocnicza do formatowania daty
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        const parts = dateString.split('-');
        if (parts.length === 3) {
            const parsedDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            if (isNaN(parsedDate.getTime())) return '-';
            return parsedDate.toLocaleDateString('pl-PL');
        } else {
            return '-';
        }
    }
    return date.toLocaleDateString('pl-PL');
}

async function fetchTools() {
    try {
        const response = await fetch('/tools/');
        const tools = await response.json();

        toolList.innerHTML = '';
        tools.forEach(tool => {
            const li = document.createElement('li');
            li.classList.add('instruction-item');

            let daysUntilNextCalibration = '-';

            if (tool.calibration_date && tool.interval) {
                const lastCalibration = new Date(tool.calibration_date);
                if (!isNaN(lastCalibration.getTime())) {
                    const nextCalibrationDateObj = new Date(lastCalibration);
                    nextCalibrationDateObj.setMonth(nextCalibrationDateObj.getMonth() + tool.interval);

                    const today = new Date();
                    today.setHours(0, 0, 0, 0); // Ustaw na początek dnia dla dokładnego obliczenia dni
                    nextCalibrationDateObj.setHours(0, 0, 0, 0); // Ustaw na początek dnia

                    const diffTime = nextCalibrationDateObj.getTime() - today.getTime();
                    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    if (days > 0) {
                        daysUntilNextCalibration = `${days} dni do kalibracji`;
                    } else if (days === 0) {
                        daysUntilNextCalibration = `Dziś kalibracja!`;
                    } else {
                        daysUntilNextCalibration = `${Math.abs(days)} dni po terminie kalibracji`;
                    }
                }
            }

            const detailsSpan = document.createElement('span');
            detailsSpan.innerHTML = `
                <strong>ID: ${tool.tool_id}</strong>,
                Numer seryjny: ${tool.serial_number},
                Typ: ${tool.tool_type}
            `;

            const nextCalibrationInfoSpan = document.createElement('span');
            nextCalibrationInfoSpan.innerHTML = `${daysUntilNextCalibration}`;
            nextCalibrationInfoSpan.style.display = 'block'; // Aby było w osobnej linii

            const detailsButton = document.createElement('button');
            detailsButton.textContent = 'Szczegóły';
            detailsButton.addEventListener('click', () => showDetailsDialog(tool));

            const calibrateButton = document.createElement('button');
            calibrateButton.textContent = 'Kalibracja';
            calibrateButton.addEventListener('click', () => showCalibrationDialog(tool));

            const editButton = document.createElement('button');
            editButton.textContent = 'Edytuj';
            editButton.onclick = () => showEditDialog(tool); // Zmieniono na showEditDialog

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Usuń';
            deleteButton.onclick = () => deleteTool(tool.tool_id);

            const buttonsDiv = document.createElement('div');
            buttonsDiv.appendChild(calibrateButton);
            buttonsDiv.appendChild(detailsButton);
            buttonsDiv.appendChild(editButton);
            buttonsDiv.appendChild(deleteButton);

            li.appendChild(detailsSpan);
            li.appendChild(nextCalibrationInfoSpan); // Wyświetl tylko informację o dniach
            li.appendChild(buttonsDiv);

            toolList.appendChild(li);
        });
    } catch (error) {
        console.error('Nie udało się pobrać narzędzi:', error);
        alert('Wystąpił problem podczas ładowania narzędzi.');
    }
}

async function showDetailsDialog(tool) { // Zmieniamy na async, aby móc pobrać pełne dane
    const dialog = document.createElement('div');
    dialog.classList.add('calibration-dialog-overlay');

    let fullToolData;
    try {
        // Ponownie pobieramy pełne dane narzędzia wraz z historią kalibracji
        const response = await fetch(`/tools/${tool.tool_id}/`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        fullToolData = await response.json();
    } catch (error) {
        console.error('Błąd podczas pobierania szczegółów narzędzia:', error);
        alert('Nie udało się pobrać pełnych szczegółów narzędzia.');
        return;
    }

    const calibrationHistory = fullToolData.calibration_history || [];

    let nextCalibrationDateDisplay = '-';
    let daysUntilNextCalibration = '-';

    if (fullToolData.calibration_date && fullToolData.interval) {
        const lastCalibration = new Date(fullToolData.calibration_date);
        if (!isNaN(lastCalibration.getTime())) {
            const nextCalibrationDateObj = new Date(lastCalibration);
            nextCalibrationDateObj.setMonth(nextCalibrationDateObj.getMonth() + fullToolData.interval);

            nextCalibrationDateDisplay = formatDate(nextCalibrationDateObj.toISOString().split('T')[0]);

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            nextCalibrationDateObj.setHours(0, 0, 0, 0);

            const diffTime = nextCalibrationDateObj.getTime() - today.getTime();
            daysUntilNextCalibration = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            daysUntilNextCalibration = `${daysUntilNextCalibration} dni`;
        }
    }

    // Budujemy wiersze tabeli dla historii kalibracji
    let calibrationTableRows = '';
    if (calibrationHistory.length > 0) {
        calibrationTableRows = calibrationHistory.map(result => `
            <tr>
                <td>${formatDate(result.calibration_date)}</td>
                <td>${formatDate(result.next_calibration_date)}</td>
                <td>${result.calibrated_by_nickname || '-'}</td>
                <td>${result.descriptive_characteristic_result || '-'}</td>
                <td>${result.tech_condition_result || '-'}</td>
                <td>${result.measured_values.map(mv => `${mv.name}: ${mv.measured_value} ${mv.unit}`).join(', ')}</td>
            </tr>
        `).join('');
    } else {
        calibrationTableRows = `<tr><td colspan="6">Brak historii kalibracji dla tego narzędzia.</td></tr>`;
    }

    dialog.innerHTML = `
        <div class="calibration-dialog-content">
            <h3>Szczegóły Narzędzia</h3>
            <p><strong>ID:</strong> ${fullToolData.tool_id}</p>
            <p><strong>Numer seryjny:</strong> ${fullToolData.serial_number}</p>
            <p><strong>Typ:</strong> ${fullToolData.tool_type}</p>
            <p><strong>Instrukcja:</strong> ${fullToolData.instruction_name}</p>
            <p><strong>Producent:</strong> ${fullToolData.manufacturer}</p>
            <p><strong>Model:</strong> ${fullToolData.model}</p>
            <p><strong>Lokalizacja:</strong> ${fullToolData.location_name}</p>
            <p><strong>Użytkownik:</strong> ${fullToolData.user_nickname}</p>
            <p><strong>Wprowadził:</strong> ${fullToolData.entered_by_nickname}</p>
            <p><strong>Informacje dodatkowe:</strong> ${fullToolData.extra_info || '-'}</p>
            <p><strong>Czasookres kalibracji:</strong> ${fullToolData.interval} miesięcy</p>
            <p><strong>Status:</strong> ${fullToolData.status}</p>
            <p><strong>Stan techniczny:</strong> ${fullToolData.tech_condition || '-'}</p>
            <p><strong>Dodatkowe informacje:</strong> ${fullToolData.additional_info || '-'}</p>
            <p><strong>Ostatnia kalibracja:</strong> ${formatDate(fullToolData.calibration_date)}</p>
            <p><strong>Następna kalibracja:</strong> ${nextCalibrationDateDisplay} (${daysUntilNextCalibration})</p>

            <h4 class="mt-4">Historia Kalibracji:</h4>
            <div style="overflow-x: auto;">
                <table class="table table-striped table-bordered mt-2">
                    <thead>
                        <tr>
                            <th>Data kalibracji</th>
                            <th>Następna kalibracja</th>
                            <th>Kalibrował</th>
                            <th>Charakterystyka opisowa</th>
                            <th>Stan techniczny</th>
                            <th>Wyniki pomiarów</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${calibrationTableRows}
                    </tbody>
                </table>
            </div>

            <div class="dialog-buttons mt-4">
                <button id="closeDetailsBtn" class="btn btn-secondary">Zamknij</button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    const closeBtn = dialog.querySelector('#closeDetailsBtn');
    closeBtn.addEventListener('click', () => {
        dialog.remove();
    });
}


async function deleteTool(tool_id) {
    if (!confirm('Czy na pewno chcesz usunąć to narzędzie?')) {
        return;
    }
    try {
        const response = await fetch(`/tools/${tool_id}/`, { method: 'DELETE' });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Błąd: ${response.statusText} - ${errorData.error || 'Brak szczegółów'}`);
        }
        fetchTools();
        alert('Narzędzie zostało usunięte.');
    } catch (error) {
        console.error('Nie udało się usunąć narzędzia:', error);
        alert('Wystąpił błąd podczas usuwania narzędzia: ' + error.message);
    }
}

async function showEditDialog(tool) {
    const dialog = document.createElement('div');
    dialog.classList.add('calibration-dialog-overlay'); // Użyj tej samej klasy dla spójnego wyglądu

    dialog.innerHTML = `
        <div class="calibration-dialog-content">
            <h3>Edytuj Narzędzie</h3>
            <form id="editToolForm">
                <div class="form-group">
                    <label for="edit_tool_id">ID przyrządu:</label>
                    <input type="text" id="edit_tool_id" class="form-control" value="${tool.tool_id}" required>
                    <div class="invalid-feedback">To pole jest wymagane.</div>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_serial_number">Numer seryjny:</label>
                    <input type="text" id="edit_serial_number" class="form-control" value="${tool.serial_number || ''}" required>
                    <div class="invalid-feedback">To pole jest wymagane.</div>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_tool_type">Typ przyrządu:</label>
                    <input type="text" id="edit_tool_type" class="form-control" value="${tool.tool_type || ''}" required>
                    <div class="invalid-feedback">To pole jest wymagane.</div>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_instruction_name">Nazwa instrukcji:</label>
                    <input type="text" id="edit_instruction_name" class="form-control" value="${tool.instruction_name || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_manufacturer">Producent:</label>
                    <input type="text" id="edit_manufacturer" class="form-control" value="${tool.manufacturer || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_model">Model:</label>
                    <input type="text" id="edit_model" class="form-control" value="${tool.model || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_location_name">Lokalizacja:</label>
                    <input type="text" id="edit_location_name" class="form-control" value="${tool.location_name || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_user_nickname">Użytkownik:</label>
                    <input type="text" id="edit_user_nickname" class="form-control" value="${tool.user_nickname || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_entered_by_nickname">Wprowadził:</label>
                    <input type="text" id="edit_entered_by_nickname" class="form-control" value="${tool.entered_by_nickname || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_extra_info">Informacje dodatkowe (extra_info):</label>
                    <textarea id="edit_extra_info" class="form-control">${tool.extra_info || ''}</textarea>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_interval">Czasookres (miesiące):</label>
                    <input type="number" id="edit_interval" class="form-control" value="${tool.interval || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_status">Status (W użyciu/Wycofany):</label>
                    <select id="edit_status" class="form-select">
                        <option value="W użyciu" ${tool.status === 'W użyciu' ? 'selected' : ''}>W użyciu</option>
                        <option value="Wycofany" ${tool.status === 'Wycofany' ? 'selected' : ''}>Wycofany</option>
                    </select>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_tech_condition">Stan techniczny (globalny status z bazy):</label>
                    <input type="text" id="edit_tech_condition" class="form-control" value="${tool.tech_condition || ''}">
                </div>
                <div class="form-group mt-2">
                    <label for="edit_additional_info">Dodatkowe informacje (Charakterystyka opisowa/Stan techniczny - jako jeden tekst):</label>
                    <textarea id="edit_additional_info" class="form-control">${tool.additional_info || ''}</textarea>
                </div>
                <div class="form-group mt-2">
                    <label for="edit_calibration_date">Data ostatniej kalibracji (YYYY-MM-DD):</label>
                    <input type="date" id="edit_calibration_date" class="form-control" value="${tool.calibration_date || ''}">
                </div>

                <div class="dialog-buttons mt-4">
                    <button type="submit" class="btn btn-primary">Zapisz zmiany</button>
                    <button type="button" id="cancelEditBtn" class="btn btn-secondary">Anuluj</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(dialog);

    const editForm = dialog.querySelector('#editToolForm');
    const cancelBtn = dialog.querySelector('#cancelEditBtn');

    editForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Zapobiegaj domyślnej wysyłce formularza

        let allFieldsValid = true;

        const new_tool_id = dialog.querySelector('#edit_tool_id');
        const serial_number = dialog.querySelector('#edit_serial_number');
        const tool_type = dialog.querySelector('#edit_tool_type');

        if (!new_tool_id.value) {
            new_tool_id.classList.add('is-invalid');
            allFieldsValid = false;
        } else {
            new_tool_id.classList.remove('is-invalid');
        }

        if (!serial_number.value) {
            serial_number.classList.add('is-invalid');
            allFieldsValid = false;
        } else {
            serial_number.classList.remove('is-invalid');
        }

        if (!tool_type.value) {
            tool_type.classList.add('is-invalid');
            allFieldsValid = false;
        } else {
            tool_type.classList.remove('is-invalid');
        }

        if (!allFieldsValid) {
            alert("Proszę wypełnić wszystkie wymagane pola (ID, Numer seryjny, Typ).");
            return;
        }

        const updatedData = {
            tool_id: new_tool_id.value,
            serial_number: serial_number.value,
            tool_type: tool_type.value,
            instruction_name: dialog.querySelector('#edit_instruction_name').value,
            manufacturer: dialog.querySelector('#edit_manufacturer').value,
            model: dialog.querySelector('#edit_model').value,
            location_name: dialog.querySelector('#edit_location_name').value,
            user_nickname: dialog.querySelector('#edit_user_nickname').value,
            entered_by_nickname: dialog.querySelector('#edit_entered_by_nickname').value,
            extra_info: dialog.querySelector('#edit_extra_info').value,
            interval: parseInt(dialog.querySelector('#edit_interval').value),
            status: dialog.querySelector('#edit_status').value,
            tech_condition: dialog.querySelector('#edit_tech_condition').value,
            additional_info: dialog.querySelector('#edit_additional_info').value,
            calibration_date: dialog.querySelector('#edit_calibration_date').value
        };

        await updateTool(tool.tool_id, updatedData);
        dialog.remove();
    });

    cancelBtn.addEventListener('click', () => {
        dialog.remove();
    });
}

async function updateTool(tool_id, data) {
    try {
        const response = await fetch(`/tools/${tool_id}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Błąd: ${response.statusText} - ${errorData.error || ''}`);
        }
        fetchTools();
        alert('Narzędzie zostało zaktualizowane pomyślnie.');
    } catch (error) {
        console.error('Błąd aktualizacji narzędzia:', error);
        alert('Wystąpił problem podczas aktualizacji narzędzia: ' + error.message);
    }
}

function showCalibrationDialog(tool) {
    let metrologyCharacteristics = [];
    try {
        metrologyCharacteristics = JSON.parse(tool.metrology_characteristics || '[]');
    } catch (e) {
        console.error("Błąd parsowania metrology_characteristics:", e);
        alert("Wystąpił błąd podczas ładowania charakterystyk metrologicznych.");
        return;
    }

    // Pobierz surowy string additional_info
    // Zastąp znaki nowej linii <br>, aby zachować formatowanie w HTML
    const rawAdditionalInfo = (tool.additional_info || 'Brak dodatkowych informacji.').replace(/\n/g, '<br>');

    const dialog = document.createElement('div');
    dialog.classList.add('calibration-dialog-overlay');

    dialog.innerHTML = `
        <div class="calibration-dialog-content">
            <h3>Kalibracja Narzędzia</h3>
            <p><strong>ID:</strong> ${tool.tool_id}</p>
            <p><strong>Numer seryjny:</strong> ${tool.serial_number}</p>

            <h4>Wyniki pomiarów:</h4>
            <div id="measuredValuesContainer">
                ${metrologyCharacteristics.map((char, index) => `
                    <div class="form-group">
                        <label for="measuredValue_${index}">${char.name} (${char.unit}) [Zakres: ${parseFloat(char.min_value).toFixed(3)} - ${parseFloat(char.max_value).toFixed(3)}]</label>
                        <input type="number" step="any" id="measuredValue_${index}" class="form-control"
                               data-name="${char.name}"
                               data-standard="${char.standard_value}"
                               data-tol-minus="${char.tol_minus}"
                               data-tol-plus="${char.tol_plus}"
                               data-min="${char.min_value}"
                               data-max="${char.max_value}"
                               data-unit="${char.unit}"
                               required>
                        <div class="invalid-feedback"></div>
                    </div>
                `).join('')}
            </div>

            <div class="form-group mt-3">
                <p>${rawAdditionalInfo}</p>
            </div>

            <div class="form-group mt-3">
                <label for="descriptiveCharacteristicSelect">Charakterystyka opisowa:</label>
                <select id="descriptiveCharacteristicSelect" class="form-select" required>
                    <option value="">Wybierz...</option>
                    <option value="Zgodny">Zgodny</option>
                    <option value="Niezgodny">Niezgodny</option>
                </select>
                <div class="invalid-feedback">To pole jest wymagane.</div>
            </div>

            <div class="form-group mt-3">
                <label for="techConditionSelect">Stan techniczny:</label>
                <select id="techConditionSelect" class="form-select" required>
                    <option value="">Wybierz...</option>
                    <option value="Zgodny">Zgodny</option>
                    <option value="Niezgodny">Niezgodny</option>
                </select>
                <div class="invalid-feedback">To pole jest wymagane.</div>
            </div>

            <div class="dialog-buttons mt-4">
                <button id="submitCalibrationBtn" class="btn btn-primary">Zatwierdź</button>
                <button id="cancelCalibrationBtn" class="btn btn-secondary">Anuluj</button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    const submitBtn = dialog.querySelector('#submitCalibrationBtn');
    const cancelBtn = dialog.querySelector('#cancelCalibrationBtn');

    submitBtn.addEventListener('click', async () => {
        const measuredInputs = dialog.querySelectorAll('#measuredValuesContainer input[type="number"]');
        const measuredValues = [];
        let allValuesValid = true;

        measuredInputs.forEach(input => {
            const name = input.dataset.name;
            const measuredValue = parseFloat(input.value);
            const standardValue = parseFloat(input.dataset.standard);
            const tolMinus = parseFloat(input.dataset.tolMinus);
            const tolPlus = parseFloat(input.dataset.tolPlus);
            const minValue = parseFloat(input.dataset.min);
            const maxValue = parseFloat(input.dataset.max);
            const unit = input.dataset.unit;
            const feedbackDiv = input.nextElementSibling;

            input.classList.remove('is-invalid', 'is-valid');

            if (isNaN(measuredValue)) {
                feedbackDiv.textContent = 'To pole jest wymagane.';
                input.classList.add('is-invalid');
                allValuesValid = false;
                return;
            } else if (measuredValue < minValue || measuredValue > maxValue) {
                feedbackDiv.textContent = `Wartość ${measuredValue.toFixed(3)} ${unit} jest poza zakresem (${minValue.toFixed(3)} - ${maxValue.toFixed(3)}).`;
                input.classList.add('is-invalid');
                allValuesValid = false;
            } else {
                feedbackDiv.textContent = '';
                input.classList.add('is-valid');
            }

            measuredValues.push({
                name: name,
                measured_value: measuredValue,
                standard_value: standardValue,
                tol_minus: tolMinus,
                tol_plus: tolPlus,
                min_value: minValue,
                max_value: maxValue,
                unit: unit,
                is_within_tolerance: (measuredValue >= minValue && measuredValue <= maxValue)
            });
        });

        const descriptiveCharacteristicSelect = dialog.querySelector('#descriptiveCharacteristicSelect');
        const descriptiveCharacteristicResult = descriptiveCharacteristicSelect.value;
        const techConditionSelect = dialog.querySelector('#techConditionSelect');
        const techConditionResult = techConditionSelect.value;

        descriptiveCharacteristicSelect.classList.remove('is-invalid', 'is-valid');
        techConditionSelect.classList.remove('is-invalid', 'is-valid');

        if (!descriptiveCharacteristicResult) {
            descriptiveCharacteristicSelect.classList.add('is-invalid');
            allValuesValid = false;
        } else {
            descriptiveCharacteristicSelect.classList.add('is-valid');
        }

        if (!techConditionResult) {
            techConditionSelect.classList.add('is-invalid');
            allValuesValid = false;
        } else {
            techConditionSelect.classList.add('is-valid');
        }

        if (!allValuesValid) {
            alert("Proszę poprawić błędy w formularzu.");
            return;
        }

        const now = new Date();
        const calibrationDate = now.toISOString().split('T')[0];

        const nextCalibrationDateObj = new Date(now);
        nextCalibrationDateObj.setMonth(nextCalibrationDateObj.getMonth() + tool.interval);
        const nextCalibrationDate = nextCalibrationDateObj.toISOString().split('T')[0];

        const calibratedBy = "ZalogowanyUzytkownik"; // Zastąp to dynamiczną wartością
        console.log("Calibrated By (JS) before sending:", calibratedBy);

        await submitCalibration(
            tool.tool_id,
            calibrationDate,
            nextCalibrationDate,
            calibratedBy,
            measuredValues,
            descriptiveCharacteristicResult,
            techConditionResult
        );
        dialog.remove();
    });

    cancelBtn.addEventListener('click', () => {
        dialog.remove();
    });
}

async function submitCalibration(
    tool_id,
    calibration_date,
    next_calibration_date,
    calibrated_by_nickname,
    measuredValues,
    descriptiveCharacteristicResult,
    techConditionResult
) {
    try {
        const calibrationResultData = {
            tool_id: tool_id,
            calibration_date: calibration_date,
            next_calibration_date: next_calibration_date,
            calibrated_by_nickname: calibrated_by_nickname,
            descriptiveCharacteristicResult: descriptiveCharacteristicResult,
            techConditionResult: techConditionResult,
            measuredValues: measuredValues
        };

        const response = await fetch('/submit-calibration/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(calibrationResultData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Błąd serwera: ${response.status} - ${errorData.error || 'Nieznany błąd'}`);
        }

        const result = await response.json();
        alert(result.message || 'Kalibracja zapisana pomyślnie!');

        // Po pomyślnej kalibracji, aktualizujemy również additional_info w Tool
        // Wysłanie PUT do endpointu /tools/<tool_id>/, aby zaktualizować calibration_date i additional_info

        // Tworzymy nowy string additional_info na podstawie wyników kalibracji
        const updatedAdditionalInfo = `Charakterystyka opisowa: ${descriptiveCharacteristicResult}\nStan techniczny (opisowy): ${techConditionResult}`;

        await updateTool(tool_id, {
            calibration_date: calibration_date,
            additional_info: updatedAdditionalInfo // Aktualizujemy additional_info
        });

        fetchTools();
    } catch (error) {
        console.error('Błąd podczas zapisywania kalibracji:', error);
        alert('Wystąpił błąd podczas zapisywania kalibracji: ' + error.message);
    }
}

// Inicjalizacja
fetchTools();