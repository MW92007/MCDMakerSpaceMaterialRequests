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

    PLA_Filament: { images: ["images/material_type_images/pla-filament.png"] },
    PETG_Filament: { images: ["images/material_type_images/petg-filament.png"] },
    Resin: { images: ["images/material_type_images/resin.png"] },
    Plywood_Sheet: { images: ["images/material_type_images/plywood-sheet.png"] },
    Acrylic_Sheet: { images: ["images/material_type_images/acrylic-sheet.png"] },
    Adhesive_Vinyl: { images: ["images/material_type_images/adhesive-vinyl.png"] },
    Fasteners: { images: ["images/material_type_images/fasteners.png"] },
    Wood_Glue: { images: ["images/material_type_images/wood-glue.png"] }

}

document.addEventListener("DOMContentLoaded", function () {
    const materialTypeSelect = document.getElementById("material-type");
    const materialImage = document.getElementById("material-request-search-image");
    const materialImageIndexNumber = document.getElementById("material-imageindex-number");
    const leftButton = document.getElementById("material-image-left");
    const rightButton = document.getElementById("material-image-right");

    const materialTypes = Object.keys(materialImages);

    function showMaterial(materialType) {
        const material = materialImages[materialType];

        if (!material) {
            return;
        }

        materialTypeSelect.value = materialType;
        materialImage.src = material.images[0];
        materialImageIndexNumber.textContent = `${materialType} [${materialTypes.indexOf(materialType) + 1}/${materialTypes.length}]`;
    }

    function changeMaterial(direction) {
        const currentIndex = materialTypes.indexOf(materialTypeSelect.value);

        const nextIndex = currentIndex === -1 ? (direction === 1 ? 0 : materialTypes.length - 1)
            : (currentIndex + direction + materialTypes.length)
            % materialTypes.length;

        showMaterial(materialTypes[nextIndex]);
    }

    leftButton.addEventListener("click", function(event) {
        event.preventDefault();
        changeMaterial(-1);
    });

    rightButton.addEventListener("click", function(event) {
        event.preventDefault();
        changeMaterial(1);
    });

    materialTypeSelect.addEventListener("change", function() {
        showMaterial(materialTypeSelect.value);
    });

});