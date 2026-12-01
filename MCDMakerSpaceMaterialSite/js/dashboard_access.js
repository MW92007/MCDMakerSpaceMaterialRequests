const nav_dashboard = document.querySelector('a[href="dashboard.html"]');

if (nav_dashboard) {
    nav_dashboard.addEventListener('click', function (event) {
        event.preventDefault();

        window.location.href = 'dashboard.html';
    });
}