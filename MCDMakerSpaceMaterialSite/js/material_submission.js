let request_id = null;
let student_id = "00000000000000000000"; // Default student ID for testing
let term_id = null;
let submitted_at = null;
let purpose = "";
let course_code = null; 
let previous_request_id = null;

const form = document.getElementById('material-request-form');

const quantity_element = document.getElementById('quantity');
const materialType = document.getElementById('material-type');
const materialRules = {

    PLA_Filament: {
        unit: "spools",
        min: 1,
        step: 1
    },
    PETG_Filament: {
        unit: "spools",
        min: 1,
        step: 1
    },
    Resin: {
        unit: "milliliters",
        min: 500,
        step: 500
    },
    Plywood_Sheet: {
        unit: "sheets",
        min: 1,
        step: 1
    },
    Acrylic_Sheet: {
        unit: "sheets",
        min: 1,
        step: 1
    },
    Adhesive_Vinyl: {
        unit: "rolls",
        min: 1,
        step: 1
    },
    Fasteners: {
        unit: "assorted boxes",
        min: 1,
        step: 1
    },
    Wood_Glue: {
        unit: "bottles",
        min: 1,
        step: 1
    }
};

materialType.addEventListener('change', function() {
    const selectedMaterial = materialRules[materialType.value];
    
    if (selectedMaterial) {
        document.getElementById('quantity').value = selectedMaterial.min;
        quantity_element.disabled = false;
        quantity_element.min = selectedMaterial.min;
        quantity_element.step = selectedMaterial.step;
    } else {
        quantity_element.disabled = true;
        quantity_element.value = "Select material type...";
        
    }
});


form.addEventListener('submit', function(event) {
    event.preventDefault();
    
    const term = form.querySelector('select').value;
    const courseCode = form.querySelector('input[name="course-code"]').value;
    const material_name = form.querySelector('select[name="material-type"]').value;
    const unit_of_measure = materialRules[material_name]?.unit || "";
    const qty_requested = form.querySelector('input[name="quantity"]').value;
    const date = form.querySelector('input[name="date"]').value;
    const purpose = form.querySelector('input[name="purpose"]').value;

    console.log('Form submitted with the following data:');
    console.log({ term, courseCode, material_name, unit_of_measure, qty_requested, date, purpose });

    //added to connect to backend using flask
    fetch("http://127.0.0.1:5000/requests", {
        method: "POST",
        
        headers: {
            "Content-Type": "application/jason"
        },
        
        body: JSON.stringify({
            student_id: student_id,
            term: term,
            purpose: purpose,
            course_code: courseCode,
            material_name: material_name,
            unit_of_measure: unit_of_measure,
            qty_requested: qty_requested,
            date_needed: date
        })
    })

    //returns a response to show request was created
    .then(response => response.json())

    //stores the response under data for testing
    .then(data => {
        console.log("Request successfully saved:", data);
    })

    //logs any errors that occur if website and flask can't connect
    .catch(error => {
        console.error("Error submitting request:", error);
    });
});
