const express = require('express');
const app = express();
const port = process.env.PORT || 8080;

const db = require('./data/database');

app.use(express.json());

db.initDb((err) => {
  if (err) {
    console.log(err);
  } else {
    app.listen(port, () => {
      console.log(`Node running on port ${port}`);
    });
  }
});

// routes
const contactsRoutes = require('./routes/contacts');
app.use('/contacts', contactsRoutes);


app.get('/', (req, res) => {
  res.send('Hello World from Contacts API');
});