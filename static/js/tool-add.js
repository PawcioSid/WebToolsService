// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById("formContainerTool");
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById("formContainerTool"), {
    childList: true,
    subtree: true,
});

document.addEventListener("DOMContentLoaded", function () {
    const formContainer = document.getElementById("formContainerTool");

    const formHTML = `
        <form class="needs-validation" novalidate>
            <div class="row">
                <div class="col-md-4 d-flex flex-column align-items-center mb-3">
                    <img id="toolImage" src="/static/images/pogladowe.png" alt="Obrazek przyrządu" style="max-width: 100%; max-height: 300px; border: 2px solid #000; padding: 4px;">

                    <div class="mt-3 w-100">
                        <div class="mb-2">
                            <label for="status" class="form-label">Status</label>
                            <select id="status" class="form-select" required>
                                <option value="">Wybierz...</option>
                                <option value="W użyciu">W użyciu</option>
                                <option value="Wycofany">Wycofany</option>
                            </select>
                        </div>
                        <div class="mb-2">
                            <label for="calibrationDate" class="form-label">Data kalibracji</label>
                            <input type="date" class="form-control" id="calibrationDate" required>
                        </div>
                    </div>
                </div>

                <div class="col-md-8">
                    <div class="row g-2">
                        <div class="col-md-6">
                            <label for="toolId" class="form-label">Id przyrządu</label>
                            <input type="text" class="form-control" id="toolId" required>
                        </div>
                        <div class="col-md-6">
                            <label for="serialNumber" class="form-label">Numer seryjny</label>
                            <input type="text" class="form-control" id="serialNumber" required>
                        </div>

                        <div class="col-md-6">
                            <label for="toolType" class="form-label">Rodzaj przyrządu</label>
                            <select id="toolType" class="form-select" required>
                                <option value="">Wybierz...</option>
                                <option value="suwmiarka">Suwmiarka</option>
                                <option value="mikrometr">Mikrometr</option>
                                <option value="mackipomiarowe">Macki pomiarowe</option>
                                <option value="czujnikzegarowy">Czujnik zegarowy</option>
                                <option value="katownik">Kątownik</option>
                                <option value="katomierz">Kątomierz</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label for="instructionType" class="form-label">Instrukcja</label>
                            <select id="instructionType" class="form-select" required></select>
                        </div>

                        <div class="col-md-6">
                            <label for="manufacturer" class="form-label">Producent</label>
                            <input type="text" class="form-control" id="manufacturer" required>
                        </div>
                        <div class="col-md-6">
                            <label for="model" class="form-label">Model</label>
                            <input type="text" class="form-control" id="model" required>
                        </div>

                        <div class="col-md-4">
                            <label for="location" class="form-label">Lokalizacja</label>
                            <select id="location" class="form-select" required></select>
                        </div>
                        <div class="col-md-4">
                            <label for="user" class="form-label">Użytkownik</label>
                            <select id="user" class="form-select" required></select>
                        </div>
                        <div class="col-md-4">
                            <label for="enteredBy" class="form-label">Wprowadził</label>
                            <select id="enteredBy" class="form-select" required></select>
                        </div>

                        <div class="col-12">
                            <div class="row">
                                <div class="col-md-12">
                                    <label for="extraInfo" class="form-label">Informacje dodatkowe</label>
                                    <textarea class="form-control" id="extraInfo" rows="1"></textarea>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-3">
                            <label for="techCondition" class="form-label">Stan techniczny</label>
                            <select id="techCondition" class="form-select" required>
                                <option value="">Wybierz...</option>
                                <option value="Dobry">Dobry</option>
                                <option value="Niedostateczny">Niedostateczny</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label for="interval" class="form-label">Czasookres</label>
                            <select id="interval" class="form-select" required>
                                <option value="">Wybierz...</option>
                                <option value="3">3 miesiące</option>
                                <option value="6">6 miesięcy</option>
                                <option value="12">12 miesięcy</option>
                            </select>
                        </div>
                        <div class="col-md-6 d-flex align-items-end mt-2">
                            <button class="btn w-100" type="submit" style="background-color: #fdd700; color: black; border: none; height: 38px;">Dodaj narzędzie</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row mt-3">
                <div class="col-12">
                    <h5>Charakterystyki Metrologiczne:</h5>
                    <ul id="metrologyCharacteristicsList">
                        </ul>
                </div>
            </div>

            <div class="row mt-2">
                <div class="col-12">
                    <h5>Dodatkowe Informacje:</h5>
                    <p id="descriptiveCharacteristic"></p>
                    <p id="complianceStatus"></p>
                </div>
            </div>
        </form>
        `;

    formContainer.innerHTML = formHTML;

    const imageMap = {
        suwmiarka: "suwmiarka.png",
        mikrometr: "mikrometr.png",
        mackipomiarowe: "mackipomiarowe.png",
        czujnikzegarowy: "czujnikzegarowy.png",
        katownik: "katownik.png",
        katomierz: "katomierz.png"
    };

    const toolTypeSelect = document.getElementById("toolType");
    const toolImage = document.getElementById("toolImage");
    const instructionTypeSelect = document.getElementById("instructionType");
    const metrologyCharacteristicsList = document.getElementById("metrologyCharacteristicsList");
    const descriptiveCharacteristicElement = document.getElementById("descriptiveCharacteristic");
    const complianceStatusElement = document.getElementById("complianceStatus");

    // Zmienna do przechowywania pełnych danych charakterystyk metrologicznych
    let currentMetrologyCharacteristics = [];

    toolTypeSelect.addEventListener("change", () => {
        const selected = toolTypeSelect.value;
        toolImage.src = imageMap[selected]
            ? `/static/images/${imageMap[selected]}`
            : `/static/images/pogladowe.png`;
    });

    async function populateSelect(endpoint, selectId) {
        try {
            const response = await fetch(endpoint);
            const data = await response.json();
            const select = document.getElementById(selectId);
            select.innerHTML = '<option value="">Wybierz...</option>';
            data.forEach(item => {
                const option = document.createElement('option');
                let valueProperty;
                let textProperty;

                if (selectId === 'location') {
                    valueProperty = item.location_name;
                    textProperty = item.location_name;
                } else if (selectId === 'user' || selectId === 'enteredBy') {
                    valueProperty = item.nickname;
                    textProperty = item.nickname;
                } else if (selectId === 'instructionType') {
                    valueProperty = item.id; // Używamy ID instrukcji jako wartości
                    textProperty = item.instruction_name;
                } else {
                    valueProperty = Object.values(item)[0];
                    textProperty = Object.values(item)[0];
                }

                option.value = valueProperty;
                option.textContent = textProperty;
                select.appendChild(option);
            });
        } catch (error) {
            console.error(`Błąd podczas pobierania danych z ${endpoint}:`, error);
        }
    }

    async function fetchMetrologyCharacteristics(instructionId) {
        if (!instructionId) {
            metrologyCharacteristicsList.innerHTML = '';
            descriptiveCharacteristicElement.textContent = '';
            complianceStatusElement.textContent = '';
            currentMetrologyCharacteristics = []; // Wyczyść dane
            return;
        }
        try {
            const response = await fetch(`/instructions/${instructionId}/characteristics/`);
            const data = await response.json();
            metrologyCharacteristicsList.innerHTML = ''; // Wyczyść poprzednie charakterystyki
            currentMetrologyCharacteristics = []; // Wyczyść listę przed dodaniem nowych

            if (data && data.metrology && data.metrology.length > 0) {
                data.metrology.forEach(char => {
                    const listItem = document.createElement('li');
                    // Zmieniona linia: usunięcie informacji o zakresie z wyświetlanego tekstu
                    listItem.textContent = `${char.name}: ${char.standard_value} ${char.unit} (±${char.tol_plus}/${char.tol_minus})`;
                    metrologyCharacteristicsList.appendChild(listItem);
                    // Zapisz pełny obiekt charakterystyki
                    currentMetrologyCharacteristics.push(char);
                });
            } else {
                const listItem = document.createElement('li');
                listItem.textContent = 'Brak charakterystyk metrologicznych dla wybranej instrukcji.';
                metrologyCharacteristicsList.appendChild(listItem);
            }

            descriptiveCharacteristicElement.textContent = `Charakterystyka opisowa: ${data.descriptive_characteristic || 'brak'}`;
            complianceStatusElement.textContent = `Stan techniczny: ${data.compliance_status || 'brak'}`;

        } catch (error) {
            console.error("Błąd podczas pobierania charakterystyk:", error);
            metrologyCharacteristicsList.innerHTML = '<li class="text-danger">Błąd podczas pobierania charakterystyk.</li>';
            descriptiveCharacteristicElement.textContent = '';
            complianceStatusElement.textContent = '';
            currentMetrologyCharacteristics = []; // Wyczyść dane w przypadku błędu
        }
    }

    // Dynamiczne dane do dropdownów
    populateSelect('/instructions/', 'instructionType');
    populateSelect('/location/', 'location');
    populateSelect('/workers/', 'user');
    populateSelect('/users/', 'enteredBy');

    // Nasłuchiwanie na zmianę w select z instrukcjami
    instructionTypeSelect.addEventListener("change", () => {
        const selectedInstructionId = instructionTypeSelect.value;
        fetchMetrologyCharacteristics(selectedInstructionId);
    });

    const form = document.querySelector(".needs-validation");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add("was-validated");
            return;
        }

        const data = {
            tool_id: document.getElementById("toolId").value,
            serial_number: document.getElementById("serialNumber").value,
            tool_type: document.getElementById("toolType").value,
            // Wysyłamy instruction_name (tekst), bo tak jest zdefiniowany ForeignKey w Tool
            instruction_name: document.getElementById("instructionType").options[document.getElementById("instructionType").selectedIndex].textContent,
            manufacturer: document.getElementById("manufacturer").value,
            model: document.getElementById("model").value,
            location_name: document.getElementById("location").value,
            user_nickname: document.getElementById("user").value,
            entered_by_nickname: document.getElementById("enteredBy").value,
            extra_info: document.getElementById("extraInfo").value,
            interval: document.getElementById("interval").value,
            status: document.getElementById("status").value,
            tech_condition: document.getElementById("techCondition").value,
            calibration_date: document.getElementById("calibrationDate").value,
            // Przesyłamy pełne obiekty charakterystyk metrologicznych

            metrologyCharacteristicsList: currentMetrologyCharacteristics,
            // Należy sprawdzić, czy te pola mają prawidłową zawartość tekstową,
            // a nie tylko domyślne "Charakterystyka opisowa: "
            descriptiveCharacteristic: descriptiveCharacteristicElement.textContent.replace('Charakterystyka opisowa: ', ''),
            complianceStatus: complianceStatusElement.textContent.replace('Stan techniczny: ', '')
        };

        try {
            const response = await fetch('/submit-tool/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Narzędzie zostało dodane pomyślnie.");
                form.reset();
                form.classList.remove("was-validated");
                toolImage.src = "/static/images/pogladowe.png";
                metrologyCharacteristicsList.innerHTML = '';
                descriptiveCharacteristicElement.textContent = '';
                complianceStatusElement.textContent = '';
                currentMetrologyCharacteristics = []; // Wyczyść po pomyślnym dodaniu
            } else {
                alert('Błąd: ' + (result.error || 'Wystąpił nieznany błąd'));
            }
        } catch (error) {
            console.error('Błąd:', error);
            alert("Wystąpił błąd podczas dodawania narzędzia.");
        }
    });
});