const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();
const port = 3000;

app.use(cors());

// Création de la connexion via le DNS interne et la variable d'environnement
const db = mysql.createConnection({
  host: 'mysql-service',
  user: 'root',
  password: process.env.DB_PASSWORD, // Le mot de passe n'est plus en clair !
  database: 'cinema_db'
});


db.connect((err) => {
  if (err) {
    console.error('Erreur de connexion à MySQL:', err);
  } else {
    console.log('Connecté à la base de données MySQL !');
    
    // Initialisation automatique de la table et des données de test
    const createTable = `CREATE TABLE IF NOT EXISTS movies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255),
      director VARCHAR(255),
      year INT
    )`;
    db.query(createTable, () => {
      db.query(`INSERT IGNORE INTO movies (id, title, director, year) VALUES
        (1, 'NEW Inception', 'Christopher Nolan', 2010),
        (2, 'The Matrix', 'Lana & Lilly Wachowski', 1999),
        (3, 'Interstellar', 'Christopher Nolan', 2014)`);
    });
  }
});

// Route mise à jour pour lire les données depuis la vraie base
app.get('/movies', (req, res) => {
  db.query('SELECT * FROM movies', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.listen(port, () => {
  console.log(`Service Catalogue en écoute sur le port ${port}`);
});