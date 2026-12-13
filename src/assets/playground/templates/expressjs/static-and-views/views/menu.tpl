<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>{{ title }}</title><link rel="stylesheet" href="/style.css"></head>
<body>
  <h1>{{ title }}</h1>
  <ul>
{{#each items}}    <li>{{ dish }} - Rs {{ price }}</li>
{{/each}}  </ul>
</body>
</html>
