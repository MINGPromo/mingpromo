export default function PublicLoading() {
    return (
        <div className="ming-route-splash" aria-busy="true" aria-label="Loading page">
            <div className="ming-nav-progress" aria-hidden="true">
                <div className="ming-nav-progress-bar ming-nav-progress-bar--auto" />
            </div>
            <div className="ming-route-splash-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/assets/logos/LOGO%20ONLY%20ALT-01%20(2).png"
                    alt="MING Media Promotion"
                    className="ming-route-splash-logo"
                />
                <div className="ming-route-splash-track" aria-hidden="true">
                    <div className="ming-route-splash-fill ming-route-splash-fill--auto" />
                </div>
            </div>
        </div>
    );
}
