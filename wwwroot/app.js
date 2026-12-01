// ==========================================
// LinkVault App
// ==========================================


// ==========================================
// Elements
// ==========================================

const contentType =
    document.getElementById("contentType");

const contentTypeCards =
    document.querySelectorAll(".content-type-card");

const textSection =
    document.getElementById("textSection");

const fileSection =
    document.getElementById("fileSection");

const content =
    document.getElementById("content");

const file =
    document.getElementById("file");

const fileHelp =
    document.getElementById("fileHelp");

const dropZone =
    document.getElementById("dropZone");

const expiresInMinutes =
    document.getElementById("expiresInMinutes");

const expirationOptions =
    document.querySelectorAll(".expiration-option");

const enablePassword =
    document.getElementById("enablePassword");

const passwordSection =
    document.getElementById("passwordSection");

const password =
    document.getElementById("password");

const createButton =
    document.getElementById("createButton");

const loading =
    document.getElementById("loading");

const errorMessage =
    document.getElementById("errorMessage");

const textError =
    document.getElementById("textError");

const fileError =
    document.getElementById("fileError");

const passwordError =
    document.getElementById("passwordError");

const successSection =
    document.getElementById("successSection");

const shareUrl =
    document.getElementById("shareUrl");

const copyButton =
    document.getElementById("copyButton");

const expirationText =
    document.getElementById("expirationText");

const shareFormFields =
    document.getElementById("shareFormFields");

const refreshButton =
    document.getElementById("refreshButton");

// ==========================================
// CONTENT TYPE
// ==========================================

function setContentType(type) {

    // Update hidden select
    contentType.value = type;
    // Clear previously selected file
    file.value = "";

    // Clear old validation messages
    textError.textContent = "";
    textError.classList.add("d-none");

    fileError.textContent = "";
    fileError.classList.add("d-none");

    passwordError.textContent = "";
    passwordError.classList.add("d-none");


    // ------------------------------
    // Update selected card
    // ------------------------------

    contentTypeCards.forEach(card => {

        card.classList.toggle(
            "active",
            card.dataset.type === type
        );

    });


    // ------------------------------
    // TEXT
    // ------------------------------

    if (type === "Text") {

        // Show text section
        textSection.classList.remove("d-none");

        // Hide file section
        fileSection.classList.add("d-none");

        // Clear selected file
        file.value = "";

        // Reset file message
        fileHelp.textContent =
            "Allowed file types depend on the selected content type.";

        return;
    }


    // ------------------------------
    // IMAGE / GIF / VIDEO
    // ------------------------------

    // Hide text section
    textSection.classList.add("d-none");

    // Show file section
    fileSection.classList.remove("d-none");


    // ------------------------------
    // IMAGE
    // ------------------------------

    if (type === "Image") {

        fileHelp.textContent =
            "Allowed: JPG, JPEG, PNG, WEBP";

        file.accept =
            ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

    }


    // ------------------------------
    // GIF
    // ------------------------------

    else if (type === "Gif") {

        fileHelp.textContent =
            "Allowed: GIF";

        file.accept =
            ".gif,image/gif";

    }


    // ------------------------------
    // VIDEO
    // ------------------------------

    else if (type === "Video") {

        fileHelp.textContent =
            "Allowed: MP4, WEBM";

        file.accept =
            ".mp4,.webm,video/mp4,video/webm";

    }

}


// ==========================================
// CONTENT TYPE BUTTONS
// ==========================================

contentTypeCards.forEach(card => {

    card.addEventListener("click", function () {

        setContentType(
            this.dataset.type
        );

    });

});


// ==========================================
// EXPIRATION BUTTONS
// ==========================================

expirationOptions.forEach(option => {

    option.addEventListener("click", function () {

        expirationOptions.forEach(item => {

            item.classList.remove("active");

        });


        this.classList.add("active");


        expiresInMinutes.value =
            this.dataset.value;

    });

});


// ==========================================
// PASSWORD TOGGLE
// ==========================================

enablePassword.addEventListener(
    "change",
    function () {

        // Clear old password validation message
        passwordError.textContent = "";
        passwordError.classList.add("d-none");

        if (this.checked) {

            passwordSection.classList.remove(
                "d-none"
            );

        }

        else {

            passwordSection.classList.add(
                "d-none"
            );

            password.value = "";

        }

    }
);


// ==========================================
// FILE INPUT
// ==========================================

file.addEventListener(
    "change",
    function () {

        // Clear old file validation message
        fileError.textContent = "";
        fileError.classList.add("d-none");


        if (this.files.length > 0) {

            fileHelp.textContent =
                `Selected: ${this.files[0].name}`;

        }

    }
);


// ==========================================
// DRAG & DROP
// ==========================================

if (dropZone) {

    // Drag over
    dropZone.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

            dropZone.classList.add(
                "drag-over"
            );

        }
    );


    // Drag leave
    dropZone.addEventListener(
        "dragleave",
        function () {

            dropZone.classList.remove(
                "drag-over"
            );

        }
    );


    // Drop
    dropZone.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();

            dropZone.classList.remove(
                "drag-over"
            );


            if (
                event.dataTransfer.files.length > 0
            ) {

                file.files =
                    event.dataTransfer.files;

                file.dispatchEvent(
                    new Event("change")
                );

            }

        }
    );

}


// ==========================================
// CREATE SHARE
// ==========================================

createButton.addEventListener(
    "click",
    async function () {

        hideMessages();


        const type =
            contentType.value;


        // ------------------------------
        // Validate text
        // ------------------------------

        if (
            type === "Text" &&
            content.value.trim() === ""
        ) {

            showFieldError(
                textError,
                "Please enter some text to share."
            );

            return;

        }


        // ------------------------------
        // Validate file
        // ------------------------------

        if (
            type !== "Text" &&
            file.files.length === 0
        ) {

            showFieldError(
                fileError,
                "Please select a file."
            );

            return;

        }


        // ------------------------------
        // Validate password
        // ------------------------------

        if (
            enablePassword.checked &&
            password.value.trim() === ""
        ) {

            showFieldError(
                passwordError,
                "Please enter a password."
            );

            return;

        }


        // ------------------------------
        // FormData
        // ------------------------------

        const formData =
            new FormData();


        formData.append(
            "ContentType",
            type
        );


        formData.append(
            "ExpiresInMinutes",
            expiresInMinutes.value
        );


        // ------------------------------
        // Text content
        // ------------------------------

        if (type === "Text") {

            formData.append(
                "Content",
                content.value
            );

        }


        // ------------------------------
        // File content
        // ------------------------------

        else {

            formData.append(
                "File",
                file.files[0]
            );

        }


        // ------------------------------
        // Password
        // ------------------------------

        if (enablePassword.checked) {

            formData.append(
                "Password",
                password.value
            );

        }


        // ------------------------------
        // API request
        // ------------------------------

        try {

            createButton.disabled = true;

            loading.classList.remove(
                "d-none"
            );


            const response =
                await fetch(
                    "/api/Shares",
                    {
                        method: "POST",
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                const message =
                    data.message ||
                    "Unable to create share.";

                if (type === "Text") {

                    showFieldError(
                        textError,
                        message
                    );

                } else {

                    showFieldError(
                        fileError,
                        message
                    );

                }

                return;

            }


            // --------------------------
            // Show generated link
            // --------------------------

            const url =
                `${window.location.origin}/share/${data.token}`;


            shareUrl.value =
                url;


            expirationText.textContent =
                `Expires: ${new Date(
                    data.expiresAt
                ).toLocaleString()}`;


            // Clear the form fields
            clearFormData();


            // Hide the complete form
            shareFormFields.classList.add(
                "d-none"
            );


            // Show success section
            successSection.classList.remove(
                "d-none"
            );

        }


        // ------------------------------
        // Connection error
        // ------------------------------

        catch (error) {

            console.error(error);

            showError(
                "Unable to connect to the server."
            );

        }


        // ------------------------------
        // Finish loading
        // ------------------------------

        finally {

            createButton.disabled = false;

            loading.classList.add(
                "d-none"
            );

        }

    }
);


// ==========================================
// COPY LINK
// ==========================================

copyButton.addEventListener(
    "click",
    async function () {

        try {

            await navigator.clipboard.writeText(
                shareUrl.value
            );


            copyButton.textContent =
                "Copied!";


            setTimeout(
                () => {

                    copyButton.textContent =
                        "Copy";

                },
                2000
            );

        }


        catch {

            shareUrl.select();

            document.execCommand(
                "copy"
            );


            copyButton.textContent =
                "Copied!";


            setTimeout(
                () => {

                    copyButton.textContent =
                        "Copy";

                },
                2000
            );

        }

    }
);


// ==========================================
// CREATE ANOTHER SHARE
// ==========================================

refreshButton.addEventListener(
    "click",
    function () {

        // Clear all form fields
        clearFormData();


        // Clear old link
        shareUrl.value = "";

        expirationText.textContent = "";


        // Hide success section
        successSection.classList.add(
            "d-none"
        );


        // Show form again
        shareFormFields.classList.remove(
            "d-none"
        );

    }
);

// ==========================================
// ERROR
// ==========================================
function showError(message) {

    errorMessage.textContent =
        message;

    errorMessage.classList.remove(
        "d-none"
    );

}

function showFieldError(element, message) {

    element.textContent =
        message;

    element.classList.remove(
        "d-none"
    );

}

// ==========================================
// CLEAR FORM DATA
// ==========================================

function clearFormData() {

    // Clear text
    content.value = "";


    // Clear file
    file.value = "";

    file.accept = "";

    fileHelp.textContent =
        "Allowed file types depend on the selected content type.";


    // Clear password
    password.value = "";

    enablePassword.checked = false;

    passwordSection.classList.add(
        "d-none"
    );


    // Reset content type to Text
    setContentType("Text");


    // Reset expiration
    expirationOptions.forEach(
        option => option.classList.remove("active")
    );


    expirationOptions[0].classList.add(
        "active"
    );


    expiresInMinutes.value =
        expirationOptions[0].dataset.value;


    // Clear error
    errorMessage.textContent = "";

    errorMessage.classList.add(
        "d-none"
    );

}

// ==========================================
// HIDE MESSAGES
// ==========================================

function hideMessages() {

    errorMessage.classList.add(
        "d-none"
    );

    textError.classList.add(
        "d-none"
    );

    fileError.classList.add(
        "d-none"
    );

    passwordError.classList.add(
        "d-none"
    );

    successSection.classList.add(
        "d-none"
    );

}


// ==========================================
// INITIAL STATE
// ==========================================

setContentType("Text");