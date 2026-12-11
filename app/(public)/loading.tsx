export default function PublicLoading() {
    return (
        <div className="ming-route-skeleton" aria-busy="true" aria-label="Loading page">
            <div className="ming-nav-progress ming-nav-progress--after-skeleton" aria-hidden="true">
                <div className="ming-nav-progress-bar ming-nav-progress-bar--auto" />
            </div>

            <div className="ming-sk-nav">
                <div className="ming-sk-logo ming-sk-shimmer" />
                <div className="ming-sk-nav-links">
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                </div>
                <div className="ming-sk-nav-cta ming-sk-shimmer" />
            </div>

            <div className="ming-sk-hero">
                <div className="ming-sk-pill ming-sk-shimmer" />
                <div className="ming-sk-title ming-sk-shimmer" />
                <div className="ming-sk-subtitle ming-sk-shimmer" />
                <div className="ming-sk-actions">
                    <div className="ming-sk-btn ming-sk-shimmer" />
                    <div className="ming-sk-btn ming-sk-shimmer" />
                </div>
            </div>

            <div className="ming-sk-grid">
                {[0, 1, 2].map((item) => (
                    <div key={item} className="ming-sk-card">
                        <div className="ming-sk-card-media ming-sk-shimmer" />
                        <div className="ming-sk-card-line ming-sk-shimmer" />
                        <div className="ming-sk-card-line short ming-sk-shimmer" />
                    </div>
                ))}
            </div>
        </div>
    );
}
