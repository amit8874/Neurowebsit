import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import BookingComplete, { finishCheckoutBooking } from './components/BookingComplete.jsx'

const isBookingComplete = window.location.pathname === '/booking-complete'
let completedBooking = false
let bookingResult = null

if (isBookingComplete) {
  try {
    completedBooking = sessionStorage.getItem('dewansh_booking_complete') === '1'
    sessionStorage.removeItem('dewansh_booking_complete')
    const pendingBooking = sessionStorage.getItem('dewansh_checkout_booking')
    sessionStorage.removeItem('dewansh_checkout_booking')
    if (completedBooking && pendingBooking) {
      bookingResult = finishCheckoutBooking(JSON.parse(pendingBooking))
    }
  } catch {
    // Storage can be unavailable when cookies and site data are blocked.
  }

  if (completedBooking) {
    document.title = 'Thank You | Dr. Dewansh Mishra'
  } else {
    window.location.replace('/')
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isBookingComplete ? (completedBooking && <BookingComplete bookingResult={bookingResult} />) : <App />}
  </StrictMode>,
)
