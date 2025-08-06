
// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById("formContainerWorker");
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById("formContainerWorker"), {
    childList: true,
    subtree: true,
});

document.addEventListener("DOMContentLoaded", function () {
    const formContainer = document.getElementById("formContainerWorker");

    const formHTML = `
    <form class="needs-validation" novalidate>
        <div class="row g-3">
            <div class="col-sm-6">
                <label for="firstName" class="form-label">Imię</label>
                <input type="text" class="form-control" id="firstName" required>
                <div class="invalid-feedback">Valid first name is required.</div>
            </div>

            <div class="col-sm-6">
                <label for="lastName" class="form-label">Nazwisko</label>
                <input type="text" class="form-control" id="lastName" required>
                <div class="invalid-feedback">Valid last name is required.</div>
            </div>

            <div class="col-12">
                <label for="username" class="form-label">Nazwa pracownika</label>
                <div class="input-group has-validation">
                    <span class="input-group-text">@</span>
                    <input type="text" class="form-control" id="username" required>
                    <div class="invalid-feedback">Your username is required.</div>
                </div>
            </div>

            <div class="col-12">
                <label for="email" class="form-label">Email <span class="text-body-secondary">(Opcjonalnie)</span></label>
                <input type="email" class="form-control" id="email">
                <div class="invalid-feedback">Please enter a valid email address.</div>
            </div>

            <div class="col-md-5">
                <label for="position" class="form-label">Stanowisko</label>
                <select class="form-select" id="position" required>
                    <option value="">Wybierz...</option>
                    <option>Laborant</option>
                    <option>Kontroler jakości</option>
                    <option>Konstruktor</option>
                    <option>Technolog</option>
                    <option>Operator wtryskarki</option>
                    <option>Operator wytłaczarki</option>
                </select>
                <div class="invalid-feedback">Please select a valid position.</div>
            </div>

            <div class="col-md-4">
                <label for="location" class="form-label">Lokalizacja</label>
                <select class="form-select" id="location" required>
                    <option value="">Wybierz...</option>
                    <option>Białystok</option>
                    <option>Kleosin</option>
                    <option>Ignatki</option>
                </select>
                <div class="invalid-feedback">Please provide a valid location.</div>
            </div>

            <div class="col-md-3 d-flex align-items-end">
                <button class="btn w-100" type="submit" style="background-color: #fdd700; color: black; border: none; height: 38px;">Dodaj pracownika</button>
            </div>
        </div>
    </form>
    `;

    formContainer.innerHTML = formHTML;

    const form = document.querySelector(".needs-validation");
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add("was-validated");
            return;
        }

        // Prepare form data
        const data = {
            name: document.getElementById("firstName").value,
            surname: document.getElementById("lastName").value,
            nickname: document.getElementById("username").value,
            email: document.getElementById("email").value,
            workers_position: document.getElementById("position").value, // Changed here
            location: document.getElementById("location").value,
        };

        try {
            const response = await fetch('/submit/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Pracownik został dodany pomyślnie.");
                form.reset();
                form.classList.remove("was-validated");
            } else {
                alert('Błąd: ' + (result.error || 'Wystąpił nieznany błąd'));
            }
        } catch (error) {
            console.error('Błąd:', error);
            alert("Wystąpił błąd podczas dodawania pracownika.");
        }
    });
});
