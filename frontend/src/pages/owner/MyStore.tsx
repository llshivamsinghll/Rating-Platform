import React, { useEffect, useState } from 'react';
import { ratingService } from '../../services/ratingService';
import { Rating } from '../../types';
import { getErrorMessage } from '../../utils/validation';
import './MyStore.css';

interface StoreData {
  store: {
    id: number;
    name: string;
    address: string;
    average_rating: number | string; // Can be string from backend (already formatted)
  };
  ratings: Rating[];
}

const MyStore: React.FC = () => {
  const [storeData, setStoreData] = useState<StoreData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStoreRatings();
  }, []);

  const loadStoreRatings = async () => {
    try {
      setIsLoading(true);
      const data = await ratingService.getMyStoreRatings();
      setStoreData(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={`star ${star <= rating ? 'filled' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill={star <= rating ? '#10B981' : '#D1D5DB'}>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </span>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!storeData) {
    return <div className="no-data">No store data available</div>;
  }

  const { store, ratings } = storeData;

  return (
    <div className="my-store">
      <div className="store-header">
        <h1>{store.name}</h1>
        <p className="store-address">{store.address}</p>
      </div>

      <div className="store-stats">
        <div className="stat-card primary">
          <div className="stat-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="#10B981">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Average Rating</h3>
            <div className="rating-display">
              {renderStars(Math.round(Number(store.average_rating) || 0))}
              <p className="stat-number">
                {store.average_rating && Number(store.average_rating) > 0 ? Number(store.average_rating).toFixed(2) : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="#4B5563">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Ratings</h3>
            <p className="stat-number">{ratings.length}</p>
          </div>
        </div>
      </div>

      <div className="ratings-section">
        <h2>Customer Ratings</h2>
        
        {ratings.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Rating</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {ratings.map((rating) => (
                  <tr key={rating.id}>
                    <td><strong>{rating.user_name}</strong></td>
                    <td>{rating.user_email}</td>
                    <td>
                      <div className="rating-cell">
                        {renderStars(rating.rating)}
                        <span className="rating-number">{rating.rating}</span>
                      </div>
                    </td>
                    <td>{new Date(rating.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-data">No ratings yet. Encourage your customers to rate your store!</div>
        )}
      </div>
    </div>
  );
};

export default MyStore;
