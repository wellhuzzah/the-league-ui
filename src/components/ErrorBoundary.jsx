import { Component } from 'react'

// Shows `fallback` instead of a blank page when something below it fails to render: a page's chunk
// that still won't load after lazyPage's one reload, or a crash. When resetKey changes (the path, say)
// it tries its children again, so the menu still gets you to a working page.
export default class ErrorBoundary extends Component {
    state = { error: null }

    static getDerivedStateFromError(error) {
        return { error }
    }

    componentDidCatch(error, info) {
        console.error('Render failed:', error, info?.componentStack)
    }

    componentDidUpdate(prev) {
        if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null })
    }

    render() {
        return this.state.error ? this.props.fallback : this.props.children
    }
}
