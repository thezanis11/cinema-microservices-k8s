const express = require('express');
const cors = require('cors');
const app = express();
const port = 3001;

// Middlewares
app.use(cors()); // Autorise les requêtes provenant de React
app.use(express.json()); // Permet de lire le format JSON dans les requêtes POST

// Notre "base de données" en mémoire
let reservations = [
  { id: 101, movieId: 1, user: 'Yanis', tickets: 2 },
  { id: 102, movieId: 2, user: 'Alice', tickets: 1 }
];

// Route GET : Lire les réservations
app.get('/reservations', (req, res) => {
  res.json(reservations);
});


// Route POST : Ajouter ou incrémenter une réservation
app.post('/reservations', (req, res) => {
  const { user, movieId, tickets } = req.body;

  // Recherche si une réservation existe déjà pour ce même utilisateur ET ce même film
  const existingReservation = reservations.find(
    r => r.user.toLowerCase() === user.toLowerCase() && r.movieId === parseInt(movieId)
  );

  if (existingReservation) {
    // Si elle existe, on incrémente simplement les tickets
    existingReservation.tickets += parseInt(tickets);
    console.log("Réservation mise à jour (tickets incrémentés) :", existingReservation);
    return res.status(200).json(existingReservation);
  }

  // Sinon, on crée une nouvelle réservation comme avant
  const newReservation = {
    id: Date.now(),
    movieId: parseInt(movieId),
    user: user,
    tickets: parseInt(tickets)
  };
  
  reservations.push(newReservation);
  console.log("Nouvelle réservation ajoutée :", newReservation);
  res.status(201).json(newReservation);
});

app.listen(port, () => {
  console.log(`Service Réservation en écoute sur le port ${port}`);
});