
const dashboard_x = document.querySelectorAll('#dashboard-status-x.status-active');
const dashboard_check = document.querySelectorAll('#dashboard-status-check.status-active');
const dashboard_pending = document.querySelectorAll('#dashboard-status-pending.status-active');



const dashboard_table_body = document.getElementById('dashboard-table-body');
const deny_dialog = document.getElementById('deny-dialog');
const deny_reason = document.getElementById('deny-reason');
const deny_note = document.getElementById('deny-note');
const deny_cancel = document.getElementById('deny-cancel');
const deny_submit = document.getElementById('deny-submit');

let selectedRequestItemId = null;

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

const isAdminDashboard = window.location.pathname.includes('admin_dashboard.html');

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

if (dashboard_filter_clear) {
    dashboard_filter_clear.addEventListener('click', () => {
        dashboardFilters.forEach(([label, input]) => {
            input.value = '';
        });
        dashboard_filter_search_input.value = '';
        filterDashboardRequests();
    });
}

//load denial reasons from the database
async function loadDecisionReasons() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/decision-reasons",
            { credentials: "include" }
        );

        const reasons = await response.json();
        console.log("Denial reasons received:", reasons);
        if (!response.ok) {
            throw new Error(reasons.error || "Could not load denial reasons.");
        }

        deny_reason.innerHTML = '<option value="">Select a reason...</option>';

        reasons.forEach(reason => {
            const option = document.createElement("option");
            option.value = reason.reason_id;
            option.textContent = reason.reason_label;
            deny_reason.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading denial reasons:", error);
        alert(error.message);
    }
}

async function loadStudentRequests() {
    try {
        const response = await fetch(
            isAdminDashboard
                ? "http://127.0.0.1:5000/requests"
                : "http://127.0.0.1:5000/my-requests",
            {
                credentials: "include"
            }
        );

        if (!response.ok) {
            throw new Error("Could not load requests: " + response.status);
        }

        const requests = await response.json();

        dashboard_table_body.innerHTML = "";

        if (requests.length === 0) {
            const noDataMessage = document.createElement('tr');
            const noDataCell = document.createElement('td');
            noDataCell.colSpan = isAdminDashboard ? 7 : 6;
            noDataCell.textContent = 'No data available.';
            noDataMessage.appendChild(noDataCell);
            dashboard_table_body.appendChild(noDataMessage);
            return;
        }

        requests.forEach(request => {
            const row = document.createElement('tr');

            let statusIcon = '';
            let statusColor = '';
            let statusBackground = '';

            if (request.status === 'Approved') {
                statusIcon = 'dashboard-status-check';
                statusColor = 'green';
                statusBackground = 'lightgreen';
            } else if (request.status === 'Denied') {
                statusIcon = 'dashboard-status-x';
                statusColor = 'red';
                statusBackground = 'lightcoral';
            } else {
                statusIcon = 'dashboard-status-pending';
                statusColor = 'orange';
                statusBackground = 'lightyellow';
            }

            row.innerHTML = `
                <td>${request.term_name}</td>
                <td>${request.course_code || 'N/A'}</td>
                <td>${request.material_name}</td>
                <td>${request.qty_requested}</td>
                <td>
                    <button class="dashboard-request-reasoning"
                        data-course="${request.course_code || 'Request'}"
                        data-type="${request.material_name}"
                        data-reasoning="${request.purpose || 'No reasoning provided.'}">
                        View
                    </button>
                </td>
                <td>
                    <i id="${statusIcon}" class="status-active"
                        style="color: ${statusColor}; background-color: ${statusBackground}; opacity: 1;">
                    </i>
                    ${request.status}
                </td>
                <td style="white-space: nowrap;">
                    ${isAdminDashboard && request.status === 'Pending' ? `
                    <button class="approve-request" data-id="${request.request_item_id}" style="margin-right: 5px;">
                        Approve
                    </button>
                    <button class="deny-request" data-id="${request.request_item_id}">
                        Deny
                    </button>
                    ` : ''}
                </td>
            `;

            dashboard_table_body.appendChild(row);
        });

        filterDashboardRequests();

    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}

loadStudentRequests();

function filterDashboardRequests() {
    const rows = dashboard_table_body.querySelectorAll('tr');

    const term = dashboard_filter_term_input.value;
    const courseCode = dashboard_filter_course_code_input.value.toLowerCase().trim();
    const type = dashboard_filter_type_input.value.toLowerCase();
    const amount = dashboard_filter_amount_input.value;
    const status = dashboard_filter_status_input.value.toLowerCase();

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');

        if (cells.length < 6) return;

        const rowTerm = cells[0].textContent.trim();
        const rowCourse = cells[1].textContent.toLowerCase();
        const rowType = cells[2].textContent.toLowerCase();
        const rowAmount = cells[3].textContent;
        const rowStatus = cells[5].textContent.toLowerCase();

        // Convert the term name into an academic year
        const yearMatch = rowTerm.match(/\d{4}/);
        let academicYear = rowTerm;

        if (yearMatch) {
            const year = Number(yearMatch[0]);

            if (rowTerm.toLowerCase().includes('fall')) {
                academicYear = `${year}-${year + 1}`;
            } else {
                academicYear = `${year - 1}-${year}`;
            }
        }

        const matches =
            (!term || academicYear === term) &&
            (!courseCode || rowCourse.includes(courseCode)) &&
            (!type || rowType === type) &&
            (!amount || rowAmount === amount) &&
            (!status || rowStatus === status);

        row.style.display = matches ? '' : 'none';
    });
}

if (dashboard_filter_search) {
    dashboard_filter_search.addEventListener('click', filterDashboardRequests);
}


document.addEventListener("DOMContentLoaded", function () {
    const dialog = document.getElementById("reasoning-dialog");
        if (isAdminDashboard) {
            loadDecisionReasons();
        }
    const title = document.getElementById("reasoning-dialog-title");
    const text = document.getElementById("reasoning-dialog-text");
    const closeButton = document.getElementById("reasoning-dialog-close");
    const tableBody = document.getElementById("dashboard-table-body");

    tableBody.addEventListener("click", async function (event) {
        //open deny dialog
        const denyButton = event.target.closest(".deny-request");

        if (denyButton) {
            selectedRequestItemId = denyButton.dataset.id;
            deny_reason.value = "";
            deny_note.value = "";
            deny_dialog.showModal();
            return;
        }
        
        // approve request
        const approveButton = event.target.closest(".approve-request");

        if (approveButton) {
            const requestItemId = approveButton.dataset.id;

            try {
                const response = await fetch(
                    `http://127.0.0.1:5000/requests/${requestItemId}/approve`,
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Could not approve request.");
                }

                alert("Request approved successfully.");

                loadStudentRequests();

            } catch (error) {
                alert(error.message);
                console.error("Approval error:", error);
            }

            return;
        }

        // show request reasoning
        const button = event.target.closest(".dashboard-request-reasoning");
        if (!button) return;

        title.textContent = (button.dataset.course || "Request") + " - " + (button.dataset.type || "Reasoning");
        text.textContent = button.dataset.reasoning || "No reasoning provided.";
        dialog.showModal();
    });

    closeButton.addEventListener("click", function () {
        dialog.close();
    });

    //close deny dialog
    deny_cancel.addEventListener("click", function () {
        deny_dialog.close();
        selectedRequestItemId = null;
    });

    //submit denial
    deny_submit.addEventListener("click", async function () {
        const reasonId = deny_reason.value;
        const decisionNote = deny_note.value.trim();

        if (!reasonId) {
            alert("Please select a reason for denial.");
            return;
        }

        try {
            const response = await fetch(
                `http://127.0.0.1:5000/requests/${selectedRequestItemId}/deny`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        reason_id: reasonId,
                        decision_note: decisionNote
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Could not deny request.");
            }

            alert("Request denied successfully.");

            deny_dialog.close();
            selectedRequestItemId = null;

            loadStudentRequests();

        } catch (error) {
            alert(error.message);
            console.error("Denial error:", error);
        }
    });

    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});
