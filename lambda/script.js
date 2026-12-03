
const uploadForm = document.getElementById("upload-form");
const documentInput = document.getElementById("document");
const result = document.getElementById("result");

uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = documentInput.files[0];

    if (!file) {
        result.textContent = "Please select a document.";
        return;
    }

    const formData = new FormData();
    formData.append("document", file);

    result.textContent = "Uploading document...";

    try {
        const response = await fetch("http://127.0.0.1:8000/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Upload failed");
        }

        result.textContent = data.message;

    } catch (error) {
        result.textContent = "Error: " + error.message;
    }
});
