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