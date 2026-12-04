import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import BookingComplete from './components/BookingComplete.jsx'

const isBookingComplete = window.location.pathname === '/booking-complete'
let completedBooking = false

if (isBookingComplete) {
  try {
    completedBooking = sessionStorage.getItem('dewansh_booking_complete') === '1'
    sessionStorage.removeItem('dewansh_booking_complete')
  } catch {
    // Storage can be unavailable when cookies and site data are blocked.
  }

  if (completedBooking) {
    document.title = 'Appointment Confirmed | Dr. Dewansh Mishra'
  } else {
    window.location.replace('/')
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isBookingComplete ? (completedBooking && <BookingComplete />) : <App />}
  </StrictMode>,
)
