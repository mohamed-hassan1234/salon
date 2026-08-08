import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shared "open the booking modal, but gate it behind login" behavior used by
// every customer-facing page that can trigger a booking.
export const useBookingFlow = () => {
  const { isCustomer } = useAuth();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const openBooking = (service = null) => {
    if (!isCustomer) {
      navigate('/login');
      return;
    }
    setSelectedService(service);
    setModalOpen(true);
  };

  const closeBooking = () => setModalOpen(false);

  return { modalOpen, selectedService, openBooking, closeBooking };
};
