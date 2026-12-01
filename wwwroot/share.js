const loadingSection =
    document.getElementById("loadingSection");

const passwordSection =
    document.getElementById("passwordSection");

const contentSection =
    document.getElementById("contentSection");

const errorSection =
    document.getElementById("errorSection");

const errorMessage =
    document.getElementById("errorMessage");

const sharedContent =
    document.getElementById("sharedContent");

const expirationText =
    document.getElementById("expirationText");

const sharePassword =
    document.getElementById("sharePassword");

const unlockButton =
    document.getElementById("unlockButton");

const passwordError =
    document.getElementById("passwordError");


// Get token from URL
function getToken() {

    const parts =
        window.location.pathname.split("/");

    return parts[parts.length - 1];

}


const token = getToken();


// Load share
async function loadShare() {

    try {

        const response =
            await fetch(`/api/Shares/${token}`);

        const data =
            await response.json();


        if (!response.ok) {

            showError(
                data.message || "Share not found."
            );

            return;
        }


        loadingSection.classList.add("d-none");


        // Password protected
        if (data.isPasswordProtected) {

            passwordSection.classList.remove("d-none");

            return;
        }


        // Public share
        displayContent(data);


    } catch (error) {

        console.error(error);

        showError(
            "Unable to connect to the server."
        );

    }

}


// Display content
function displayContent(data) {

    loadingSection.classList.add("d-none");

    passwordSection.classList.add("d-none");

    errorSection.classList.add("d-none");

    contentSection.classList.remove("d-none");


    sharedContent.innerHTML = "";


    // TEXT
    if (data.contentType === "Text") {

        const textElement =
            document.createElement("div");

        textElement.className =
            "shared-text";

        textElement.textContent =
            data.textContent;

        sharedContent.appendChild(
            textElement
        );

    }


    // IMAGE
    else if (data.contentType === "Image") {

        const image =
            document.createElement("img");

        image.src = data.filePath;

        image.alt = data.fileName || "Shared image";

        image.className =
            "img-fluid rounded";

        sharedContent.appendChild(
            image
        );

    }


    // GIF
    else if (data.contentType === "Gif") {

        const gif =
            document.createElement("img");

        gif.src = data.filePath;

        gif.alt = "Shared GIF";

        gif.className =
            "img-fluid rounded";

        sharedContent.appendChild(
            gif
        );

    }


    // VIDEO
    else if (data.contentType === "Video") {

        const video =
            document.createElement("video");

        video.controls = true;

        video.className =
            "w-100 rounded";

        video.preload = "metadata";

        const source =
            document.createElement("source");

        source.src = data.filePath;

        source.type = data.mimeType;

        video.appendChild(source);

        sharedContent.appendChild(
            video
        );

    }


    expirationText.textContent =
        `Expires: ${new Date(data.expiresAt).toLocaleString()}`;

}


// Unlock password-protected share
unlockButton.addEventListener(
    "click",
    async function () {

        passwordError.classList.add("d-none");

        const password =
            sharePassword.value;


        if (!password.trim()) {

            passwordError.textContent =
                "Please enter the password.";

            passwordError.classList.remove(
                "d-none"
            );

            return;
        }


        try {

            unlockButton.disabled = true;

            unlockButton.textContent =
                "Checking...";


            const response =
                await fetch(
                    `/api/Shares/${token}/verify`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            password: password
                        })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                passwordError.textContent =
                    data.message ||
                    "Incorrect password.";

                passwordError.classList.remove(
                    "d-none"
                );

                return;
            }


            displayContent(data);


        } catch (error) {

            console.error(error);

            passwordError.textContent =
                "Unable to connect to the server.";

            passwordError.classList.remove(
                "d-none"
            );

        } finally {

            unlockButton.disabled = false;

            unlockButton.textContent =
                "Unlock Content";

        }

    }
);


// Enter key for password
sharePassword.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            unlockButton.click();

        }

    }
);


// Show error
function showError(message) {

    loadingSection.classList.add("d-none");

    passwordSection.classList.add("d-none");

    contentSection.classList.add("d-none");

    errorSection.classList.remove("d-none");

    errorMessage.textContent =
        message;

}


// Start
loadShare();