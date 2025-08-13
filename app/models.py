from sqlmodel import SQLModel, Field, Relationship, JSON, Column
from datetime import datetime
from typing import Optional, List, Dict, Any
from decimal import Decimal


# Persistent models (stored in database)
class Genre(SQLModel, table=True):
    """Genre model for categorizing movies and TV series"""

    __tablename__ = "genres"  # type: ignore[assignment]

    id: Optional[int] = Field(default=None, primary_key=True)
    tmdb_id: int = Field(unique=True, description="TMDb genre ID")
    name: str = Field(max_length=100, description="Genre name (e.g., Action, Horror)")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships (will be defined after link models are created)


class Movie(SQLModel, table=True):
    """Movie model for storing movie data from TMDb API"""

    __tablename__ = "movies"  # type: ignore[assignment]

    id: Optional[int] = Field(default=None, primary_key=True)
    tmdb_id: int = Field(unique=True, description="TMDb movie ID")
    title: str = Field(max_length=500, description="Movie title")
    original_title: Optional[str] = Field(
        default=None, max_length=500, description="Original title in original language"
    )
    overview: Optional[str] = Field(default=None, description="Movie plot summary")
    tagline: Optional[str] = Field(default=None, max_length=500, description="Movie tagline")

    # Release and rating info
    release_date: Optional[datetime] = Field(default=None, description="Movie release date")
    runtime: Optional[int] = Field(default=None, description="Runtime in minutes")
    vote_average: Optional[Decimal] = Field(default=Decimal("0"), description="TMDb rating average")
    vote_count: Optional[int] = Field(default=0, description="Number of votes on TMDb")
    popularity: Optional[Decimal] = Field(default=Decimal("0"), description="TMDb popularity score")

    # Media and language info
    poster_path: Optional[str] = Field(default=None, max_length=500, description="TMDb poster image path")
    backdrop_path: Optional[str] = Field(default=None, max_length=500, description="TMDb backdrop image path")
    original_language: Optional[str] = Field(default=None, max_length=10, description="Original language code")
    adult: bool = Field(default=False, description="Adult content flag")

    # Production info
    budget: Optional[int] = Field(default=None, description="Movie budget in USD")
    revenue: Optional[int] = Field(default=None, description="Movie revenue in USD")
    status: Optional[str] = Field(default=None, max_length=50, description="Release status")

    # Additional metadata stored as JSON
    production_companies: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    production_countries: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    spoken_languages: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))

    # System fields
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_featured: bool = Field(default=False, description="Featured content flag")

    # Relationships (will be defined after link models are created)


class TVSeries(SQLModel, table=True):
    """TV Series model for storing TV series data from TMDb API"""

    __tablename__ = "tv_series"  # type: ignore[assignment]

    id: Optional[int] = Field(default=None, primary_key=True)
    tmdb_id: int = Field(unique=True, description="TMDb TV series ID")
    name: str = Field(max_length=500, description="TV series name")
    original_name: Optional[str] = Field(default=None, max_length=500, description="Original name in original language")
    overview: Optional[str] = Field(default=None, description="TV series plot summary")
    tagline: Optional[str] = Field(default=None, max_length=500, description="TV series tagline")

    # Air dates and episodes info
    first_air_date: Optional[datetime] = Field(default=None, description="First air date")
    last_air_date: Optional[datetime] = Field(default=None, description="Last air date")
    number_of_episodes: Optional[int] = Field(default=0, description="Total number of episodes")
    number_of_seasons: Optional[int] = Field(default=0, description="Total number of seasons")
    episode_run_time: Optional[List[int]] = Field(
        default=[], sa_column=Column(JSON), description="Episode runtime in minutes"
    )

    # Rating and popularity
    vote_average: Optional[Decimal] = Field(default=Decimal("0"), description="TMDb rating average")
    vote_count: Optional[int] = Field(default=0, description="Number of votes on TMDb")
    popularity: Optional[Decimal] = Field(default=Decimal("0"), description="TMDb popularity score")

    # Media and language info
    poster_path: Optional[str] = Field(default=None, max_length=500, description="TMDb poster image path")
    backdrop_path: Optional[str] = Field(default=None, max_length=500, description="TMDb backdrop image path")
    original_language: Optional[str] = Field(default=None, max_length=10, description="Original language code")
    adult: bool = Field(default=False, description="Adult content flag")

    # Status and type info
    status: Optional[str] = Field(default=None, max_length=50, description="Series status (e.g., Ended, Returning)")
    type: Optional[str] = Field(default=None, max_length=50, description="Series type (e.g., Scripted, Documentary)")
    in_production: bool = Field(default=False, description="Currently in production flag")

    # Additional metadata stored as JSON
    production_companies: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    production_countries: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    spoken_languages: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    networks: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))
    created_by: Optional[List[Dict[str, Any]]] = Field(default=[], sa_column=Column(JSON))

    # System fields
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_featured: bool = Field(default=False, description="Featured content flag")

    # Relationships (will be defined after link models are created)


class MovieGenre(SQLModel, table=True):
    """Many-to-many relationship between movies and genres"""

    __tablename__ = "movie_genres"  # type: ignore[assignment]

    movie_id: Optional[int] = Field(default=None, foreign_key="movies.id", primary_key=True)
    genre_id: Optional[int] = Field(default=None, foreign_key="genres.id", primary_key=True)


class TVSeriesGenre(SQLModel, table=True):
    """Many-to-many relationship between TV series and genres"""

    __tablename__ = "tv_series_genres"  # type: ignore[assignment]

    tv_series_id: Optional[int] = Field(default=None, foreign_key="tv_series.id", primary_key=True)
    genre_id: Optional[int] = Field(default=None, foreign_key="genres.id", primary_key=True)


# Add relationships after all models are defined
Genre.movies = Relationship(back_populates="genres", link_model=MovieGenre)
Genre.tv_series = Relationship(back_populates="genres", link_model=TVSeriesGenre)
Movie.genres = Relationship(back_populates="movies", link_model=MovieGenre)
TVSeries.genres = Relationship(back_populates="tv_series", link_model=TVSeriesGenre)


class SearchHistory(SQLModel, table=True):
    """Search history for analytics and user experience"""

    __tablename__ = "search_history"  # type: ignore[assignment]

    id: Optional[int] = Field(default=None, primary_key=True)
    query: str = Field(max_length=500, description="Search query")
    search_type: str = Field(max_length=20, description="Type: movie, tv, or multi")
    results_count: int = Field(default=0, description="Number of results returned")
    ip_address: Optional[str] = Field(default=None, max_length=45, description="User IP address")
    user_agent: Optional[str] = Field(default=None, max_length=1000, description="User agent string")
    created_at: datetime = Field(default_factory=datetime.utcnow)


class FeaturedContent(SQLModel, table=True):
    """Featured content for homepage and promotional sections"""

    __tablename__ = "featured_content"  # type: ignore[assignment]

    id: Optional[int] = Field(default=None, primary_key=True)
    content_type: str = Field(max_length=10, description="Type: movie or tv")
    content_id: int = Field(description="ID of the movie or TV series")
    title: str = Field(max_length=500, description="Display title")
    description: Optional[str] = Field(default=None, description="Featured content description")
    image_url: Optional[str] = Field(default=None, max_length=1000, description="Featured image URL")
    position: int = Field(default=0, description="Display order position")
    is_active: bool = Field(default=True, description="Active status")
    start_date: Optional[datetime] = Field(default=None, description="Feature start date")
    end_date: Optional[datetime] = Field(default=None, description="Feature end date")
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Non-persistent schemas (for validation, forms, API requests/responses)
class MovieCreate(SQLModel, table=False):
    """Schema for creating movies from TMDb data"""

    tmdb_id: int
    title: str = Field(max_length=500)
    original_title: Optional[str] = Field(default=None, max_length=500)
    overview: Optional[str] = Field(default=None)
    tagline: Optional[str] = Field(default=None, max_length=500)
    release_date: Optional[datetime] = Field(default=None)
    runtime: Optional[int] = Field(default=None)
    vote_average: Optional[Decimal] = Field(default=Decimal("0"))
    vote_count: Optional[int] = Field(default=0)
    popularity: Optional[Decimal] = Field(default=Decimal("0"))
    poster_path: Optional[str] = Field(default=None, max_length=500)
    backdrop_path: Optional[str] = Field(default=None, max_length=500)
    original_language: Optional[str] = Field(default=None, max_length=10)
    adult: bool = Field(default=False)
    budget: Optional[int] = Field(default=None)
    revenue: Optional[int] = Field(default=None)
    status: Optional[str] = Field(default=None, max_length=50)
    production_companies: Optional[List[Dict[str, Any]]] = Field(default=[])
    production_countries: Optional[List[Dict[str, Any]]] = Field(default=[])
    spoken_languages: Optional[List[Dict[str, Any]]] = Field(default=[])


class TVSeriesCreate(SQLModel, table=False):
    """Schema for creating TV series from TMDb data"""

    tmdb_id: int
    name: str = Field(max_length=500)
    original_name: Optional[str] = Field(default=None, max_length=500)
    overview: Optional[str] = Field(default=None)
    tagline: Optional[str] = Field(default=None, max_length=500)
    first_air_date: Optional[datetime] = Field(default=None)
    last_air_date: Optional[datetime] = Field(default=None)
    number_of_episodes: Optional[int] = Field(default=0)
    number_of_seasons: Optional[int] = Field(default=0)
    episode_run_time: Optional[List[int]] = Field(default=[])
    vote_average: Optional[Decimal] = Field(default=Decimal("0"))
    vote_count: Optional[int] = Field(default=0)
    popularity: Optional[Decimal] = Field(default=Decimal("0"))
    poster_path: Optional[str] = Field(default=None, max_length=500)
    backdrop_path: Optional[str] = Field(default=None, max_length=500)
    original_language: Optional[str] = Field(default=None, max_length=10)
    adult: bool = Field(default=False)
    status: Optional[str] = Field(default=None, max_length=50)
    type: Optional[str] = Field(default=None, max_length=50)
    in_production: bool = Field(default=False)
    production_companies: Optional[List[Dict[str, Any]]] = Field(default=[])
    production_countries: Optional[List[Dict[str, Any]]] = Field(default=[])
    spoken_languages: Optional[List[Dict[str, Any]]] = Field(default=[])
    networks: Optional[List[Dict[str, Any]]] = Field(default=[])
    created_by: Optional[List[Dict[str, Any]]] = Field(default=[])


class GenreCreate(SQLModel, table=False):
    """Schema for creating genres from TMDb data"""

    tmdb_id: int
    name: str = Field(max_length=100)


class SearchRequest(SQLModel, table=False):
    """Schema for search requests"""

    query: str = Field(max_length=500, min_length=1)
    search_type: str = Field(default="multi", regex="^(movie|tv|multi)$")
    page: int = Field(default=1, ge=1)
    include_adult: bool = Field(default=False)


class SearchResponse(SQLModel, table=False):
    """Schema for search responses"""

    query: str
    search_type: str
    page: int
    total_pages: int
    total_results: int
    results: List[Dict[str, Any]]


class FeaturedContentCreate(SQLModel, table=False):
    """Schema for creating featured content"""

    content_type: str = Field(regex="^(movie|tv)$")
    content_id: int
    title: str = Field(max_length=500)
    description: Optional[str] = Field(default=None)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    position: int = Field(default=0)
    start_date: Optional[datetime] = Field(default=None)
    end_date: Optional[datetime] = Field(default=None)


class FeaturedContentUpdate(SQLModel, table=False):
    """Schema for updating featured content"""

    title: Optional[str] = Field(default=None, max_length=500)
    description: Optional[str] = Field(default=None)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    position: Optional[int] = Field(default=None)
    is_active: Optional[bool] = Field(default=None)
    start_date: Optional[datetime] = Field(default=None)
    end_date: Optional[datetime] = Field(default=None)


class ContentFilter(SQLModel, table=False):
    """Schema for filtering content"""

    genre_ids: Optional[List[int]] = Field(default=[])
    year: Optional[int] = Field(default=None)
    sort_by: str = Field(default="popularity", regex="^(popularity|vote_average|release_date|title)$")
    sort_order: str = Field(default="desc", regex="^(asc|desc)$")
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=20, ge=1, le=100)
    include_adult: bool = Field(default=False)
