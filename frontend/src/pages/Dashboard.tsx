import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { sweetService } from '../services/api';
import type { Sweet, CreateSweetDto } from '../types';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);

  const [newSweet, setNewSweet] = useState<CreateSweetDto>({
    name: '',
    category: '',
    price: 0,
    quantity: 0,
  });

  useEffect(() => {
    loadSweets();
  }, []);

  const loadSweets = async () => {
    try {
      setLoading(true);
      const data = await sweetService.getAll();
      setSweets(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load sweets');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchQuery) params.q = searchQuery;
      if (categoryFilter) params.category = categoryFilter;
      if (minPrice) params.minPrice = parseFloat(minPrice);
      if (maxPrice) params.maxPrice = parseFloat(maxPrice);

      const data = await sweetService.search(params);
      setSweets(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (id: number) => {
    try {
      await sweetService.purchase(id);
      await loadSweets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Purchase failed');
    }
  };

  const handleAddSweet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sweetService.create(newSweet);
      setShowAddForm(false);
      setNewSweet({ name: '', category: '', price: 0, quantity: 0 });
      await loadSweets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add sweet');
    }
  };

  const handleUpdateSweet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSweet) return;

    try {
      await sweetService.update(editingSweet.id, {
        name: editingSweet.name,
        category: editingSweet.category,
        price: editingSweet.price,
        quantity: editingSweet.quantity,
      });
      setEditingSweet(null);
      await loadSweets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update sweet');
    }
  };

  const handleDeleteSweet = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this sweet?')) return;

    try {
      await sweetService.delete(id);
      await loadSweets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete sweet');
    }
  };

  const handleRestock = async (id: number) => {
    const quantity = prompt('Enter quantity to add:');
    if (!quantity || isNaN(parseInt(quantity))) return;

    try {
      await sweetService.restock(id, parseInt(quantity));
      await loadSweets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Restock failed');
    }
  };

  const categories = Array.from(new Set(sweets.map((s) => s.category)));

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🍬 Sweet Shop Management</h1>
        <div className="header-actions">
          <span className="user-info">Welcome, {user?.username}!</span>
          {isAdmin && <span className="admin-badge">Admin</span>}
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="search-filters">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search sweets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} className="btn-search">
              Search
            </button>
            <button onClick={loadSweets} className="btn-reset">
              Reset
            </button>
          </div>

          <div className="filters">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              step="0.01"
            />

            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              step="0.01"
            />
          </div>

          {isAdmin && (
            <button onClick={() => setShowAddForm(true)} className="btn-add">
              + Add New Sweet
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {showAddForm && (
          <div className="modal">
            <div className="modal-content">
              <h2>Add New Sweet</h2>
              <form onSubmit={handleAddSweet}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newSweet.name}
                  onChange={(e) => setNewSweet({ ...newSweet, name: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newSweet.category}
                  onChange={(e) => setNewSweet({ ...newSweet, category: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newSweet.price}
                  onChange={(e) => setNewSweet({ ...newSweet, price: parseFloat(e.target.value) })}
                  step="0.01"
                  min="0"
                  required
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={newSweet.quantity}
                  onChange={(e) => setNewSweet({ ...newSweet, quantity: parseInt(e.target.value) })}
                  min="0"
                  required
                />
                <div className="modal-actions">
                  <button type="submit" className="btn-primary">
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {editingSweet && (
          <div className="modal">
            <div className="modal-content">
              <h2>Edit Sweet</h2>
              <form onSubmit={handleUpdateSweet}>
                <input
                  type="text"
                  placeholder="Name"
                  value={editingSweet.name}
                  onChange={(e) => setEditingSweet({ ...editingSweet, name: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={editingSweet.category}
                  onChange={(e) => setEditingSweet({ ...editingSweet, category: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={editingSweet.price}
                  onChange={(e) => setEditingSweet({ ...editingSweet, price: parseFloat(e.target.value) })}
                  step="0.01"
                  min="0"
                  required
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={editingSweet.quantity}
                  onChange={(e) => setEditingSweet({ ...editingSweet, quantity: parseInt(e.target.value) })}
                  min="0"
                  required
                />
                <div className="modal-actions">
                  <button type="submit" className="btn-primary">
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSweet(null)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading sweets...</div>
        ) : (
          <div className="sweets-grid">
            {sweets.length === 0 ? (
              <div className="no-sweets">No sweets found</div>
            ) : (
              sweets.map((sweet) => (
                <div key={sweet.id} className="sweet-card">
                  <h3>{sweet.name}</h3>
                  <p className="category">{sweet.category}</p>
                  <p className="price">${sweet.price.toFixed(2)}</p>
                  <p className={`quantity ${sweet.quantity === 0 ? 'out-of-stock' : ''}`}>
                    Stock: {sweet.quantity}
                  </p>
                  <button
                    onClick={() => handlePurchase(sweet.id)}
                    disabled={sweet.quantity === 0}
                    className="btn-purchase"
                  >
                    Purchase
                  </button>
                  {isAdmin && (
                    <div className="admin-actions">
                      <button
                        onClick={() => setEditingSweet(sweet)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleRestock(sweet.id)}
                        className="btn-restock"
                      >
                        Restock
                      </button>
                      <button
                        onClick={() => handleDeleteSweet(sweet.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
