const materials = {
    PLA: "Spools",
    PETG: "Spools",
    Resin: "Bottles",
    PlywoodSheet: "Sheets",
    AcrylicSheet: "Sheets",
    AdhesiveVinyl: "Rolls",
    Fasteners: "Boxes",
    WoodGlue: "Bottles"
};

const requestCounts = {
    "PLA Filament": 120,
    "PETG Filament": 65,
    "Resin": 42,
    "Plywood Sheet": 80,
    "Acrylic Sheet": 35,
    "Adhesive Vinyl": 25,
    "Fasteners": 15,
    "Wood Glue": 10
};

renderMostRequested(requestCounts);

function updateInventoryDifferences() {
    Object.entries(materials).forEach(([material, unit]) => {
        const startElement = document.getElementById(`analytics-${material}-start`);
        const currentElement = document.getElementById(`analytics-${material}-current`);
        const differenceElement = document.getElementById(`analytics-${material}-difference`);

        const start = parseFloat(startElement.textContent);
        const current = parseFloat(currentElement.textContent);
        const difference = current - start;

        if (difference > 0) {
            differenceElement.textContent = `+${difference} ${unit}`;
            differenceElement.style.backgroundColor = "#BDE7BD";
        } else {
            differenceElement.textContent = `${difference} ${unit}`;
            differenceElement.style.backgroundColor = "#FF6962";
        }
    });
}
updateInventoryDifferences();

function renderMostRequested(counts) {
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    top.forEach(([name, count], i) => {
        const li = document.getElementById(`most-requested-list-item-${i + 1}`);
        if (li) {
            li.innerHTML = `<span>${i + 1}. ${name}</span> | <span>${count} requests</span>`;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => renderMostRequested(requestCounts));