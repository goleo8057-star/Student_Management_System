import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Clapperboard, Film, Search, Star, X } from 'lucide-react'
import { backdropUrl, posterUrl, tmdb, yearOf } from '../services/tmdb'

const categories = [
  ['trending', 'Trending'], ['popular', 'Popular'], ['top_rated', 'Top rated'], ['upcoming', 'Upcoming'],
]

function Poster({ movie, onClick, compact = false }) {
  const [failed, setFailed] = useState(false)
  return <button className={`movie-poster ${compact ? 'movie-poster-compact' : ''}`} onClick={() => onClick(movie)} aria-label={`View details for ${movie.title || movie.name}`}>
    {movie.poster_path && !failed
      ? <img src={posterUrl(movie.poster_path)} alt={`${movie.title || movie.name} poster`} loading="lazy" onError={() => setFailed(true)} />
      : <span className="movie-poster-fallback"><Film size={28}/><b>{movie.title || movie.name}</b></span>}
    <span className="movie-poster-shade" />
    <span className="movie-poster-rating"><Star size={13} fill="currentColor"/> {movie.vote_average ? movie.vote_average.toFixed(1) : 'NR'}</span>
    <span className="movie-poster-hover"><b>{movie.title || movie.name}</b><small>{yearOf(movie.release_date)}</small></span>
  </button>
}

function MovieDetails({ movie, onClose, onSelect }) {
  const [details, setDetails] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError(''); setDetails(null)
    tmdb(`/movie/${movie.id}`, { append_to_response: 'credits,videos,recommendations' }, controller.signal)
      .then(setDetails).catch(e => { if (e.name !== 'AbortError') setError(e.message) }).finally(() => setLoading(false))
    return () => controller.abort()
  }, [movie.id])
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('movie-detail-open')
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('movie-detail-open') }
  }, [onClose])

  const director = details?.credits?.crew?.find(person => person.job === 'Director')?.name || '—'
  const trailer = details?.videos?.results?.find(video => video.site === 'YouTube' && ['Trailer', 'Teaser'].includes(video.type))
  const cast = details?.credits?.cast?.slice(0, 8) || []
  const genres = details?.genres?.map(g => g.name).join(' · ') || '—'
  return <div className="movie-detail-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="movie-detail" role="dialog" aria-modal="true" aria-label={`${movie.title} movie details`}>
      <button className="movie-detail-close" onClick={onClose} aria-label="Close movie details"><X size={20}/></button>
      <div className="movie-detail-hero" style={details?.backdrop_path ? { backgroundImage: `linear-gradient(90deg,#101014 8%,#101014db 48%,#10101445),linear-gradient(0deg,#101014,transparent 70%),url(${backdropUrl(details.backdrop_path)})` } : undefined}>
        <button className="movie-back-link" onClick={onClose}><ArrowLeft size={16}/> Back to movies</button>
        <div className="movie-detail-intro">
          <div className="movie-detail-poster">{movie.poster_path ? <img src={posterUrl(movie.poster_path)} alt={`${movie.title} poster`}/> : <Film/>}</div>
          <div className="movie-detail-title"><span className="movie-kicker">FEATURE PRESENTATION</span><h2>{details?.title || movie.title}</h2>
            <p className="movie-detail-meta"><span>{yearOf(details?.release_date || movie.release_date)}</span><span>·</span><span>{details?.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : 'Runtime unavailable'}</span><span>·</span><span>{details?.original_language?.toUpperCase() || '—'}</span></p>
            <div className="movie-detail-rating"><Star size={17} fill="currentColor"/><b>{details?.vote_average ? details.vote_average.toFixed(1) : movie.vote_average?.toFixed(1) || 'NR'}</b><span>/ 10 TMDB</span></div>
          </div>
        </div>
      </div>
      <div className="movie-detail-body">
        {loading && <div className="movie-inline-loading">Loading film details…</div>}
        {error && <p className="movie-error" role="alert">{error}</p>}
        {details && <>
          <div className="movie-detail-columns"><div><span className="movie-kicker">THE STORY</span><p className="movie-overview">{details.overview || 'A synopsis has not been added yet.'}</p></div>
            <dl className="movie-facts"><div><dt>Genre</dt><dd>{genres}</dd></div><div><dt>Director</dt><dd>{director}</dd></div><div><dt>Release date</dt><dd>{details.release_date || '—'}</dd></div><div><dt>Language</dt><dd>{details.spoken_languages?.map(language => language.english_name).join(', ') || '—'}</dd></div></dl>
          </div>
          {cast.length > 0 && <section className="movie-detail-section"><h3>Cast</h3><div className="movie-cast-list">{cast.map(person => <div className="movie-cast-person" key={person.cast_id || person.id}><b>{person.name}</b><small>{person.character || 'Cast'}</small></div>)}</div></section>}
          {trailer && <section className="movie-detail-section"><h3>Official trailer</h3><div className="movie-trailer"><iframe src={`https://www.youtube-nocookie.com/embed/${trailer.key}`} title={`${details.title} ${trailer.type}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div></section>}
          {details.recommendations?.results?.length > 0 && <section className="movie-detail-section"><h3>More like this</h3><div className="movie-recommendations">{details.recommendations.results.slice(0, 6).map(item => <Poster key={item.id} movie={item} compact onClick={onSelect}/>)}</div></section>}
        </>}
      </div>
    </section>
  </div>
}

export default function MovieDiscovery({ onCampus }) {
  const [category, setCategory] = useState('trending')
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMovie, setSelectedMovie] = useState(null)
  const inputRef = useRef(null)
  const title = useMemo(() => submittedQuery ? `Results for “${submittedQuery}”` : categories.find(([key]) => key === category)?.[1], [category, submittedQuery])

  useEffect(() => {
    const controller = new AbortController()
    tmdb('/genre/movie/list', { language: 'en-US' }, controller.signal).then(data => setGenres(data.genres || [])).catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    const endpoint = submittedQuery ? '/search/movie'
      : genre ? '/discover/movie'
      : category === 'trending' ? '/trending/movie/week'
      : `/movie/${category}`
    const params = { page, language: 'en-US', include_adult: false }
    if (submittedQuery) params.query = submittedQuery
    if (genre) params.with_genres = genre
    tmdb(endpoint, params, controller.signal).then(data => {
      setMovies(current => page === 1 ? (data.results || []) : [...current, ...(data.results || [])])
      setTotalPages(Math.min(data.total_pages || 1, 500))
    }).catch(e => { if (e.name !== 'AbortError') { setError(e.message); if (page === 1) setMovies([]) } }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [category, genre, page, submittedQuery, retry])

  function search(event) { event.preventDefault(); setPage(1); setGenre(''); setSubmittedQuery(query.trim()) }
  function chooseCategory(value) { setCategory(value); setGenre(''); setSubmittedQuery(''); setQuery(''); setPage(1) }
  function chooseGenre(value) { setGenre(value); setSubmittedQuery(''); setQuery(''); setPage(1) }
  function reset() { setError(''); setPage(1); setGenre(''); setSubmittedQuery(''); setQuery(''); chooseCategory('trending') }
  function chooseMovie(movie) { setSelectedMovie(movie) }

  return <main className="movie-app">
    <header className="movie-nav"><a href="/movies" className="movie-brand" onClick={event => event.preventDefault()}><span className="movie-brand-mark"><Clapperboard size={20}/></span><span><b>FRAME</b><small>MOVIE DISCOVERY</small></span></a>
      <nav><a href="#catalog">Discover</a><a href="#catalog">Movies</a><button onClick={onCampus}><ArrowLeft size={14}/> CampusFlow</button></nav>
    </header>
    <section className="movie-hero">
      <div className="movie-hero-copy"><span className="movie-kicker"><i/> YOUR NEXT GREAT WATCH</span><h1>Stories worth<br/><em>staying in for.</em></h1><p>Explore the films people are talking about, find your next favorite, and dive into every story.</p>
        <form className="movie-search" onSubmit={search}><Search size={19}/><input ref={inputRef} aria-label="Search movies" placeholder="Search movies, titles, stories…" value={query} onChange={event => setQuery(event.target.value)}/>{query && <button type="button" onClick={() => { setQuery(''); setSubmittedQuery(''); inputRef.current?.focus() }} aria-label="Clear search"><X size={16}/></button>}<button className="movie-search-submit" type="submit">Search</button></form>
        <div className="movie-hero-note"><Star size={14} fill="currentColor"/> Handpicked from TMDB's movie universe</div>
      </div>
      <div className="movie-hero-art" aria-hidden="true"><div className="movie-hero-art-glow"/><div className="movie-hero-orbit"/><div className="movie-hero-frame"><Clapperboard size={62}/><span>NOW<br/>SHOWING</span></div><div className="movie-hero-stars">✦　✦　✧</div></div>
    </section>
    <section className="movie-catalog" id="catalog">
      <div className="movie-catalog-heading"><div><span className="movie-kicker">THE BIG SCREEN, BROWSER-SIZED</span><h2>{title}</h2><p>Find a film for whatever kind of night you have in mind.</p></div><div className="movie-sort-note"><span className="movie-live-dot"/> LIVE FROM TMDB</div></div>
      <div className="movie-category-row" role="tablist" aria-label="Movie categories">{categories.map(([value, label]) => <button key={value} role="tab" aria-selected={!submittedQuery && category === value && !genre} className={!submittedQuery && category === value && !genre ? 'is-active' : ''} onClick={() => chooseCategory(value)}>{label}</button>)}</div>
      <div className="movie-filter-row"><span>Browse genre</span><select value={genre} onChange={event => chooseGenre(event.target.value)} aria-label="Filter movies by genre"><option value="">All genres</option>{genres.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select>{(submittedQuery || genre) && <button className="movie-clear-filter" onClick={reset}>Clear filters <X size={13}/></button>}</div>
      {error && <div className="movie-error-panel" role="alert"><b>We couldn't load the films.</b><p>{error}</p><button onClick={() => { setLoading(true); setRetry(value => value + 1) }}>Try again <ArrowRight size={15}/></button></div>}
      {loading && movies.length === 0 && <div className="movie-grid" aria-label="Loading movies">{Array.from({ length: 12 }, (_, index) => <div className="movie-skeleton" key={index}><div/><span/><i/></div>)}</div>}
      {!loading && !error && movies.length === 0 && <div className="movie-empty"><Film size={30}/><h3>No films found</h3><p>Try another title or clear your filters to browse all movies.</p><button onClick={reset}>Explore trending films</button></div>}
      <div className="movie-grid">{movies.map((movie, index) => <article className="movie-card" key={`${movie.id}-${index}`} style={{ '--movie-index': index % 12 }}><Poster movie={movie} onClick={chooseMovie}/><button className="movie-card-title" onClick={() => chooseMovie(movie)}>{movie.title || movie.name}</button><div className="movie-card-meta"><span>{yearOf(movie.release_date)}</span><span><Star size={12} fill="currentColor"/> {movie.vote_average ? movie.vote_average.toFixed(1) : 'NR'}</span></div></article>)}</div>
      {loading && movies.length > 0 && <div className="movie-loading-more">Loading more films…</div>}
      {!error && !loading && page < totalPages && movies.length > 0 && <button className="movie-load-more" onClick={() => setPage(current => current + 1)}>Load more films <ArrowDown size={16}/></button>}
    </section>
    <footer className="movie-footer"><span>FRAME · Discover your next favorite</span><a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">Movie data and images by TMDB</a></footer>
    <div className="movie-tmdb-attribution">This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
    {selectedMovie && <MovieDetails movie={selectedMovie} onClose={() => setSelectedMovie(null)} onSelect={chooseMovie}/>}
  </main>
}
