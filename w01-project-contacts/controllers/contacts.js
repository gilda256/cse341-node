const db = require('../data/database');
const ObjectId = require('mongodb').ObjectId;


const getAll = async (req, res) => {
  try {
    const result = await db
      .getDb()
      .db() 
      .collection('contacts')
      .find()
      .toArray();

    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const getSingle = async (req, res) => {
  try {
    const contactId = new ObjectId(req.params.id);

    const result = await db
      .getDb()
      .db()
      .collection('contacts')
      .find({ _id: contactId })
      .toArray();

    res.setHeader('Content-Type', 'application/json');

    if (!result[0]) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.status(200).json(result[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAll,
  getSingle,
};