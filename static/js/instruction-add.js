
// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById("formContainerInstruction");
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById("formContainerInstruction"), {
    childList: true,
    subtree: true,

});

document.addEventListener("DOMContentLoaded", function () {
    const formContainer = document.getElementById("formContainerInstruction");

    const formHTML = `
    <form class="needs-validation" novalidate>
        <div class="row g-3">
            <div class="col-sm-6">
                <label for="instructionName" class="form-label">Nazwa instrukcji</label>
                <input type="text" class="form-control" id="instructionName" required>
                <div class="invalid-feedback">Wprowadź nazwę instrukcji.</div>
            </div>

            <div class="col-sm-6">
                <label for="author" class="form-label">Autor</label>
                <input type="text" class="form-control" id="author" required>
                <div class="invalid-feedback">Wprowadź autora instrukcji.</div>
            </div>

            <div class="col-12 d-flex align-items-end">
                <div class="me-2 flex-grow-1">
                    <label for="editionNumber" class="form-label">Numer wydania</label>
                    <input type="text" class="form-control" id="editionNumber" required>
                    <div class="invalid-feedback">Wprowadź numer wydania.</div>
                </div>
                <div class="me-2 flex-grow-1">
                    <label for="requirements" class="form-label">Wymagania</label>
                    <textarea class="form-control" id="requirements" rows="1" required></textarea>
                    <div class="invalid-feedback">Wprowadź wymagania.</div>
                </div>
                <div class="flex-grow-1">
                    <label for="dateAdded" class="form-label">Data dodania</label>
                    <input type="date" class="form-control" id="dateAdded" required>
                    <div class="invalid-feedback">Wprowadź datę dodania.</div>
                </div>
            </div>

            <div class="col-12">
                <label for="editor" class="form-label">Przebieg czynności kontrolnych oraz wymagania warunkujące legalizację</label>
                <textarea id="editor"></textarea>
            </div>

            <div class="col-12 d-flex align-items-end mt-3">
                <div class="me-2 flex-grow-1">
                    <label for="descriptiveCharacteristic" class="form-label">Charakterystyka opisowa</label>
                    <input type="text" class="form-control" id="descriptiveCharacteristic" required>
                    <div class="invalid-feedback">Wprowadź charakterystykę opisową.</div>
                </div>
                <div class="flex-grow-1">
                    <label for="complianceStatus" class="form-label">Stan techniczny</label>
                    <input type="text" class="form-control" id="complianceStatus" required>
                    <div class="invalid-feedback">Wprowadź stan techniczny.</div>
                </div>
            </div>

            <div class="col-12 mt-4">
                <label class="form-label">Charakterystyka metrologiczna</label>
                <div id="metrologyContainer"></div>
                <button type="button" id="addMetrologyBtn" class="btn mt-2" style="color: white; border: 1px solid white;">Dodaj kolejną</button>
            </div>

            <div class="col-12 d-flex justify-content-end">
                <button class="btn" type="submit" style="background-color: #fdd700; color: black; border: none; height: 38px;">Dodaj instrukcję</button>
            </div>
        </div>
    </form>
    `;

    formContainer.innerHTML = formHTML;

    // Summernote
    $('#editor').summernote({
        tabsize: 2,
        height: 300,
        lang: 'pl-PL',
        toolbar: [
            ['font', ['bold', 'italic', 'underline', 'clear']],
            ['para', ['ul', 'ol']]
        ],
        callbacks: {
            onInit: function () {
                const placeholderHTML = `
                <div class="placeholder-list">
                    <p>Wpisz tutaj treść...</p>
                    <ol>
                        <li>Cel i zastosowanie</li>
                        <li>Niezbędne wyposażenie</li>
                        <li>Warunki środowiska pracy</li>
                        <li>Ocena wizualna stanu narzędzia</li>
                        <li>Wyznaczanie charakterystyk metrologicznych</li>
                        <li>Czynności kończące</li>
                    </ol>
                </div>
                `;
                $('#editor').summernote('code', placeholderHTML);
                $('.note-editable').css({
                    'background-color': 'white',
                    'color': 'black'
                });

                $('.note-editable').on('keyup', function () {
                    const currentContent = $('#editor').summernote('code').trim();
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = currentContent;
                    if (tempDiv.querySelector('.placeholder-list')) {
                        $('#editor').summernote('code', '');
                    }
                });
            }
        }
    });

    document.getElementById("dateAdded").valueAsDate = new Date();

    // --- Dynamiczne pola metrologiczne ---
    function createMetrologyRow() {
        return `
        <div class="row g-2 mb-2 metrology-row align-items-end">
            <div class="col">
                <input type="text" class="form-control" placeholder="Nazwa" required data-name="name">
            </div>
            <div class="col">
                <input type="text" class="form-control" placeholder="Wartość wzorcowa" required data-name="standard_value">
            </div>
            <div class="col">
                <input type="text" class="form-control" placeholder="Tol -" required data-name="tol_minus">
            </div>
            <div class="col">
                <input type="text" class="form-control" placeholder="Tol +" required data-name="tol_plus">
            </div>
            <div class="col">
                <select class="form-select" required data-name="unit">
                    <option value="">Jednostka</option>
                    <option value="mm">mm</option>
                    <option value="°">stopień</option>
                    <option value="um">um</option>
                    <option value="Nm">Nm</option>
                </select>
            </div>
            <div class="col-auto">
                <button type="button" class="btn btn-danger btn-sm remove-row">✕</button>
            </div>
        </div>
        `;
    }

    const metrologyContainer = document.getElementById("metrologyContainer");
    const addMetrologyBtn = document.getElementById("addMetrologyBtn");

    function addMetrologyRow() {
        metrologyContainer.insertAdjacentHTML("beforeend", createMetrologyRow());
    }

    addMetrologyBtn.addEventListener("click", addMetrologyRow);

    metrologyContainer.addEventListener("click", function (e) {
        if (e.target.classList.contains("remove-row")) {
            e.target.closest(".metrology-row").remove();
        }
    });

    addMetrologyRow(); // Pierwszy wiersz domyślnie

    // --- Obsługa wysyłki formularza ---
    const form = document.querySelector(".needs-validation");
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const editorContent = $('#editor').summernote('code').trim();
        if (!editorContent || $('<div>').html(editorContent).text().trim() === '') {
            alert("Uzupełnij pole opisu czynności kontrolnych.");
            return;
        }

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add("was-validated");
            return;
        }

        const data = {
            instruction_name: document.getElementById("instructionName").value,
            author: document.getElementById("author").value,
            edition_number: document.getElementById("editionNumber").value,
            date_added: document.getElementById("dateAdded").value,
            requirements: document.getElementById("requirements").value,
            procedure_description: editorContent,
            descriptive_characteristic: document.getElementById("descriptiveCharacteristic").value,
            compliance_status: document.getElementById("complianceStatus").value,
            metrology_characteristics: Array.from(document.querySelectorAll('.metrology-row')).map(row => {
                const fields = row.querySelectorAll('[data-name]');
                const obj = {};
                fields.forEach(input => {
                    obj[input.dataset.name] = input.value;
                });

                // Oblicz wartości min/max
                const standardValue = parseFloat(obj.standard_value);
                const tolMinus = parseFloat(obj.tol_minus);
                const tolPlus = parseFloat(obj.tol_plus);

                obj.min_value = (!isNaN(standardValue) && !isNaN(tolMinus)) ? (standardValue - tolMinus) : null;
                obj.max_value = (!isNaN(standardValue) && !isNaN(tolPlus)) ? (standardValue + tolPlus) : null;

                return obj;
            }),
        };

        try {
            const response = await fetch('/submit-instruction/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Instrukcja została dodana pomyślnie.");
                form.reset();
                $('#editor').summernote('reset');
                form.classList.remove("was-validated");
                metrologyContainer.innerHTML = "";
                addMetrologyRow();
                document.getElementById("dateAdded").valueAsDate = new Date();
            } else {
                alert('Błąd: ' + (result.error || 'Wystąpił nieznany błąd'));
            }
        } catch (error) {
            console.error('Błąd:', error);
            alert("Wystąpił błąd podczas dodawania instrukcji.");
        }
    });

    // Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
    const observer = new MutationObserver(() => {
        const formContainer = document.getElementById('formContainerInstruction');
        const main = document.querySelector('main');

        if (formContainer && main) {
            const extraHeight = formContainer.offsetHeight + 100;
            main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
        }
    });

    observer.observe(document.getElementById('formContainerInstruction'), {
        childList: true,
        subtree: true,
    });
});