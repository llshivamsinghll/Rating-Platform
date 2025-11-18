import React, { useEffect, useState } from 'react';
import { storeService } from '../../services/storeService';
import { ratingService } from '../../services/ratingService';
import { Store, PaginatedResponse } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { validateRating, getErrorMessage } from '../../utils/validation';
import './StoreList.css';

const StoreList: React.FC = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<PaginatedResponse<Store> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  
  // Rating modal
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState('');

  useEffect(() => {
    loadStores();
  }, [page, search]);

  const loadStores = async () => {
    try {
      setIsLoading(true);
      const params: any = {
        page,
        limit: 12,
      };
      
      if (search) params.search = search;

      const data = await storeService.listStores(params);
      setStores(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadStores();
  };

  const openRatingModal = (store: Store) => {
    setSelectedStore(store);
    setRatingValue(store.user_rating || 5);
    setRatingError('');
  };

  const closeRatingModal = () => {
    setSelectedStore(null);
    setRatingValue(5);
    setRatingError('');
  };

  const handleRatingSubmit = async () => {
    if (!selectedStore) return;

    const validationError = validateRating(ratingValue);
    if (validationError) {
      setRatingError(validationError);
      return;
    }

    setIsSubmittingRating(true);
    try {
      if (selectedStore.user_rating_id) {
        // Update existing rating using the rating ID
        await ratingService.updateRating(selectedStore.user_rating_id, ratingValue);
      } else {
        // Submit new rating using the store ID
        await ratingService.submitRating(selectedStore.id, ratingValue);
      }
      
      // Close modal first for better UX
      closeRatingModal();
      
      // Force reload to get fresh data from backend
      await loadStores();
    } catch (err) {
      setRatingError(getErrorMessage(err));
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, onChange?: (value: number) => void) => {
    // Ensure rating is a valid number
    const validRating = Number(rating) || 0;
    
    const handleStarClick = (starValue: number) => {
      if (interactive && onChange) {
        onChange(starValue);
      }
    };
    
    return (
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star ${star <= validRating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleStarClick(star);
            }}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
          >
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill={star <= validRating ? '#10B981' : '#D1D5DB'}
              style={{ pointerEvents: 'none' }}
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </span>
        ))}
      </div>
    );
  };

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="store-list">
      <h1>Browse Stores</h1>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search by store name or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {isLoading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : stores && stores.data && stores.data.length > 0 ? (
        <>
          <div className="stores-grid">
            {stores.data.map((store) => (
              <div key={store.id} className="store-card">
                  <h3>{store.name}</h3>
                  <p className="store-address">{store.address}</p>
                  
                  <div className="store-rating">
                    <div className="rating-display">
                      {renderStars(Math.round(Number(store.average_rating) || 0))}
                      <span className="rating-text">
                        {store.average_rating && Number(store.average_rating) > 0 ? Number(store.average_rating).toFixed(1) : 'No ratings'}
                      </span>
                    </div>
                    
                    {user && (
                      <div className="user-rating-section">
                        {store.user_rating ? (
                          <div className="user-rating">
                            <small>Your rating:</small>
                            {renderStars(store.user_rating)}
                          </div>
                        ) : (
                          <small className="no-user-rating">You haven't rated this store</small>
                        )}
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => openRatingModal(store)}
                        >
                          {store.user_rating ? 'Update Rating' : 'Rate Store'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>

          <div className="pagination">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="btn btn-sm"
            >
              Previous
            </button>
            <span className="page-info">
              Page {page} of {stores.totalPages} ({stores.total} stores)
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === stores.totalPages}
              className="btn btn-sm"
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <div className="no-data">No stores found</div>
      )}

      {/* Rating Modal */}
      {selectedStore && (
        <div className="modal-overlay" onClick={closeRatingModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Rate {selectedStore.name}</h2>
            <p className="modal-subtitle">Select a rating from 1 to 5 stars</p>

            {ratingError && <div className="error-message">{ratingError}</div>}

            <div className="rating-selector">
              {renderStars(ratingValue, true, setRatingValue)}
              <p className="rating-value">Rating: {ratingValue}</p>
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-primary"
                onClick={handleRatingSubmit}
                disabled={isSubmittingRating}
              >
                {isSubmittingRating ? 'Submitting...' : 'Submit Rating'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={closeRatingModal}
                disabled={isSubmittingRating}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreList;
