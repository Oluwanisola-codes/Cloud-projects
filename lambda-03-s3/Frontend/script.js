const API_URL = "https://krnfeeisstpp7f5wkvru7uil4y0phhbt.lambda-url.us-east-1.on.aws/";

const uploadForm = document.getElementById("uploadForm");
const documentInput = document.getElementById("documentInput");
const statusMessage = document.getElementById("statusMessage");

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const file = documentInput.files[0];
  if (!file) return;

  statusMessage.textContent = "Uploading...";

  try {
    const uploadUrl = `${API_URL}?filename=${encodeURIComponent(file.name)}&contentType=${encodeURIComponent(file.type)}`;
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file
    });

    const data = await response.json();
    statusMessage.textContent = `${data.message} (${data.filename}, ${data.size} bytes)`;
  } catch (error) {
    statusMessage.textContent = "Error uploading file. Check console for details.";
    console.error("Upload failed:", error);
  }
});
