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

//retrieve most requested materials from the database
async function loadMostRequested() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/analytics/most-requested",
            { credentials: "include" }
        );

        const materials = await response.json();

        console.log("Most requested materials:", materials);
        if (!response.ok) {
            throw new Error(materials.error || "Could not load analytics.");
        }

        const requestCounts = {};

        materials.forEach(material => {
            requestCounts[material.material_name] = material.total_requested;
        });

        renderMostRequested(requestCounts);

    } catch (error) {
        console.error("Error loading most requested materials:", error);
    }
}

loadMostRequested();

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

//retrieve current inventory quantities from the database
async function loadInventoryAnalytics() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/analytics/inventory",
            { credentials: "include" }
        );

        const inventory = await response.json();

        if (!response.ok) {
            throw new Error(inventory.error || "Could not load inventory.");
        }

        const materialIds = {
            "PLA filament": "PLA",
            "PETG filament": "PETG",
            "Resin": "Resin",
            "Plywood sheet": "PlywoodSheet",
            "Acrylic sheet": "AcrylicSheet",
            "Adhesive vinyl": "AdhesiveVinyl",
            "Wood glue": "WoodGlue"
        };

        inventory.forEach(item => {
            const materialId = materialIds[item.material_name];

            if (materialId) {
                const currentElement = document.getElementById(
                    `analytics-${materialId}-current`
                );

                if (currentElement) {
                    currentElement.textContent =
                        `${item.qty_on_hand} ${materials[materialId]}`;
                }
            }
        });

        updateInventoryDifferences();

    } catch (error) {
        console.error("Error loading inventory analytics:", error);
    }
}

loadInventoryAnalytics();

//retrieve request statistics from the database
async function loadRequestStatistics() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/analytics/request-statistics",
            { credentials: "include" }
        );

        const statistics = await response.json();

        if (!response.ok) {
            throw new Error(statistics.error || "Could not load request statistics.");
        }

        document.getElementById("requests-count").textContent = statistics.total_requests;
        document.getElementById("approved-count").textContent = statistics.approved_count;
        document.getElementById("denied-count").textContent = statistics.denied_count;

    } catch (error) {
        console.error("Error loading request statistics:", error);
    }
}

loadRequestStatistics();

function renderMostRequested(counts) {
    console.log("Rendering materials:", counts);
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    top.forEach(([name, count], i) => {
        const li = document.getElementById(`most-requested-list-item-${i + 1}`);
        if (li) {
            li.innerHTML = `<span>${i + 1}. ${name}</span> | <span>${count} requested</span>`;
        }
    });
}
