import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('CampusFlow UI error:', error)
  }

  render() {
    if (this.state.hasError) {
      return <main className="app-error-state"><section className="error-card">
        <span>Unexpected application error</span>
        <h1>We could not display this page</h1>
        <p>Your browser data is safe. Reload the workspace to try again.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload application</button>
      </section></main>
    }
    return this.props.children
  }
}
