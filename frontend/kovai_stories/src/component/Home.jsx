import React, { useState, useEffect } from 'react';
import Navbar from "./nav";
import "../styles/home.css";

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const apiUrl = 'http://localhost:8088/api/products';

        const fetchProducts = async () => {
            try {
                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error(`Connection failed! Server responded with status: ${response.status}`);
                }
                const data = await response.json();
                setProducts(data);
            } catch (err) {
                setError(err.message);
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);
    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loader-container">
                    <div className="loader"></div>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="error-container">
                    <h2 className="error-title">Failed to Load Products</h2>
                    <p className="error-message">{error}</p>
                    <p className="error-suggestion">Please make sure your Spring Boot backend server is running and the CORS policy is configured correctly.</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="main-content">
                <div className="product-grid">
                    {products.map(product => (
                        <div key={product.id} className="product-card">
                            <img
                                src={`data:${product.images.front.contentType};base64,${product.images.front.data.data}`}
                                alt={product.name}
                                className="product-image"
                            />
                            <div className="product-info">
                                <h3 className="product-name">{product.name}</h3>
                                <p className="product-brand">{product.brand}</p>
                                <p className="product-category">Category: {product.category}</p>
                                <div className="product-footer">
                                    <span className="product-price">₹{product.price}</span>
                                    <button className="add-to-cart-btn">Add to Cart</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Home;

