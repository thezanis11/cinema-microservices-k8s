import { useState, useEffect } from 'react'

function App() {
  const [movies, setMovies] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)

  // États pour le formulaire
  const [newUser, setNewUser] = useState('Yanis')
  const [newMovieId, setNewMovieId] = useState('')
  const [newTickets, setNewTickets] = useState(1)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesRes, reservationsRes] = await Promise.all([
          fetch('http://localhost/movies'),
          fetch('http://localhost/reservations')
        ])
        
        if (moviesRes.ok) {
          const moviesData = await moviesRes.json()
          setMovies(moviesData)
          if (moviesData.length > 0) setNewMovieId(moviesData[0].id)
        }
        
        if (reservationsRes.ok) {
          const resData = await reservationsRes.json()
          setReservations(resData)
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des données:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Fonction utilitaire pour récupérer le titre du film à partir de son ID
  const getMovieTitle = (movieId) => {
    const movie = movies.find(m => m.id === movieId)
    return movie ? movie.title : `Film ID: ${movieId}`
  }

  const handleReservation = async (e) => {
    e.preventDefault()
    
    const payload = {
      user: newUser,
      movieId: parseInt(newMovieId),
      tickets: parseInt(newTickets)
    }

    try {
      const response = await fetch('http://localhost/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        const updatedOrNewRes = await response.json()
        
        // Met à jour l'état React intelligemment
        setReservations(prevReservations => {
          const exists = prevReservations.some(r => r.id === updatedOrNewRes.id)
          if (exists) {
            // Si l'ID existe déjà (incrémentation), on remplace l'ancienne ligne par la mise à jour
            return prevReservations.map(r => r.id === updatedOrNewRes.id ? updatedOrNewRes : r)
          } else {
            // Sinon, on ajoute la nouvelle ligne à la fin
            return [...prevReservations, updatedOrNewRes]
          }
        })
        
        setNewTickets(1)
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi de la réservation:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans p-8">
      <header className="max-w-5xl mx-auto mb-10 text-center">
        <h1 className="text-5xl font-extrabold text-blue-600 mb-4 tracking-tight">
          🎬 Cinéma Microservices
        </h1>
        <p className="text-lg text-gray-600 font-medium">
          Interface d'administration - Gestion des Films et Réservations
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center items-center mt-20">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
        </div>
      ) : (
        <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Formulaire de Réservation */}
          <div className="md:col-span-2 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              📝 <span>Nouvelle Réservation</span>
            </h2>
            <form onSubmit={handleReservation} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du client</label>
                <input 
                  type="text" 
                  value={newUser} 
                  onChange={(e) => setNewUser(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Film</label>
                <select 
                  value={newMovieId} 
                  onChange={(e) => setNewMovieId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {movies.map(movie => (
                    <option key={movie.id} value={movie.id}>{movie.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Billets</label>
                <input 
                  type="number" 
                  min="1"
                  value={newTickets} 
                  onChange={(e) => setNewTickets(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 shadow-md">
                  Confirmer
                </button>
              </div>
            </form>
          </div>

          {/* Section Films */}
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              🍿 <span>Films à l'affiche</span>
            </h2>
            <div className="space-y-4">
              {movies.map((movie) => (
                <div key={movie.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="text-xl font-bold text-blue-900">
                    {movie.title} <span className="text-sm font-normal text-gray-500">({movie.year})</span>
                  </h3>
                  <p className="text-gray-600 mt-1">Réalisateur : <span className="font-medium text-gray-800">{movie.director}</span></p>
                </div>
              ))}
            </div>
          </div>

          {/* Section Réservations */}
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              🎟️ <span>Dernières Réservations</span>
            </h2>
            <div className="space-y-4">
              {reservations.map((res) => (
                <div key={res.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div>
                    <h3 className="text-xl font-bold text-green-900">{res.user}</h3>
                    {/* ICI : Remplacement de l'ID par le vrai nom du film */}
                    <p className="text-gray-600 mt-1">Film : <span className="font-semibold text-gray-800">{getMovieTitle(res.movieId)}</span></p>
                  </div>
                  <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-bold text-lg shadow-sm border border-green-200">
                    {res.tickets} billet(s)
                  </div>
                </div>
              ))}
            </div>
          </div>

        </main>
      )}
    </div>
  )
}

export default App