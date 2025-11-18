import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { Store, PaginatedResponse } from '../../types';
import { getErrorMessage } from '../../utils/validation';
import './AdminStores.css';

const AdminStores: React.FC = () => {
  const navigate = useNavigate();
  const [stores, setStores] = useState<PaginatedResponse<Store> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadStores();
  }, [page, sortBy, sortOrder]);

  const loadStores = async () => {
    try {
      setIsLoading(true);
      const params: any = {
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      
      if (search) params.search = search;

      const data = await adminService.listStores(params);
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

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const renderRating = (rating?: number | string) => {
    const numRating = Number(rating);
    if (!rating || numRating === 0) return <span className="no-rating">No ratings yet</span>;
    return (
      <span className="rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} width="16" height="16" viewBox="0 0 24 24" fill={star <= Math.round(numRating) ? '#10B981' : '#D1D5DB'} style={{ marginRight: '2px' }}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        ))}
        <span style={{ marginLeft: '8px' }}>{numRating.toFixed(1)}</span>
      </span>
    );
  };

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="admin-stores">
      <div className="page-header">
        <h1>Store Management</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/stores/create')}>
          + Create Store
        </button>
      </div>

      <div className="filters-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search by name or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </div>

      {isLoading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : stores && stores.data.length > 0 ? (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} className="sortable">
                    Store Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Address</th>
                  <th>Owner</th>
                  <th>Rating</th>
                  <th onClick={() => handleSort('created_at')} className="sortable">
                    Created {sortBy === 'created_at' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {stores.data.map((store) => (
                  <tr key={store.id}>
                    <td><strong>{store.name}</strong></td>
                    <td>{store.address}</td>
                    <td>
                      {store.owner_name}<br />
                      <small>{store.owner_email}</small>
                    </td>
                    <td>{renderRating(store.average_rating)}</td>
                    <td>{new Date(store.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              Page {page} of {stores.totalPages} ({stores.total} total)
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
    </div>
  );
};

export default AdminStores;
