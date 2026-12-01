// =====================
// SIGNUP FUNCTION
// =====================

async function signup() {

    const username =
        document.getElementById("username").value;

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    if (!username || !email || !password) {

        alert("Please fill all fields");
        return;

    }

    const response = await fetch(
        "/api/auth/signup",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                email,
                password
            })
        }
    );

    const data = await response.json();

    alert(data.message);

    if (response.ok) {

        window.location.href = "login.html";

    }

}


// =====================
// LOGIN FUNCTION
// =====================

async function login() {

    const email =
        document.getElementById("loginEmail").value;

    const password =
        document.getElementById("loginPassword").value;

    if (!email || !password) {

        alert("Please enter email and password");
        return;

    }

    const response = await fetch(
        "/api/auth/login",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        }
    );

    const data = await response.json();

    if (response.ok) {

        localStorage.setItem(
            "username",
            data.username
        );

        window.location.href = "home.html";

    } else {

        alert(data.message);

    }

}


// =====================
// LOGOUT FUNCTION
// =====================

async function logout() {

    const username =
        localStorage.getItem("username");

    try {

        await fetch(
            "/api/auth/logout",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username
                })
            }
        );

    } catch(error) {

        console.error(error);

    }

    localStorage.clear();

    window.location.href = "login.html";

}