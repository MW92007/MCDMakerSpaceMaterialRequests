const notificationRequiredLogin = document.getElementById("notification-required-login");
const notificationRequiredMaterialType = document.getElementById("notification-required-material-type");
const notificationRequiredCourseCode = document.getElementById("notification-required-course-code");
const notificationRequiredTerm = document.getElementById("notification-required-term");
const notificationRequiredQuantity = document.getElementById("notification-required-quantity");
const notificationRequiredReason = document.getElementById("notification-required-reason");

const materialImageLeft = document.getElementById("material-image-left");
const materialImageRight = document.getElementById("material-image-right");

const materialRequestMaterialType = document.getElementById('material-type');
const materialImages = {
    "PLA filament": { images: ["images/material_type_images/pla-filament.png"] },
    "PETG filament": { images: ["images/material_type_images/petg-filament.png"] },
    "Resin": { images: ["images/material_type_images/resin.png"] },
    "Plywood sheet": { images: ["images/material_type_images/plywood-sheet.png"] },
    "Acrylic sheet": { images: ["images/material_type_images/acrylic-sheet.png"] },
    "Adhesive vinyl": { images: ["images/material_type_images/adhesive-vinyl.png"] },
    "Fasteners": { images: ["images/material_type_images/fasteners.png"] },
    "Wood glue": { images: ["images/material_type_images/wood-glue.png"] }
};

const missingIcon = "bi-patch-exclamation-fill";
const fulfilledIcon = "bi-patch-check-fill";

const notificationForm = document.getElementById("material-request-form");

const notificationFields = [
    { name: "term", note: document.getElementById("notification-required-term") },
    { name: "course-code", note: document.getElementById("notification-required-course-code") },
    { name: "material-type", note: document.getElementById("notification-required-material-type") },
    { name: "quantity", note: document.getElementById("notification-required-quantity") },
    { name: "purpose", note: document.getElementById("notification-required-reason") }
];

function setNotificationIcon(note, filled) {
    const icon = note.querySelector("i");
    icon.classList.remove(missingIcon, fulfilledIcon);
    icon.classList.add(filled ? fulfilledIcon : missingIcon);
    icon.classList.toggle("done", filled);
}

function updateNotifications() {
    notificationFields.forEach(function (field) {
        const input = notificationForm.elements[field.name];
        const filled = input && input.value.trim() !== "";
        setNotificationIcon(field.note, filled);
    });
}

notificationForm.addEventListener("input", updateNotifications);
notificationForm.addEventListener("change", updateNotifications);
updateNotifications();

document.addEventListener("DOMContentLoaded", function () {
    const materialTypeSelect = document.getElementById("material-type");
    const materialImage = document.getElementById("material-request-search-image");
    const materialImageIndexNumber = document.getElementById("material-imageindex-number");
    const leftButton = document.getElementById("material-image-left");
    const rightButton = document.getElementById("material-image-right");

    const materialTypes = Object.keys(materialImages);

    function showMaterial(materialType) {
        const material = materialImages[materialType];
        if (!material) return;

        materialTypeSelect.value = materialType;
        materialImage.src = material.images[0];

        const displayName = materialTypeSelect.selectedOptions[0].textContent;
        materialImageIndexNumber.textContent =
            `${displayName} [${materialTypes.indexOf(materialType) + 1}/${materialTypes.length}]`;
    }

    function changeMaterial(direction) {
        const currentIndex = materialTypes.indexOf(materialTypeSelect.value);

        const nextIndex = currentIndex === -1 ? (direction === 1 ? 0 : materialTypes.length - 1)
            : (currentIndex + direction + materialTypes.length)
            % materialTypes.length;

        showMaterial(materialTypes[nextIndex]);
    }

    leftButton.addEventListener("click", function (event) {
        event.preventDefault();
        changeMaterial(-1);
    });

    rightButton.addEventListener("click", function (event) {
        event.preventDefault();
        changeMaterial(1);
    });

    materialTypeSelect.addEventListener("change", function () {
        showMaterial(materialTypeSelect.value);
    });

    const initial = materialImages[materialTypeSelect.value] ? materialTypeSelect.value : materialTypes[0];

    showMaterial(initial);
    updateNotifications();
});