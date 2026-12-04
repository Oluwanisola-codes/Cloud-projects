document.getElementById("awsForm").addEventListener("submit", function (event) {
  event.preventDefault();

  // Gather form data into a JSON payload (ready for API Gateway / Lambda)
  const payload = {
    fullName: document.getElementById("fullName").value,
    email: document.getElementById("email").value,
    targetService: document.getElementById("awsService").value,
    notes: document.getElementById("notes").value,
    submittedAt: new Date().toISOString()
  };

  // Display the simulated JSON output on screen
  const responseBox = document.getElementById("responseBox");
  const jsonOutput = document.getElementById("jsonOutput");

  jsonOutput.textContent = JSON.stringify(payload, null, 2);
  responseBox.classList.remove("hidden");

  // Optional: Uncomment below when you connect an AWS API Gateway endpoint
  /*
  fetch("https://amazonaws.com", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
  .then(res => res.json())
  .then(data => console.log("AWS Response:", data))
  .catch(err => console.error("Error:", err));
  */
});
