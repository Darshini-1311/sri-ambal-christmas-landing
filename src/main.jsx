import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const render = new URLSearchParams(location.search).get('render')

async function boot() {
  const root = createRoot(document.getElementById('root'))
  if (render) {
    const { default: RenderView } = await import('./three/RenderView.jsx')
    root.render(<RenderView name={render} />)
  } else {
    const { default: App } = await import('./App.jsx')
    root.render(<StrictMode><App /></StrictMode>)
  }
}
boot()
