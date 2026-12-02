
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../Services1/api";

function Home() {
    const [url, setUrl] = useState("");
    const [shortUrl, setShortUrl] = useState("");
    const [urls, setUrls] = useState([]);

    const [loading, setLoading] = useState(false);
    const [fetchingUrls, setFetchingUrls] = useState(true);
    const [deletingCode, setDeletingCode] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate();

    // Fetch user's URLs
    const fetchMyUrls = useCallback(async () => {
        try {
            const response = await api.get("/my-urls");
            setUrls(response.data.urls || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to fetch your URLs."
            );
        } finally {
            setFetchingUrls(false);
        }
    }, []);

    useEffect(() => {
        fetchMyUrls();
    }, [fetchMyUrls]);

    // Shorten URL
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setShortUrl("");

        if (!url.trim()) {
            setError("Please enter a URL.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/shorten", {
                originalUrl: url.trim()
            });

            setShortUrl(response.data.shortUrl);
            setUrl("");
            setSuccess("Your shortened URL was created successfully!");

            await fetchMyUrls();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to shorten URL. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Copy URL
    const handleCopy = async (value) => {
        try {
            await navigator.clipboard.writeText(value);
            setError("");
            setSuccess("URL copied successfully!");
        } catch {
            setSuccess("");
            setError("Unable to copy URL. Please copy it manually.");
        }
    };

    // Delete URL
    const handleDelete = async (shortCode) => {
        if (!window.confirm("Are you sure you want to delete this URL?")) {
            return;
        }

        setError("");
        setSuccess("");
        setDeletingCode(shortCode);

        try {
            await api.delete(`/${shortCode}`);

            setUrls((previousUrls) =>
                previousUrls.filter(
                    (item) => item.shortCode !== shortCode
                )
            );

            setSuccess("URL deleted successfully!");

            if (shortUrl.endsWith(`/${shortCode}`)) {
                setShortUrl("");
            }

        } catch (error) {
    console.error("Delete URL Error:", error);
    console.error("Response:", error.response?.data);
    console.error("Status:", error.response?.status);

    setError(
        error.response?.data?.message ||
        error.message ||
        "Unable to delete URL."
    );
} finally {
    setDeletingCode(null);
}
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    return (
        <div className="app">

            <nav className="navbar">
                <Link to="/" className="logo">
                    <span className="logo-icon">↗</span>
                    <span>Yahiya</span>
                </Link>

                <div className="nav-actions">
                    <Link to="/" className="nav-link">
                        Home
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="logout-btn"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <main className="main-container" id="home">

                <div className="hero">

                    <span className="tagline">
                         URL SHORTENER
                    </span>

                    <h1>
                        Shorten your links.
                        <br />
                        <span>Share them easily.</span>
                    </h1>

                    <p className="description">
                        Make your long URLs short, simple and easy to share.
                        Create your shortened link in seconds.
                    </p>

                    <form
                        className="url-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="input-wrapper">
                            <span className="link-icon">🔗</span>

                            <input
                                type="url"
                                placeholder="Paste your long URL here..."
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="shorten-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="loading-content">
                                    <span className="spinner"></span>
                                    Shortening...
                                </span>
                            ) : (
                                <>Shorten URL <span>→</span></>
                            )}
                        </button>
                    </form>

                    {error && (
                        <div className="message-box error-message" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="message-box success-message" role="status">
                            {success}
                        </div>
                    )}

                    {shortUrl && (
                        <div className="result-box">
                            <div className="result-content">
                                <p>Your shortened URL</p>

                                <a
                                    href={shortUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {shortUrl}
                                </a>
                            </div>

                            <button
                                onClick={() => handleCopy(shortUrl)}
                                className="copy-btn"
                                type="button"
                            >
                                Copy
                            </button>
                        </div>
                    )}

                    <p className="small-text">
                        Fast • Simple • Easy to use
                    </p>

                </div>

                {/* Recent URLs */}
                <section className="recent-urls">

                    <div className="recent-header">
                        <div>
                            <h2>My Recent URLs</h2>
                            <p>Manage your shortened links</p>
                        </div>

                        <span className="url-count">
                            {urls.length} URLs
                        </span>
                    </div>

                    {fetchingUrls ? (
                        <div className="empty-message">
                            <span className="spinner"></span>
                            <p>Loading your URLs...</p>
                        </div>
                    ) : urls.length === 0 ? (
                        <div className="empty-message">
                            <p>You haven't created any shortened URLs yet.</p>
                            <span>Create your first short link above!</span>
                        </div>
                    ) : (
                        <div className="url-list">

                            {urls.map((item) => (
                                <div
                                    className="url-card"
                                    key={item._id}
                                >
                                    <div className="url-card-content">

                                        <p className="original-url">
                                            {item.originalUrl}
                                        </p>

                                        <a
                                            href={item.shortUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="short-url"
                                        >
                                            {item.shortUrl}
                                        </a>

                                        <div className="url-meta">
                                            <span>
                                                Clicks: {item.clicks}
                                            </span>

                                            <span>
                                                Created: {
                                                    new Date(
                                                        item.createdAt
                                                    ).toLocaleDateString()
                                                }
                                            </span>
                                        </div>
                                    </div>

                                    <div className="url-card-actions">

                                        <button
                                            className="copy-btn"
                                            type="button"
                                            onClick={() => handleCopy(item.shortUrl)}
                                        >
                                            Copy
                                        </button>

                                        <button
                                            className="delete-btn"
                                            type="button"
                                            disabled={deletingCode === item.shortCode}
                                            onClick={() => handleDelete(item.shortCode)}
                                        >
                                            {deletingCode === item.shortCode
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>

                                    </div>
                                </div>
                            ))}

                        </div>
                    )}

                </section>

            </main>

            <footer className="footer">
                © 2026 Shortly. All rights reserved.
            </footer>

        </div>
    );
}

export default Home;
