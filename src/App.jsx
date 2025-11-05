import React, { useState, useEffect } from 'react';
import { Search, Star, Calendar, Film, X, Filter, TrendingUp, Award } from 'lucide-react';

const API_KEY = '67477329';
const API_URL = 'http://www.omdbapi.com/';

const MovieRatingApp = () => {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('marvel');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterGenre, setFilterGenre] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [userRatings, setUserRatings] = useState({});
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState('');

  const genres = ['all', 'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Adventure'];
  const years = ['all', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015'];

  useEffect(() => {
    searchMovies(searchTerm, 1);
  }, []);

  const searchMovies = async (query, pageNum = 1) => {
    if (!query.trim()) {
      setError('Please enter a search term');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}?apikey=${API_KEY}&s=${query}&page=${pageNum}`);
      const data = await response.json();
      
      if (data.Response === 'True') {
        const detailedMovies = await Promise.all(
          data.Search.slice(0, 10).map(async (movie) => {
            try {
              const detailResponse = await fetch(`${API_URL}?apikey=${API_KEY}&i=${movie.imdbID}&plot=full`);
              const detailData = await detailResponse.json();
              return detailData.Response === 'True' ? detailData : null;
            } catch (err) {
              console.error('Error fetching movie details:', err);
              return null;
            }
          })
        );
        
        const validMovies = detailedMovies.filter(m => m !== null);
        setMovies(validMovies);
        setTotalResults(parseInt(data.totalResults));
        setPage(pageNum);
      } else {
        setMovies([]);
        setTotalResults(0);
        setError(data.Error || 'No movies found');
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError('Failed to fetch movies. Please try again.');
      setMovies([]);
    }
    
    setLoading(false);
  };

  const handleSearch = () => {
    searchMovies(searchTerm, 1);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleMovieClick = async (movie) => {
    try {
      const response = await fetch(`${API_URL}?apikey=${API_KEY}&i=${movie.imdbID}&plot=full`);
      const data = await response.json();
      if (data.Response === 'True') {
        setSelectedMovie(data);
      }
    } catch (error) {
      console.error('Error fetching movie details:', error);
    }
  };

  const handleRating = (movieId, rating) => {
    setUserRatings(prev => ({
      ...prev,
      [movieId]: rating
    }));
  };

  const filteredMovies = movies.filter(movie => {
    const genreMatch = filterGenre === 'all' || movie.Genre?.includes(filterGenre);
    const yearMatch = filterYear === 'all' || movie.Year === filterYear;
    return genreMatch && yearMatch;
  });

  const StarRating = ({ movieId, currentRating, onRate, interactive = true, size = 'medium' }) => {
    const [hoverRating, setHoverRating] = useState(0);
    const sizeClass = size === 'large' ? 'w-8 h-8' : size === 'small' ? 'w-4 h-4' : 'w-5 h-5';

    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${interactive ? 'cursor-pointer' : 'cursor-default'} transition-all duration-200 ${
              star <= (hoverRating || currentRating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            } ${interactive ? 'hover:scale-110' : ''}`}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            onClick={() => interactive && onRate(movieId, star)}
          />
        ))}
      </div>
    );
  };

  const MovieCard = ({ movie }) => {
    const rating = userRatings[movie.imdbID] || 0;
    const imdbRating = parseFloat(movie.imdbRating) || 0;

    return (
      <div
        onClick={() => handleMovieClick(movie)}
        className="bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl group"
      >
        <div className="relative h-96 overflow-hidden bg-gray-900">
          <img
            src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image'}
            alt={movie.Title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {imdbRating > 0 && (
            <div className="absolute top-3 right-3 bg-black bg-opacity-80 px-3 py-1 rounded-full flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-white text-sm font-semibold">{imdbRating.toFixed(1)}</span>
            </div>
          )}
          {movie.Awards && movie.Awards !== 'N/A' && (
            <div className="absolute top-3 left-3 bg-amber-500 bg-opacity-90 px-2 py-1 rounded-full">
              <Award className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">{movie.Title}</h3>
          <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {movie.Year}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Film className="w-4 h-4" />
              {movie.Type}
            </span>
            {movie.Runtime && (
              <>
                <span>•</span>
                <span>{movie.Runtime}</span>
              </>
            )}
          </div>
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-2">Your Rating:</p>
            <div className="flex items-center gap-2">
              <StarRating
                movieId={movie.imdbID}
                currentRating={rating}
                onRate={handleRating}
              />
              {rating > 0 && (
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                  {rating}★
                </span>
              )}
            </div>
          </div>
          {movie.Genre && (
            <div className="flex flex-wrap gap-2">
              {movie.Genre.split(',').slice(0, 3).map((genre, idx) => (
                <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">
                  {genre.trim()}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const MovieModal = ({ movie, onClose }) => {
    const rating = userRatings[movie.imdbID] || 0;
    const imdbRating = parseFloat(movie.imdbRating) || 0;
    const metascore = parseInt(movie.Metascore) || 0;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 overflow-y-auto">
        <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
          <div className="relative">
            <div className="h-96 bg-gradient-to-br from-indigo-600 to-purple-700 relative overflow-hidden">
              <img
                src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/400x600?text=No+Image'}
                alt={movie.Title}
                className="w-full h-full object-cover opacity-30"
              />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-gray-100 transition-colors shadow-lg z-10"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-8">
              <h2 className="text-4xl font-bold text-white mb-3">{movie.Title}</h2>
              <div className="flex items-center gap-4 text-white text-sm flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {movie.Year}
                </span>
                {movie.Runtime && movie.Runtime !== 'N/A' && (
                  <>
                    <span>•</span>
                    <span>{movie.Runtime}</span>
                  </>
                )}
                {movie.Rated && movie.Rated !== 'N/A' && (
                  <>
                    <span>•</span>
                    <span className="px-2 py-1 bg-white bg-opacity-20 rounded">{movie.Rated}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="p-8">
            {movie.Genre && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 mb-2">GENRES</h3>
                <div className="flex flex-wrap gap-2">
                  {movie.Genre.split(',').map((genre, idx) => (
                    <span key={idx} className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full">
                      {genre.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {movie.Plot && movie.Plot !== 'N/A' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 mb-2">PLOT</h3>
                <p className="text-gray-700 leading-relaxed">{movie.Plot}</p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {movie.Director && movie.Director !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">DIRECTOR</h3>
                  <p className="text-gray-800">{movie.Director}</p>
                </div>
              )}
              {movie.Writer && movie.Writer !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">WRITERS</h3>
                  <p className="text-gray-800">{movie.Writer}</p>
                </div>
              )}
              {movie.Actors && movie.Actors !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">CAST</h3>
                  <p className="text-gray-800">{movie.Actors}</p>
                </div>
              )}
              {movie.Language && movie.Language !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">LANGUAGE</h3>
                  <p className="text-gray-800">{movie.Language}</p>
                </div>
              )}
              {movie.Country && movie.Country !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">COUNTRY</h3>
                  <p className="text-gray-800">{movie.Country}</p>
                </div>
              )}
              {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">BOX OFFICE</h3>
                  <p className="text-gray-800">{movie.BoxOffice}</p>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
              <div className="grid md:grid-cols-3 gap-6 mb-4">
                {imdbRating > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">IMDB RATING</h3>
                    <div className="flex items-center gap-2">
                      <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                      <span className="text-3xl font-bold text-gray-800">{imdbRating.toFixed(1)}</span>
                      <span className="text-gray-500">/ 10</span>
                    </div>
                    {movie.imdbVotes && (
                      <p className="text-sm text-gray-500 mt-1">{movie.imdbVotes} votes</p>
                    )}
                  </div>
                )}
                
                {metascore > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">METASCORE</h3>
                    <div className={`inline-block px-3 py-2 rounded text-white text-2xl font-bold ${
                      metascore >= 75 ? 'bg-green-500' : metascore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}>
                      {metascore}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">YOUR RATING</h3>
                  <StarRating
                    movieId={movie.imdbID}
                    currentRating={rating}
                    onRate={handleRating}
                    size="large"
                  />
                  {rating > 0 && (
                    <p className="text-sm text-indigo-600 mt-2 font-semibold">You rated: {rating}/5</p>
                  )}
                </div>
              </div>

              {movie.Awards && movie.Awards !== 'N/A' && (
                <div className="border-t border-indigo-200 pt-4">
                  <h3 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    AWARDS
                  </h3>
                  <p className="text-gray-800">{movie.Awards}</p>
                </div>
              )}

              {movie.Ratings && movie.Ratings.length > 0 && (
                <div className="border-t border-indigo-200 pt-4 mt-4">
                  <h3 className="text-sm font-semibold text-gray-500 mb-3">OTHER RATINGS</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {movie.Ratings.map((rating, idx) => (
                      <div key={idx} className="bg-white rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">{rating.Source}</p>
                        <p className="text-lg font-bold text-gray-800">{rating.Value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50">
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-black shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                <Film className="w-10 h-10" />
              </div>
              <div>
                <h1 className="text-4xl font-bold">CineRate Pro</h1>
                <p className="text-indigo-100 text-sm">Discover, Rate & Review Movies</p>
              </div>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-all backdrop-blur-sm"
            >
              <Filter className="w-5 h-5" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search for movies, series, actors..."
              className="w-full px-6 py-4 rounded-xl text-gray-800 text-lg focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all shadow-lg"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="w-5 h-5" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 bg-white bg-opacity-10 rounded-xl p-4 backdrop-blur-sm animate-fadeIn">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Genre</label>
                  <select
                    value={filterGenre}
                    onChange={(e) => setFilterGenre(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  >
                    {genres.map(genre => (
                      <option key={genre} value={genre}>{genre === 'all' ? 'All Genres' : genre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Year</label>
                  <select
                    value={filterYear}
                    onChange={(e) => setFilterYear(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  >
                    {years.map(year => (
                      <option key={year} value={year}>{year === 'all' ? 'All Years' : year}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mb-4"></div>
            <p className="text-gray-600 text-lg">Loading movies...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <Film className="w-24 h-24 mx-auto text-gray-300 mb-4" />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">{error}</h3>
            <p className="text-gray-500">Try searching for something else</p>
          </div>
        ) : filteredMovies.length > 0 ? (
          <div>
            <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-2xl font-bold text-gray-800">
                <span className="text-indigo-600">{filteredMovies.length}</span> Movies Found
              </h2>
              {totalResults > 10 && (
                <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow">
                  Page {page} • Total Results: {totalResults}
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </div>
            
            {totalResults > 10 && (
              <div className="mt-8 flex justify-center gap-3 flex-wrap">
                <button
                  onClick={() => searchMovies(searchTerm, page - 1)}
                  disabled={page === 1 || loading}
                  className="px-6 py-3 bg-white rounded-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold text-gray-700"
                >
                  Previous
                </button>
                <span className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-lg font-semibold">
                  Page {page}
                </span>
                <button
                  onClick={() => searchMovies(searchTerm, page + 1)}
                  disabled={page * 10 >= totalResults || loading}
                  className="px-6 py-3 bg-white rounded-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold text-gray-700"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <Film className="w-24 h-24 mx-auto text-gray-300 mb-4" />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">Start Your Search</h3>
            <p className="text-gray-500">Search for your favorite movies and rate them!</p>
          </div>
        )}
      </main>

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </div>
  );
};

export default MovieRatingApp;