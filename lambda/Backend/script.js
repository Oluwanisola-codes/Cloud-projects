fetch('https://uvqyni2bzivv3gmvyaf4443r7m0bsbdy.lambda-url.us-east-1.on.aws/')
  .then(res => res.json())
  .then(data => console.log(data.message))
  .catch(err => console.error('Error:', err));
