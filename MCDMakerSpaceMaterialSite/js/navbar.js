let twoFactorAuthentificationToggle = false;

document.addEventListener("DOMContentLoaded", function () {
    const headerElement = document.querySelector("header");

    headerElement.innerHTML = `
        <nav>
            <ul class="nav-main">
                <li><a href="index.html" id="nav-makerspace">Makerspace Lab</a></li>
                <li><a href="material_request.html">Material Request</a></li>
            </ul>

            <div class="nav-spacer"></div>

            <ul class="nav-accounts">
                <div class="dropdown">
                    <a href="dashboard.html" class="dropbtn">Dashboard <i class="bi bi-box2-fill"></i></a>
                    <div class="dashboard-dropdown dropdown-content">
                        <a href="dashboard.html">Dashboard<i class="bi bi-box2-fill"></i></a>
                        <hr>
                        <a href="admin_dashboard.html">Admin Dashboard<i class="bi bi-box2-fill"></i></a>
                        <hr>
                        <a href="admin_analytics.html">Analytics<i class="bi bi-bar-chart-line-fill"></i></i></a>
                    </div>
                </div>

                <div class="dropdown">
                    <a href="login.html" class="dropbtn">Login<i class="bi bi-person-fill-exclamation"></i></a>
                    <div class="login-dropdown dropdown-content">
                        <a href="" id="two-factor-authentification">2FA <i class="bi bi-check-square-fill"></i></a>
                        <hr>
                        <a href="login.html">Logout<i class="bi bi-door-open-fill"></i></i></a>
                    </div>
                </div>
            </ul>
        </nav>
    `;

    const twoFactorAuthentificationElement =
        headerElement.querySelector("#two-factor-authentification");

    function renderTwoFactorToggle() {
        twoFactorAuthentificationElement.innerHTML =
            twoFactorAuthentificationToggle
                ? '2FA <i class="bi bi-check-square-fill"></i>'
                : '2FA <i class="bi bi-square"></i>';
    }

    renderTwoFactorToggle();

    twoFactorAuthentificationElement.addEventListener("click", function (event) {
        event.preventDefault();

        twoFactorAuthentificationToggle = !twoFactorAuthentificationToggle;

        renderTwoFactorToggle();
    });
});