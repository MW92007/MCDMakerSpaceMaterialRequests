const dashboard_x = document.querySelectorAll('#dashboard-status-x.status-active');
const dashboard_check = document.querySelectorAll('#dashboard-status-check.status-active');
const dashboard_pending = document.querySelectorAll('#dashboard-status-pending.status-active');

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