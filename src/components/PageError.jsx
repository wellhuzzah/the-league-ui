import Scene from './Scene'

// What a page shows when it failed to load or crashed (App's ErrorBoundary), in place of a blank page.
// Self-contained on purpose: only Scene and the placard CSS, both in the main bundle, so it renders
// when a page's chunks won't load, and it adds nothing the pages share (TopNav, Placard) to the first
// load. Home is a full page load, which also picks up a new build.
const OUTLINE = '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000'
const ACTION = {
    display: 'inline-block',
    fontFamily: 'var(--f-pixel)', fontSize: 12, letterSpacing: 2,
    padding: '8px 14px',
    border: '1px solid var(--amber)', borderRadius: 0,
    cursor: 'pointer', textDecoration: 'none',
}
const RIVETS = [{ top: 10, left: 10 }, { top: 10, right: 10 }, { bottom: 10, left: 10 }, { bottom: 10, right: 10 }]

export default function PageError() {
    return (
        <Scene>
            <div style={{
                position: 'absolute', left: '50%', top: 54, transform: 'translateX(-50%)',
                width: 'min(640px, calc(100vw - 24px))', zIndex: 50,
            }}>
                <div className="placard" role="alert" style={{ position: 'relative', padding: '24px 28px 28px' }}>
                    {RIVETS.map((at, i) => <div key={i} className="placard-rivet" style={at} />)}
                    <div className="stencil" style={{ fontSize: 'clamp(24px, 6vw, 36px)', color: '#ffffff', textShadow: OUTLINE }}>
                        FLAG ON THE PLAY
                    </div>
                    <div style={{
                        fontFamily: 'var(--f-pixel)', fontSize: 'clamp(12px, 3vw, 17px)', letterSpacing: 2,
                        color: '#ffffff', marginTop: 4, marginBottom: 14, textShadow: OUTLINE,
                    }}>
                        THIS PAGE DIDN&rsquo;T LOAD
                    </div>
                    <p style={{ marginBottom: 18, color: '#e8e4d4' }}>
                        Something went wrong showing this page: a bad connection, or the site was updated while
                        it was open. Reload to try again.
                    </p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => window.location.reload()}
                                style={{ ...ACTION, background: 'var(--amber)', color: 'var(--rivet)' }}>
                            ↻ RELOAD
                        </button>
                        <a href="/" style={{ ...ACTION, background: 'transparent', color: 'var(--amber)' }}>◀ BACK TO HOME</a>
                    </div>
                </div>
            </div>
        </Scene>
    )
}
