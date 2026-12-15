import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
import {ToastProvider} from './components/common/ui'
createRoot(document.getElementById('root')!).render(<ToastProvider><App/></ToastProvider>)
