// Replace this URL later with your AWS Lambda Function URL
const API_URL = "https://krnfeeisstpp7f5wkvru7uil4y0phhbt.lambda-url.us-east-1.on.aws/";

const uploadForm = document.getElementById("uploadForm");
const documentInput = document.getElementById("documentInput");
const statusMessage = document.getElementById("statusMessage");

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const file = documentInput.files[0];
  if (!file) return;

  statusMessage.textContent = "Uploading...";

  const formData = new FormData();
  formData.append("document", file);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      body: formData
    });

    const data = await response.json();
    statusMessage.textContent = `${data.message} (${data.filename}, ${data.size} bytes)`;
  } catch (error) {
    statusMessage.textContent = "Error uploading file. Check console for details.";
    console.error("Upload failed:", error);
  }
});
