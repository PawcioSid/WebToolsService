
// Dynamiczne dostosowanie wysokości kontenera, gdy zmieni się jego zawartość
const observer = new MutationObserver(() => {
    const formContainer = document.getElementById("formContainerLocation");
    const main = document.querySelector('main');

    if (formContainer && main) {
        const extraHeight = formContainer.offsetHeight + 100;
        main.style.minHeight = `${Math.max(extraHeight, 1000)}px`; // min. 1000px
    }
});

observer.observe(document.getElementById("formContainerLocation"), {
    childList: true,
    subtree: true,
});

document.addEventListener("DOMContentLoaded", function () {
    const formContainer = document.getElementById("formContainerLocation");

    const formHTML = `
    <form class="needs-validation" novalidate>
        <div class="row g-3">
            <div class="col-sm-6">
                <label for="city" class="form-label">Miejscowość</label>
                <input type="text" class="form-control" id="city" required>
                <div class="invalid-feedback">Valid city name is required.</div>
            </div>

            <div class="col-sm-6">
                <label for="country" class="form-label">Kraj</label>
                <input type="text" class="form-control" id="country" required>
                <div class="invalid-feedback">Valid country name is required.</div>
            </div>

            <div class="col-12 d-flex align-items-end">
                <div class="me-2 flex-grow-1">
                    <label for="postalCode" class="form-label">Kod pocztowy</label>
                    <input type="text" class="form-control" id="postalCode" required>
                    <div class="invalid-feedback">Valid postal code is required.</div>
                </div>
                <div class="flex-grow-1">
                    <label for="department" class="form-label">Wydział</label>
                    <input type="text" class="form-control" id="department" required>
                    <div class="invalid-feedback">Valid department name is required.</div>
                </div>
            </div>

            <div class="col-12 d-flex align-items-end">
                <div class="flex-grow-1 me-2">
                    <label for="locationName" class="form-label">Nazwa lokalizacji</label>
                    <div class="input-group has-validation">
                        <span class="input-group-text">@</span>
                        <input type="text" class="form-control" id="locationName" required>
                        <div class="invalid-feedback">Your location name is required.</div>
                    </div>
                </div>
                <button class="btn" type="submit" style="background-color: #fdd700; color: black; border: none; height: 38px; align-self: flex-end;">Dodaj lokalizację</button>
            </div>
        </div>
    </form>
    `;

    formContainerLocation.innerHTML = formHTML;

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
            city: document.getElementById("city").value,
            country: document.getElementById("country").value,
            postal_code: document.getElementById("postalCode").value,
            department: document.getElementById("department").value,
            location_name: document.getElementById("locationName").value,
        };

        try {
            const response = await fetch('/submit-location/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Lokalizacja została dodana pomyślnie.");
                form.reset();
                form.classList.remove("was-validated");
            } else {
                alert('Błąd: ' + (result.error || 'Wystąpił nieznany błąd'));
            }
        } catch (error) {
            console.error('Błąd:', error);
            alert("Wystąpił błąd podczas dodawania lokalizacji.");
        }
    });
});
