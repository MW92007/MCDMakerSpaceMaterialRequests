const dashboard_x = document.querySelectorAll('#dashboard-status-x.status-active');
const dashboard_check = document.querySelectorAll('#dashboard-status-check.status-active');
const dashboard_pending = document.querySelectorAll('#dashboard-status-pending.status-active');



const dashboard_table_body = document.getElementById('dashboard-table-body');

const dashboard_filter_search = document.querySelector('#dashboard-filters-search');
const dashboard_filter_clear = document.getElementById('dashboard-filters-clear');

const dashboard_filter_name = document.getElementById('dashboard-filters-name');
const dashboard_filter_term = document.getElementById('dashboard-filters-term');
const dashboard_filter_course_code = document.getElementById('dashboard-filters-course-code');
const dashboard_filter_type = document.getElementById('dashboard-filters-type');
const dashboard_filter_amount = document.getElementById('dashboard-filters-amount');
const dashboard_filter_status = document.getElementById('dashboard-filters-status');

const dashboard_filter_search_input = document.getElementById('dashboard-filters-search');
const dashboard_filter_search_icon = document.getElementById('dashboard-filters-search');
const dashboard_filter_name_input = document.getElementById('dashboard-filters-name-search');
const dashboard_filter_term_input = document.getElementById('dashboard-filters-term-search');
const dashboard_filter_course_code_input = document.getElementById('dashboard-filters-course-code-search');
const dashboard_filter_type_input = document.getElementById('dashboard-filters-type-search');
const dashboard_filter_amount_input = document.getElementById('dashboard-filters-amount-search');
const dashboard_filter_status_input = document.getElementById('dashboard-filters-status-search');

const dashboardFilters = [
    [dashboard_filter_name, dashboard_filter_name_input],
    [dashboard_filter_term, dashboard_filter_term_input],
    [dashboard_filter_course_code, dashboard_filter_course_code_input],
    [dashboard_filter_type, dashboard_filter_type_input],
    [dashboard_filter_amount, dashboard_filter_amount_input],
    [dashboard_filter_status, dashboard_filter_status_input]
];

dashboard_x.forEach(icon => {
    icon.style.color = 'red';
    icon.style.backgroundColor = 'lightcoral';
    icon.style.opacity = '1';
});

dashboard_check.forEach(icon => {
    icon.style.color = 'green';
    icon.style.backgroundColor = 'lightgreen';
    icon.style.opacity = '1';
});

dashboard_pending.forEach(icon => {
    icon.style.color = 'orange';
    icon.style.backgroundColor = 'lightyellow';
    icon.style.opacity = '1';
});

dashboard_filter_clear.addEventListener('click', () => {
    dashboardFilters.forEach(([label, input]) => {
        input.value = '';
    });
    dashboard_filter_search_input.value = '';
});

if (dashboard_table_body.childElementCount === 0) {
    const noDataMessage = document.createElement('tr');
    const noDataCell = document.createElement('td');
    noDataCell.colSpan = 6;
    noDataCell.textContent = 'No data available.';
    noDataMessage.appendChild(noDataCell);
    dashboard_table_body.appendChild(noDataMessage);
}

document.addEventListener("DOMContentLoaded", function () {
    const dialog = document.getElementById("reasoning-dialog");
    const title = document.getElementById("reasoning-dialog-title");
    const text = document.getElementById("reasoning-dialog-text");
    const closeButton = document.getElementById("reasoning-dialog-close");
    const tableBody = document.getElementById("dashboard-table-body");

    tableBody.addEventListener("click", function (event) {
        const button = event.target.closest(".dashboard-request-reasoning");
        if (!button) return;

        title.textContent = (button.dataset.course || "Request") + " - " + (button.dataset.type || "Reasoning");
        text.textContent = button.dataset.reasoning || "No reasoning provided.";
        dialog.showModal();
    });

    closeButton.addEventListener("click", function () {
        dialog.close();
    });

    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});