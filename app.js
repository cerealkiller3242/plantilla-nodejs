const express = require('express');
const multer  = require('multer');
const db = require('./db.js');

const app = express();
const port = 8000;

// Configurar multer para que no procese archivos, solo los campos de texto
const upload = multer();

// Middleware para procesar los datos del formulario
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Endpoint para obtener todos los estudiantes y agregar uno nuevo
app.route('/students')
  .get((req, res) => {
    db.all("SELECT * FROM students", [], (err, rows) => {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json(rows);
    });
  })
  .post(upload.none(), (req, res) => {
    const { firstname, lastname, gender, age } = req.body;
    db.run(`INSERT INTO students (firstname, lastname, gender, age) VALUES (?, ?, ?, ?)`,
      [firstname, lastname, gender, age],
      function (err) {
        if (err) {
          res.status(400).json({ "error": err.message });
          return;
        }
        res.status(201).send(`Student with id: ${this.lastID} created successfully`);
      });
  });

// Endpoint para un solo estudiante (GET, PUT, DELETE)
app.route('/student/:id')
  .get((req, res) => {
    const id = req.params.id;
    db.get("SELECT * FROM students WHERE id = ?", [id], (err, row) => {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      if (row) {
        res.json(row);
      } else {
        res.status(404).send("Something went wrong");
      }
    });
  })
  .put(upload.none(), (req, res) => {
    const id = req.params.id;
    const { firstname, lastname, gender, age } = req.body;
    db.run(`UPDATE students SET firstname = ?, lastname = ?, gender = ?, age = ? WHERE id = ?`,
      [firstname, lastname, gender, age, id],
      function (err) {
        if (err) {
          res.status(400).json({ "error": err.message });
          return;
        }
        res.json({
          "id": id,
          "firstname": firstname,
          "lastname": lastname,
          "gender": gender,
          "age": age
        });
      });
  })
  .delete((req, res) => {
    const id = req.params.id;
    db.run(`DELETE FROM students WHERE id = ?`, id, function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.send(`The Student with id: ${id} has been deleted.`);
    });
  });

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
