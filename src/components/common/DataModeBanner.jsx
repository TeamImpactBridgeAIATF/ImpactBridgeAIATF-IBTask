import Alert from '../ui/Alert.jsx'
import { todoService } from '../../services/data/todoService.js'

// Shown whenever lists and items come from the development store, so nobody mistakes them for server data.
export default function DataModeBanner() {
  if (todoService.mode !== 'dev') return null
  return (
    <Alert tone="info" title="Development data" className="mb-2">
      Lists and items are saved only in this browser, for testing. They are not stored on a server.
    </Alert>
  )
}
